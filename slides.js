// Warm one shared worker on the materials shelf. PDFs still load only on click.
let engineReady, recent;
function prepareReader() {
  if (!engineReady) {
    engineReady = import('./assets/pdfjs/pdf.min.mjs').then(async engine => {
      engine.GlobalWorkerOptions.workerSrc = new URL('./assets/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
      const worker = new engine.PDFWorker();
      await worker.promise;
      return {engine,worker};
    }).catch(error => {
      engineReady = null;
      throw error;
    });
  }
  return engineReady;
}

function discard(entry) {
  if (!entry || recent !== entry) return;
  clearTimeout(entry.timer);
  recent = null;
  entry.task.destroy().catch(() => {});
}

function openFile(file, engine, worker) {
  if (recent?.file === file) {
    clearTimeout(recent.timer);
    return recent;
  }
  discard(recent);
  const task = engine.getDocument({url:file, worker, disableWorkerRendering:true,
    disableAutoFetch:true, disableStream:true, rangeChunkSize:262144});
  recent = {file,task};
  return recent;
}

const base = id => 'assets/slides/' + String(id).padStart(2,'0');
const kind = id => id <= 5 ? 'เอกสารประกอบ' : 'สไลด์';

export function renderMaterials(container, content) {
  if (!content.materials?.length) return;
  prepareReader().catch(() => {}); // Retry on click and keep the direct PDF link on failure.
  const shelf = document.createElement('section');
  shelf.className = 'materials';
  shelf.innerHTML = '<h3>สไลด์และเอกสารประกอบ</h3><div class="material-grid"></div>';
  for (const item of content.materials) {
    const { id, title, start, pages } = item;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'material-card' + (id <= 5 ? ' handout' : '');
    card.setAttribute('aria-haspopup', 'dialog');
    card.innerHTML = `<span class="material-cover"><img loading="lazy" alt="" src="${base(id)}.webp"></span>
      <span><small>${kind(id)} · ${pages} หน้า</small><strong>${title}</strong>
      <em></em></span>
      <svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#arrow"/></svg>`;
    const bookmark = base(id)+'.pdf#'+start;
    function showBookmark() {
      const resume = lastPage.get(bookmark);
      card.querySelector('em').textContent = resume && resume !== start ?
        'อ่านต่อหน้า '+resume : start > 1 ? 'เปิดหน้า '+start : '';
    }
    showBookmark();
    card.onclick = () => openReader(item, bookmark, showBookmark);
    shelf.querySelector('.material-grid').append(card);
  }
  // Preserve access to supplementary Drive copies without preloading any iframes.
  const links = content.generalSlideUrls || content.slideUrls ||
    (content.slideUrl ? [{title:content.slideTitle, url:content.slideUrl}] : []);
  if (links.length) {
    const more = document.createElement('details');
    more.innerHTML = '<summary>สื่อเดิมใน Google Drive</summary>';
    for (const {url,title} of links) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = title.replace(/^📄\s*/, '') + ' ↗';
      more.append(a);
    }
    shelf.append(more);
  }
  container.append(shelf);
}

const reader = document.getElementById('reader');
const ui = name => document.getElementById('reader-'+name);
const paper = ui('paper');
const status = ui('status');
const pageInput = ui('page');
const track = ui('track');
const lastPage = new Map();
let continuous = false;

