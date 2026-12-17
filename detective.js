import { shuffle, caseCoins } from './games_logic.js';
import { illustration } from './wildlife.js';

// Numbers refer to another couplet. A species ID is a terminal identification.
// This key is scoped to the twelve adult specimens below.
export const key = {
  1: [['มีกระดูกสันหลัง', 2], ['ไม่มีกระดูกสันหลัง', 9]],
  2: [['มีขนแบบเส้นขนของสัตว์เลี้ยงลูกด้วยนม', 3], ['ไม่มีขนแบบเส้นขนของสัตว์เลี้ยงลูกด้วยนม', 5]],
  3: [['ขาคู่หน้าแผ่เป็นปีกที่มีแผ่นหนัง', 'bat'], ['ขาคู่หน้าไม่เป็นปีก', 4]],
  4: [['มีฟันเขี้ยวเด่น', 'cat'], ['ไม่มีฟันเขี้ยว', 'rabbit']],
  5: [['ผิวปกคลุมด้วยขนแบบนก', 6], ['ผิวไม่มีขนแบบนก', 7]],
  6: [['ปีกใช้บินในอากาศได้', 'duck'], ['ปีกใช้บินในอากาศไม่ได้', 'penguin']],
  7: [['ผิวชื้น ไม่มีเกล็ด', 'frog'], ['ผิวแห้ง มีเกล็ด', 8]],
  8: [['มีขาเดิน', 'turtle'], ['ไม่มีขาเดิน', 'snake']],
  9: [['มีขาเป็นข้อปล้อง', 10], ['ไม่มีขาเป็นข้อปล้อง', 'snail']],
  10: [['มีขาเดิน 4 คู่', 'spider'], ['มีขาเดิน 3 คู่', 11]],
  11: [['ปีกคู่หน้าแข็งคลุมปีกคู่หลัง', 'bug'], ['ปีกคู่หน้าไม่แข็งเป็นเกราะ', 'butterfly']]
};

