import { answer, suggestions } from './bio_bot.js';

const mount = document.getElementById('chat-module-placeholder');
mount.innerHTML = `
  <button id="openChatBtn" class="eb-chat-fab" aria-controls="chatModal" aria-expanded="false">
    <svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#spark"/></svg> ถามบอต
  </button>
  <div id="chatModal" hidden role="dialog" aria-label="น้องไบโอ">
    <div class="eb-chat-panel">
      <div class="eb-chat-header">
        <svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#spark"/></svg>
        <div><h2>น้องไบโอ</h2><p id="assistantStatus" role="status">ช่วยทบทวนชีวะและใช้ EduBio</p></div>
        <button id="closeChatBtn" aria-label="ปิดแชต">×</button>
      </div>
      <div class="study-log eb-scroll" role="log" aria-label="ประวัติการสนทนา">
        <div class="study-intro">
          <img src="assets/bio-headset.webp" width="118" height="118" alt="">
          <h3>วันนี้อยากรู้อะไร?</h3>
          <p>พิมพ์คำถาม หรือเลือกหัวข้อด้านล่างได้เลย</p>
          <button>อาณาจักรกับไฟลัมต่างกันอย่างไร</button>
          <button>5 อาณาจักรมีอะไรบ้าง</button>
          <button>น้องไบโอตอบอะไรได้บ้าง</button>
        </div>
      </div>
      <form class="study-compose">
        <textarea id="chatInput" rows="1" maxlength="1500" aria-label="ถามน้องไบโอ"
          placeholder="พิมพ์คำถามที่นี่…" enterkeyhint="send"></textarea>
        <button id="sendChatBtn" aria-label="ส่งข้อความ" disabled>
          <svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#arrow"/></svg>
        </button>
      </form>
    </div>
  </div>`;

const panel = mount.querySelector('#chatModal');
const toggle = mount.querySelector('#openChatBtn');
const input = panel.querySelector('textarea');
const send = panel.querySelector('#sendChatBtn');
const log = panel.querySelector('.study-log');
const lesson = new URLSearchParams(location.search).get('id');
const compact = matchMedia('(max-width: 1180px)');
const header = document.querySelector('.lesson-nav-inner, .home-nav-inner');
let group = '';

function positionButton() {
  if (!compact.matches || !header) panel.before(toggle);
  else if (header.matches('.home-nav-inner')) header.firstElementChild.after(toggle);
  else header.append(toggle);
}
positionButton();
compact.addEventListener('change', positionButton);

// On mobile the keyboard can shrink the visual viewport without resizing the layout.
function fitWindow() {
  if (panel.hidden) return;
  const viewport = window.visualViewport;
  const height = viewport?.height ?? window.innerHeight;
  panel.style.setProperty('--visible-height', height + 'px');
  panel.style.setProperty('--visible-top', (viewport?.offsetTop ?? 0) + 'px');
  panel.classList.toggle('short-screen', height < 510);
}
window.visualViewport?.addEventListener('resize', fitWindow);
window.visualViewport?.addEventListener('scroll', fitWindow);
window.addEventListener('resize', fitWindow);

function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  if (!open) return toggle.focus({ preventScroll: true });
  fitWindow();
  updateComposer();
  if (!compact.matches) input.focus({ preventScroll: true });
  else panel.querySelector('#closeChatBtn').focus({ preventScroll: true });
}
toggle.onclick = () => setOpen(panel.hidden);
panel.querySelector('#closeChatBtn').onclick = () => setOpen(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) setOpen(false);
});

function bubble(text, label, user = false) {
  const item = document.createElement('div');
  item.className = user ? 'study-msg mine' : 'study-msg';
  if (label) {
    const from = document.createElement('small');
    from.textContent = label;
    item.append(from);
  }
  // Render bold phrases without parsing HTML from either participant.
  text.split(/\*\*(.+?)\*\*/g).forEach((part, i) => {
    if (i % 2) {
      const bold = document.createElement('strong');
      bold.textContent = part;
      item.append(bold);
    } else item.append(part);
  });
  log.append(item);
  log.scrollTop = Math.min(log.scrollHeight, item.offsetTop - 12);
  return item;
}

function updateComposer() {
  if (!panel.hidden) {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 2 + 'px';
  }
  send.disabled = !input.value.trim();
}
function submit(question) {
  if (!question) return;
  if (question === input.value.trim()) input.value = '';
  updateComposer();
  log.querySelector('.study-intro')?.remove();
  log.querySelector('.study-followups')?.remove();
  bubble(question, '', true);
  const result = answer(question, group, lesson);
  group = result.group;
  const row = bubble(result.text, result.source);
  const options = document.createElement('div');
  options.className = 'study-followups';
  for (const choice of result.choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice;
    button.onclick = () => submit(choice);
    options.append(button);
  }
  log.append(options);
  log.scrollTop = row.offsetTop - 12;
}
panel.querySelector('form').onsubmit = e => {
  e.preventDefault();
  submit(input.value.trim());
};
input.oninput = updateComposer;
input.onkeydown = e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    submit(input.value.trim());
  }
};
panel.querySelectorAll('.study-intro button').forEach((button, i) => {
  if (lesson && i < 2) button.textContent = suggestions(lesson)[i];
  button.onclick = () => submit(button.textContent);
});