async function openReader({id, title, start, pages}, bookmark, showBookmark) {
  const file = base(id)+'.pdf';
  let page = lastPage.get(bookmark) || start;
  let pdf, entry, observer, resizeTimer, touch;
  let preview;
  const active = new Map();
  const ratios = new Map();
  let zoom = 1, revision = 0;
  const controls = new AbortController();
  const {signal} = controls;
  const listen = (node, event, fn) => node.addEventListener(event, fn, {signal});
  const click = (name, fn) => listen(ui(name), 'click', fn);
  function showPosition() {
    pageInput.value = track.value;
    track.style.setProperty('--read', ((track.value-1)/(pages-1))*100+'%');
  }

  function update() {
    if (preview && (page !== start || zoom !== 1)) {
      preview.remove();
      preview = null;
    }
    ui('single').setAttribute('aria-pressed', !continuous);
    ui('scroll').setAttribute('aria-pressed', continuous);
    pageInput.max = track.max = pages;
    track.value = page;
    showPosition();
    ui('total').textContent = '/ '+pages;
    ui('file').href = file+'#page='+page;
    ui('prev').disabled = page <= 1;
    ui('next').disabled = page >= pages;
    ui('out').disabled = zoom <= 1;
    ui('in').disabled = zoom >= 4;
    ui('fit').textContent = zoom === 1 ? 'พอดี' : Math.round(zoom*100)+'%';
  }
  function failed() {
    preview = null;
    paper.replaceChildren();
    status.textContent = 'แสดงหน้านี้ไม่ได้ ลองเปิดไฟล์ด้วยปุ่ม PDF ด้านบน';
  }
  function release(slot) {
    active.get(slot)?.task?.cancel();
    active.delete(slot);
    slot.replaceChildren();
  }
  function clearView() {
    observer?.disconnect();
    observer = null;
    for (const slot of active.keys()) release(slot);
    paper.replaceChildren();
  }
  function sizeTail() {
    // Allow even a short last slide to reach the top on a portrait phone.
    const last = paper.lastElementChild;
    last.style.setProperty('--tail-space',Math.max(0,paper.clientHeight-16-last.offsetHeight)+'px');
  }
  async function paint(slot, number) {
    const job = {};
    active.set(slot,job);
    let sheet;
    try {
      sheet = await pdf.getPage(number);
      if (active.get(slot) !== job) return;
      const size = sheet.getViewport({scale:1});
      const ratio = size.width/size.height;
      ratios.set(number,ratio);
      if (continuous) {
        // Correct mixed page orientations without shifting the page being read.
        const anchor = paper.children[page-1];
        const before = anchor.offsetTop;
        slot.style.setProperty('--sheet-ratio',ratio);
        if (slot === paper.lastElementChild) sizeTail();
        const shift = anchor.offsetTop-before;
        if (shift) paper.scrollTop += shift;
      }
      const fit = Math.min((paper.clientWidth-16)/size.width, (paper.clientHeight-16)/size.height);
      const width = continuous ? slot.clientWidth : Math.max(1, Math.floor(size.width*fit*zoom));
      const height = Math.max(1, Math.floor(width/ratio));
      // Bound the backing bitmap on high-density phones and large projectors.
      const density = Math.min(Math.max(1.5,devicePixelRatio), 4096/Math.max(width,height), Math.sqrt(10e6/(width*height)));
      const viewport = sheet.getViewport({scale:width*density/size.width});
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      if (!continuous) {
        canvas.style.width = width+'px';
        canvas.style.height = height+'px';
      }
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',title+' หน้า '+number+' จาก '+pages);
      job.task = sheet.render({canvas, viewport});
      await job.task.promise;
      if (active.get(slot) !== job) return;
      job.task = null;
      slot.replaceChildren(canvas);
      if (number === start) preview = null;
      if (!continuous) paper.scrollTo(0,0);
      if (page === number) {
        lastPage.set(bookmark,page);
        status.textContent = '';
      }
    } catch {
      if (active.get(slot) !== job) return;
      if (continuous) {
        slot.textContent = 'เปิดหน้า '+number+' ไม่ได้ ลองเปิดไฟล์ PDF';
        if (page === number) status.textContent = '';
      }
      else failed();
    } finally {
      sheet?.cleanup();
    }
  }
  function scrollToPage(){
    const slot = paper.children[page-1];
    if (!slot) return;
    paper.scrollTop = slot.offsetTop-8;
    lastPage.set(bookmark,page);
  }
  listen(paper,'scroll',()=>{
    if (!continuous || !observer || !reader.open) return;
    // Use the leading part of the viewport so short slides remain selectable.
    const y = paper.scrollTop+8;
    let low = 0, high = pages-1;
    while (low < high) {
      const mid = Math.floor((low+high)/2);
      const slot = paper.children[mid];
      const threshold = Math.min(paper.clientHeight*.4,slot.offsetHeight*.5);
      if (slot.offsetTop + slot.offsetHeight <= y + threshold) low = mid+1;
      else high = mid;
    }
    if (low+1 !== page) {
      page = low+1;
      lastPage.set(bookmark,page);
      update();
    }
  });
  async function draw() {
    update();
    if (!pdf || signal.aborted) return;
    const current = ++revision;
    const anchor = continuous && observer && paper.children[page-1];
    const fraction = anchor ? (paper.scrollTop+8-anchor.offsetTop)/anchor.offsetHeight : 0;
    clearView();
    paper.classList.toggle('continuous',continuous);
    status.textContent = 'กำลังเปิดหน้า '+page;
    if (preview) paper.append(preview);
    if (!continuous) return paint(paper,page);
    try {
      if (!ratios.has(page)) {
        const requested = page;
        const first = await pdf.getPage(requested);
        if (current !== revision) return;
        const {width,height} = first.getViewport({scale:1});
        ratios.set(requested,width/height);
      }
      paper.style.setProperty('--sheet-width',Math.floor((paper.clientWidth-16)*zoom)+'px');
      paper.style.setProperty('--sheet-ratio',ratios.get(1) || ratios.values().next().value);
      const stack = document.createDocumentFragment();
      for (let n=1;n<=pages;n++) {
        const slot = document.createElement('div');
        slot.className = 'reader-sheet';
        slot.dataset.page = n;
        slot.dataset.label = 'หน้า '+n;
        if (ratios.has(n)) slot.style.setProperty('--sheet-ratio',ratios.get(n));
        stack.append(slot);
      }
      paper.replaceChildren(stack);
      if (preview) paper.children[page-1].append(preview);
      sizeTail();
      scrollToPage();
      if (fraction) paper.scrollTop += Math.max(0,fraction)*paper.children[page-1].offsetHeight;
      // Start the requested page now, before neighbouring pages compete for bandwidth.
      paint(paper.children[page-1],page);
      observer = new IntersectionObserver(entries=>{
        if (current !== revision) return;
        for (const {target,isIntersecting} of entries) {
          if (isIntersecting) {
            if (!active.has(target)) paint(target,Number(target.dataset.page));
          } else if (active.has(target)) release(target);
        }
      },{root:paper,rootMargin:'280px 0px'});
      for (const slot of paper.children) observer.observe(slot);
    } catch {
      if (current === revision) failed();
    }
  }
  function go(value) {
    const n = Math.min(pages, Math.max(1, Math.trunc(Number(value)) || page));
    if (page === n && !continuous) return update();
    page = n;
    if (continuous) {
      update();
      if (observer) scrollToPage();
    } else draw();
  }
  function scale(value) {
    zoom = Math.min(4, Math.max(1, value));
    draw();
  }
  click('close', closeReader);
  listen(reader,'cancel',event=>{
    event.preventDefault();
    closeReader();
  });
  function setMode(enabled) {
    if (continuous === enabled) return;
    continuous = enabled;
    paper.classList.toggle('continuous',enabled);
    touch = null;
    draw();
  }
  click('single', () => setMode(false));
  click('scroll', () => setMode(true));
  click('prev', () => go(page-1));
  click('next', () => go(page+1));
  click('in', () => scale(zoom+.5));
  click('out', () => scale(zoom-.5));
  click('fit', () => scale(1));
  click('expand', () => {
    const expanded = reader.classList.toggle('expanded');
    ui('expand').setAttribute('aria-pressed', expanded);
    ui('expand').title = expanded ? 'คืนขนาดหน้าต่าง' : 'ขยายเต็มหน้าต่าง';
  });
  listen(pageInput, 'change', () => go(pageInput.value));
  listen(track, 'input', showPosition);
  listen(track, 'change', () => go(track.value));
  listen(reader, 'keydown', e => {
    if (e.target === pageInput && e.key === 'Enter') pageInput.blur();
    if (e.target.tagName === 'INPUT' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (continuous) {
      const step = paper.clientHeight*.85;
      const movement = {ArrowUp:-60, ArrowDown:60, PageUp:-step, PageDown:step};
      if (Object.hasOwn(movement,e.key)) {
        e.preventDefault();
        paper.scrollBy(0,movement[e.key]);
        return;
      }
    }
    const directions = {ArrowLeft:page-1,ArrowRight:page+1,Home:1,End:pages};
    if (Object.hasOwn(directions,e.key)) {
      e.preventDefault();
      go(directions[e.key]);
    }
  });
  listen(paper, 'touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null; });
  listen(paper, 'touchend', e => {
    if (continuous || !touch || zoom !== 1) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*2)) go(page+(dx<0 ? 1 : -1));
    touch = null;
  });
  ui('type').textContent = id <= 5 ? 'เอกสารประกอบบทเรียน' : 'สไลด์ประกอบบทเรียน';
  ui('title').textContent = title;
  status.textContent = 'กำลังเปิดเอกสาร…';
  // These are renders of the exact entry pages, including chapter deep links.
  // Never show a cover in place of an unrelated bookmarked page.
  paper.classList.toggle('continuous',continuous);
  if (page === start && recent?.file !== file) {
    preview = new Image();
    preview.className = 'reader-preview';
    preview.alt = title+' หน้า '+page;
    preview.fetchPriority = 'high';
    preview.onload = () => preview?.classList.add('loaded');
    preview.src = base(id)+'-'+start+'.webp';
    paper.replaceChildren(preview);
  }
  update();
  reader.showModal();
  let width = paper.offsetWidth, height = paper.offsetHeight;
  const resize = new ResizeObserver(() => {
    if (width === paper.offsetWidth && height === paper.offsetHeight) return;
    width = paper.offsetWidth;
    height = paper.offsetHeight;
    clearTimeout(resizeTimer);
    if (pdf) resizeTimer = setTimeout(draw,120);
  });
  resize.observe(paper,{box:'border-box'});
  // Native 'close' events are queued and may arrive after the next file opens.
  // Tear down this session synchronously before the dialog can be reused.
  function closeReader() {
    reader.close();
    controls.abort();
    showBookmark();
    revision++;
    resize.disconnect();
    clearTimeout(resizeTimer);
    clearView();
    // Retain at most one completed document briefly for quick reopens.
    if (entry && pdf) entry.timer = setTimeout(() => discard(entry),60000);
    else discard(entry);
    paper.classList.remove('continuous');
    reader.classList.remove('expanded');
    ui('expand').setAttribute('aria-pressed','false');
    ui('expand').title = 'ขยายเต็มหน้าต่าง';
  }
  try {
    const {engine,worker} = await prepareReader();
    if (signal.aborted) return;
    entry = openFile(file,engine,worker);
    pdf = await entry.task.promise;
    if (signal.aborted) return;
    pages = pdf.numPages;
    draw();
  } catch {
    if (!signal.aborted) {
      discard(entry);
      failed();
    }
  }
}