// These are observations of the twelve individuals in the game. A finding
// may fit several animals. Only the intersection identifies the specimen.
export const specimens = {
  cat:'แมว', rabbit:'กระต่าย', bat:'ค้างคาวกินแมลง', penguin:'เพนกวิน', duck:'เป็ดป่า',
  frog:'กบ', snake:'งูเห่า', turtle:'เต่าบก', butterfly:'ผีเสื้อ', bug:'เต่าทองกินเพลี้ย',
  spider:'แมงมุม', snail:'หอยทากบก'
};
export const evidence = [
  ['เลือดไหลอยู่ในหลอดเลือดตลอดวงจร', 'cat rabbit bat penguin duck frog snake turtle'],
  ['หัวใจสูบของเหลวออกไปอาบอวัยวะในช่องลำตัวโดยตรง', 'butterfly bug spider snail'],
  ['รักษาอุณหภูมิร่างกายได้ค่อนข้างคงที่เมื่ออากาศเย็นลง', 'cat rabbit bat penguin duck'],
  ['อุณหภูมิร่างกายเปลี่ยนตามสภาพแวดล้อมเป็นหลัก', 'frog snake turtle butterfly bug spider snail'],
  ['พบเยื่อแอมเนียนล้อมรอบเอ็มบริโอ', 'cat rabbit bat penguin duck snake turtle'],
  ['เอ็มบริโอพัฒนาอยู่นอกตัวแม่ในไข่ที่มีเปลือกหุ้มและมีถุงน้ำคร่ำ', 'penguin duck snake turtle'],
  ['พบกระดูกเล็ก 3 ชิ้นส่งแรงสั่นสะเทือนในหูชั้นกลางแต่ละข้าง', 'cat rabbit bat'],
  ['ตรวจพบต่อมที่ผลิตอาหารเหลวให้ลูกหลังคลอด', 'cat rabbit bat'],
  ['หัวใจมีห้องบน 2 ห้องและห้องล่างแยกจากกันสมบูรณ์ 2 ห้อง', 'cat rabbit bat penguin duck'],
  ['มีถุงลมช่วยให้อากาศไหลผ่านปอดในทิศเดียว', 'duck penguin'],
  ['มีจะงอยปากเป็นเคราติน ไม่มีฟันในขากรรไกร', 'duck penguin turtle'],
  ['เมื่อเดินบนพื้น น้ำหนักตัวลงที่ขาหลังสองข้าง ส่วนขาคู่หน้าไม่แตะพื้น', 'duck penguin'],
  ['ใช้นิ้วเท้าทั้งสี่ขารับน้ำหนักบนพื้น', 'cat rabbit frog turtle'],
  ['ขาหลังยาวกว่าขาหน้ามาก ใช้ดีดตัวเป็นช่วง ๆ', 'rabbit frog'],
  ['พบเส้นใยพืชจำนวนมากในมูล ตัวอย่างนี้กินใบไม้เป็นอาหารหลัก', 'rabbit turtle snail'],
  ['มีฝาครอบแข็งด้านหลัง เมื่อถูกรบกวนหดหัวเข้าไปด้านในได้', 'turtle snail'],
  ['เคลื่อนที่บนพื้นโดยไม่ใช้ขาหรือปีก ลำตัวด้านล่างสัมผัสพื้นตลอดทาง', 'snake snail'],
  ['มีเกล็ดเคราตินที่ผิวหนัง ไม่มีขนปกคลุมลำตัว', 'snake turtle'],
  ['พบต่อมพิษต่อกับอวัยวะที่ใช้กัดเหยื่อ', 'snake spider'],
  ['ตัวเต็มวัยมีอาหารหลักเป็นสัตว์ที่ล่าได้', 'cat frog snake spider bug penguin bat'],
  ['วัยอ่อนเปลี่ยนรูปร่างเด่นชัดก่อนเป็นตัวเต็มวัย โดยไม่ใช่แค่โตขึ้น', 'frog butterfly bug'],
  ['ตัวเต็มวัยใช้ปีกสร้างแรงยกให้ลอยตัวในอากาศได้เอง', 'duck bat butterfly bug'],
  ['พบกระดูกต้นแขนและปลายแขนอยู่ภายในปีก', 'bat duck penguin'],
  ['ผิวปีกมีแผ่นเล็ก ๆ หรือขนที่เรียงซ้อนกัน ไม่ใช่แผ่นหนังเปลือย', 'butterfly duck penguin'],
  ['ตัวเต็มวัยมีปีกสองคู่ติดกับอกและมีหนวดหนึ่งคู่', 'butterfly bug'],
  ['ระหว่างการเจริญมีระยะดักแด้ที่ไม่กินอาหาร', 'butterfly bug'],
  ['ต้องสลัดโครงแข็งที่มีไคตินออกเป็นระยะจึงจะโตขึ้นได้', 'butterfly bug spider'],
  ['ขาทุกข้างยึดกับโครงแข็งภายนอก ไม่มีแกนกระดูกภายในขา', 'butterfly bug spider'],
  ['มีแผ่นพังผืดกว้างเชื่อมระหว่างนิ้วเท้าหลัง', 'frog duck penguin'],
  ['ตัวเต็มวัยล่าแมลงเป็นอาหารหลัก', 'bat frog spider bug'],
  ['พบฟันตัดด้านหน้าและฟันกรามด้านหลัง มีฟันหลายรูปแบบ', 'cat rabbit bat'],
  ['มีฟันยาวแหลมขนาบฟันตัด ใช้กัดจับเหยื่อ', 'cat bat']
].map(([text, ids])=>({text, ids:ids.split(' ')}));

function combinations(pool, count){
  if(count===1)return pool.map(item=>[item]);
  return pool.flatMap((item,i)=>combinations(pool.slice(i+1),count-1).map(rest=>[item,...rest]));
}

// Three reliable observations must point to just one animal even after the
// misleading slips are added. Reject sets with duplicates in diagnostic value.
export function buildFiles(id, mixed){
  const includes = item=>item.ids.includes(id);
  const others = Object.keys(specimens).filter(k=>k!==id);
  // Late cases require all three observations: no pair by itself is unique.
  const trueSets = combinations(evidence.filter(includes),3).filter(notes=>
    notes.filter((a,i)=>a.ids.some(k=>k!==id && notes[(i+1)%3].ids.includes(k))).length >= mixed+1
  );
  const falseSets = combinations(evidence.filter(e=>!includes(e)),mixed)
    .filter(group=>others.some(k=>group.every(e=>e.ids.includes(k))));
  const files=[];
  for(const notes of trueSets){
    const counts = others.map(k=>notes.filter(e=>e.ids.includes(k)).length);
    if(counts.includes(3))continue;
    for(const extra of falseSets){
      if(others.some((k,i)=>counts[i]+extra.filter(e=>e.ids.includes(k)).length >= 3))continue;
      const all=[...notes,...extra];
      if(new Set(all.map(e=>e.ids.join(' '))).size!==all.length)continue;
      files.push(all);
    }
  }
  return files;
}

const folders = new Map();
export function caseDeck(){
  const ids = Object.keys(specimens);
  function files(id, count){
    const code=id+count;
    if(!folders.has(code))folders.set(code,buildFiles(id,count));
    return folders.get(code);
  }
  const final = shuffle(ids.filter(id=>files(id,2).length)).slice(0,3);
  const start = shuffle(ids.filter(id=>!final.includes(id)));
  const first = [start.find(id=>pathTo(id)[0].side===1)];
  first.push(...start.filter(id=>!first.includes(id)).slice(0,2));
  const used = new Set();
  return [...shuffle(first),...shuffle(final)].map((id,index)=>{
    const mixed=index<3?1:2;
    const pool=files(id,mixed);
    // Sample fresh combinations so the same slips rarely repeat across cases.
    let best, repeats=Infinity;
    for(let i=0;i<20 && repeats;i++){
      const sample=pool[Math.floor(Math.random()*pool.length)];
      const overlap=sample.filter(e=>used.has(e)).length;
      if(overlap<repeats){best=sample;repeats=overlap}
    }
    best.forEach(e=>used.add(e));
    return {id,mixed,notes:shuffle(best)};
  });
}

export const stepCode = (pair, side) => pair + (side ? 'ข' : 'ก');
const destination = next => typeof next === 'number' ? 'คู่ที่ ' + next : specimens[next];

export function pathTo(id, pair = 1) {
  for (const [side, [,next]] of key[pair].entries()) {
    const path = typeof next === 'number' ? pathTo(id, next) : next === id ? [] : null;
    if (path) return [{pair, side}, ...path];
  }
  return null;
}

const reference = Object.entries(key).map(([pair, options]) =>
  '<li>' + options.map(([label,next], side) =>
    '<p><b>'+stepCode(pair,side)+'</b> '+label+' <strong>→ '+destination(next)+'</strong></p>'
  ).join('')+'</li>'
).join('');

export function detective({round,layout,feedback,finish,chime}) {
  const cases = caseDeck();
  const missed = [];
  let index = 0, score = 0, solved = 0, streak = 0;
  const get = id => document.getElementById(id);
  round.result = () => ['ไขได้ ' + solved + '/6 คดี' +
    (missed.length ? '\n\nทบทวนคดีที่พลาด\n' + missed.join('\n') : ''), caseCoins(solved),score];

  function openCase(){
    const {id:secret, mixed, notes} = cases[index];
    const name = specimens[secret];
    const rejected = new Set();
    const intruders=notes.filter(e=>!e.ids.includes(secret));
    const answer = pathTo(secret);
    const steps = [];
    let locked = false;
    layout(`<section class="case-board">
      <div class="case-top"><span>แฟ้มคดี 0${index+1} / 06</span><strong>Dichotomous Key</strong></div>
      <div class="case-work">
        <div class="field-note">
          <h3>หลักฐานปะปน <small id="marked"></small></h3>
          <p>ขีดทิ้ง ${mixed} ใบที่มาจากสัตว์อื่น ให้เหลือ 3 ใบที่ตรงกับสัตว์ตัวเดียวกัน</p>
          ${index<2?'<button type="button" id="check-slip">ขอคำใบ้ · ยืนยันหลักฐานจริง 1 ใบ</button>':''}
          <ul>${notes.map((e,i)=>`<li><button type="button" aria-pressed="false"><b>${i+1}</b><span>${e.text}</span></button></li>`).join('')}</ul>
        </div>
        <div id="key-panel" aria-live="polite" aria-atomic="true"></div>
      </div>
      <div class="case-trail"><span>เส้นทาง</span><div id="trail"></div>
        <button id="back-step">↶ ย้อน 1 ขั้น</button></div>
      <details id="full-key"><summary>ดูกุญแจทั้ง 11 คู่</summary>
        <p>ใช้จำแนกเฉพาะสัตว์โตเต็มวัย 12 ชนิดในชุดนี้ เริ่มจากคู่ที่ 1</p>
        <ol>${reference}</ol></details>
    </section>`);
    const panel = get('key-panel'), back = get('back-step');
    const slips = [...document.querySelectorAll('.field-note li button')];
    const hint = get('check-slip');
    let verified;
    if(hint)hint.onclick=()=>{
      if(locked || verified)return;
      verified=shuffle(notes.filter(note=>!intruders.includes(note)))[0];
      rejected.delete(verified);
      const button=slips[notes.indexOf(verified)];
      button.classList.add('belongs');
      button.querySelector('b').textContent+=' ✓';
      button.setAttribute('aria-label','หลักฐานจริง '+verified.text);
      hint.textContent='✓ ใบที่ '+(notes.indexOf(verified)+1)+' เป็นหลักฐานจริง เก็บไว้ได้เลย';
      hint.disabled=true;
      updateSlips();
      feedback('ลองหาหลักฐานอีก 2 ใบที่เข้ากับใบที่ยืนยันแล้ว');
    };
    function updateSlips(){
      get('marked').textContent='ขีดทิ้ง '+rejected.size+'/'+mixed;
      slips.forEach((button,i)=>{
        button.setAttribute('aria-pressed',rejected.has(notes[i]));
        button.disabled=locked || notes[i]===verified;
      });
      const confirm=panel.querySelector('.confirm-case');
      if(confirm && !locked)confirm.disabled=rejected.size!==mixed;
    }
    slips.forEach((button,i)=>{
      button.onclick=()=>{
        if(locked)return;
        const slip=notes[i];
        if(rejected.has(slip))rejected.delete(slip);
        else {
          if(rejected.size===mixed)rejected.delete(rejected.values().next().value);
          rejected.add(slip);
        }
        updateSlips();
        feedback(rejected.size===mixed?'ตรวจเส้นทางจากหลักฐานที่เหลือ 3 ใบ':'ยังต้องขีดทิ้งอีก '+(mixed-rejected.size)+' ใบ');
      };
    });
    const route = path => path.map(s => stepCode(s.pair,s.side)).join(' → ');
    function stats(){
      get('stageStats').textContent='ไขได้ '+solved+'/6 คดี · ★ '+score+' แต้ม';
      get('bar').style.width=(index + Number(locked))*100/6+'%';
      get('trail').textContent=route(steps) || 'เริ่มที่คู่ที่ 1';
      back.disabled=!steps.length || locked;
    }
    back.onclick=()=>{if(!locked && steps.length){steps.pop(); render(true)}};
    function render(focus=false){
      stats();
      const last=steps.at(-1);
      const current=last ? key[last.pair][last.side][1] : 1;
      if(typeof current==='number'){
        panel.innerHTML='<h3 tabindex="-1">คู่ที่ '+current+' · หลักฐานที่เหลือบอกอะไร?</h3>'+
          key[current].map(([label,next],side)=>
            `<button class="key-option"><b>${stepCode(current,side)}</b><span>${label}</span><small>→ ${destination(next)}</small></button>`
          ).join('');
        panel.querySelectorAll('button').forEach((button,side)=>{
          button.onclick=()=>{
            steps.push({pair:current,side});
            render(true);
          };
        });
        feedback('แตะหลักฐานที่ปนมา แล้วใช้กุญแจสองทางระบุเจ้าของหลักฐานที่เหลือ');
      } else {
        panel.innerHTML=`<h3 tabindex="-1">ปลายทางของกุญแจ</h3>
          <div class="key-answer">${illustration(current)}<strong>${destination(current)}</strong></div>
          <button class="confirm-case">ยืนยันทั้งหลักฐานและชนิดสัตว์</button>`;
        panel.querySelector('button').onclick=()=>resolve(current);
        feedback(rejected.size===mixed?'ยืนยันได้ครั้งเดียวต่อคดี':'ขีดทิ้งหลักฐานที่ปนมาให้ครบ '+mixed+' ใบก่อนยืนยัน');
      }
      updateSlips();
      if(focus)panel.querySelector('h3').focus({preventScroll:true});
    }
    function resolve(guess){
      if(locked || rejected.size!==mixed)return;
      locked=true;
      if(hint)hint.hidden=true;
      get('full-key').open=false;
      const sorted=intruders.every(e=>rejected.has(e));
      const ok=guess===secret && sorted;
      updateSlips();
      slips.forEach((button,i)=>{
        const foreign=intruders.includes(notes[i]);
        button.classList.add(foreign?'foreign':'belongs');
        button.querySelector('b').textContent=(i+1)+(foreign?' ×':' ✓');
        button.setAttribute('aria-label',(foreign?'ใบที่ปนมา ':'ตรงกับคำตอบ ')+notes[i].text);
      });
      streak=ok ? streak+1 : 0;
      const earned=ok ? 300+Math.min(3,streak-1)*25 : 0;
      const wrong=answer.find((step,i)=>step.side!==steps[i]?.side);
      get('marked').textContent=sorted?'คัดถูกครบ':'คัดพลาด';
      document.querySelector('.field-note p').textContent='✓ ตรงกับ'+name+'   ·   × ปนมา'+(sorted?'':'   ·   ขีดฆ่า = คุณเลือกทิ้ง');
      const numbers=intruders.map(e=>notes.indexOf(e)+1).join(' และ ');
      let message='จำแนกถูกและคัดหลักฐานครบ';
      if(ok){solved++;score+=earned}
      else {
        message=sorted?'คัดหลักฐานถูกแล้ว':'หลักฐานที่ปนมาคือใบที่ '+numbers;
        if(wrong)message+=' · แยกผิดที่คู่ '+wrong.pair+' ควรเลือก '+stepCode(wrong.pair,wrong.side)+' '+key[wrong.pair][wrong.side][0];
        missed.push(name+' · '+route(answer)+'\n'+intruders.map(e=>'ตัดออก · '+e.text).join('\n'));
      }
      stats();
      panel.innerHTML=`<h3 tabindex="-1">${ok?'ไขคดีสำเร็จ':'คำตอบที่ถูกต้อง'} · +${earned} แต้ม</h3>
        <div class="key-answer">${illustration(secret)}<strong>${name}</strong></div>
        <p class="key-solution">${route(answer)} → ${name}</p>
        <div class="evidence-review"><strong>ใบที่ปนมา · ${numbers}</strong>
          <p>อาจมาจาก${Object.keys(specimens).filter(id=>intruders.every(e=>e.ids.includes(id))).map(id=>specimens[id]).join(' / ')}</p>
          ${wrong?'<p>จุดแยกแรกที่พลาด · '+stepCode(wrong.pair,wrong.side)+' '+key[wrong.pair][wrong.side][0]+'</p>':''}</div>
        <button class="confirm-case">${index===5?'ดูผลการสืบสวน':'เปิดคดีถัดไป →'}</button>`;
      const next=panel.querySelector('button');
      next.onclick=()=>{if(++index===6)finish();else openCase()};
      next.focus({preventScroll:true});
      chime(ok);
      feedback(ok ? message+(streak>1?' · โบนัสต่อเนื่อง +'+(earned-300):'') : 'คุณเลือก'+destination(guess)+' · '+message,!ok);
    }
    render();
    if(index)get('stageTitle').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  openCase();
}
