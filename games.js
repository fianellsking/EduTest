import { PHYLA, SORTER_SECONDS } from './games_data.js';
import { shuffle, sorterCoins, normalizePlays, PLAYS_PER_DAY, playsLeft } from './games_logic.js';
import { detective } from './detective.js';
import { reef } from './reef.js';

const el = id => document.getElementById(id);
const hub = el('gameHub'), stage = el('gameStage'), body = el('stageBody');
const dialog = el('gameDialog'), buttons = [...document.querySelectorAll('[data-play]')];
// ตั้งเป็น false เพื่อกลับไปใช้สิทธิ์รายวันและบันทึกเหรียญจริง
const TEST_MODE = true;
let account, round, busy = false;
const games = {
  sorter: [sorter, 'แตะคำตอบหรือกดเลข 1–5 ทุกข้อที่ 3 จะสลับให้เลือกชื่อสัตว์ ตอบถูกติดกัน 3 ข้อได้เวลาเพิ่ม 3 วินาที ใช้ตัวช่วยตัดคำตอบได้ 2 ครั้ง'],
  memory: [detective, 'ขีดทิ้งหลักฐานที่ปนมา 1 ใบในคดี 1–3 และ 2 ใบในคดี 4–6 ให้เหลือ 3 ใบที่ตรงกับสัตว์ตัวเดียวกัน สองคดีแรกกดขอคำใบ้ได้คดีละ 1 ครั้ง\n\nใช้กุญแจสองทางจากคู่ที่ 1 ตามเลขไปจนพบชื่อ ย้อนแก้ได้ก่อนยืนยัน ต้องคัดหลักฐานและระบุสัตว์ถูกทั้งสองส่วนจึงได้แต้ม'],
  bubble: [reef, 'เก็บภาพเขตละ 3 ภาพ ภายใน 27 / 25 / 23 วินาที แตะเป้าหมายหรือใช้ลูกศร / WASD ขับยานจนวงแหวนเต็ม\n\nถ่ายผิดเสีย 8 วินาที ผิดครั้งที่ 2 ในเขตเดียวกันจบเกมทันที ชนลมหมุน −2 วินาที เก็บ O₂ หรือ +4 เพื่อเติมเวลา\n\nสแกนได้เขตละ 1 ครั้ง เหลือ 2 ตัวเลือก ลด 50 แต้มในภาพนั้น']
};

function popup(icon, title, message, actions, cancellable = false) {
  el('gameDialogIcon').textContent = icon;
  dialog.dataset.game = stage.classList.contains('hidden')
    ? buttons.find(btn => btn.closest('article').querySelector('h2').textContent === title)?.dataset.play || ''
    : stage.dataset.game;
  el('gameDialogTitle').textContent = title;
  const info = el('gameDialogBody');
  info.textContent = message;
  if (title === 'สรุปผลการเล่น') {
    const [points, ...lines] = message.split('\n');
    const reward = lines.pop();
    const detail = document.createElement('strong');
    detail.textContent = points;
    info.replaceChildren(detail, lines.shift(), '\n' + reward);
    if (lines.length) {
      const review = document.createElement('details');
      const label = document.createElement('summary');
      label.textContent = lines[1];
      review.append(label, lines.slice(2).join('\n'));
      info.append(review);
    }
  }
  el('gameDialogActions').replaceChildren(...actions.map(([label, action], i) => {
    const button = document.createElement('button');
    button.className = 'eb-btn eb-btn-' + (i ? 'primary' : 'ghost');
    button.textContent = label;
    button.onclick = () => { dialog.close(); action?.(); };
    return button;
  }));
  dialog.oncancel = event => { if (!cancellable) event.preventDefault(); };
  dialog.querySelector('.eb-modal').scrollTop = 0;
  if (!dialog.open) dialog.showModal();
}

function refresh() {
  if (TEST_MODE) {
    el('playsLeftText').textContent = 'เล่นได้ไม่จำกัด';
    for (const btn of buttons) {
      btn.disabled = busy;
      btn.textContent = 'เล่นเลย';
    }
    return;
  }
  if (account) account.plays = normalizePlays(account.plays);
  const left = account ? playsLeft(account.plays, 'sorter') : 0;
  el('coinBalanceDisplay').textContent = account?.balance ?? '–';
  el('playsDots').innerHTML = '<i></i>'.repeat(left) + '<i class="spent"></i>'.repeat(account ? PLAYS_PER_DAY-left : 0);
  el('playsLeftText').textContent = account ? 'เหลือ ' + left + ' จาก ' + PLAYS_PER_DAY + ' ครั้ง' : 'โหมดฝึก · ไม่รับเหรียญ';
  for (const btn of buttons) {
    btn.disabled = busy || (!!account && !left);
    btn.textContent = !account ? 'ลองเล่น' : left ? 'เล่นเลย' : 'กลับมาเล่นพรุ่งนี้';
  }
}

for (const btn of buttons) {
  btn.disabled = true;
  btn.onclick = () => {
    const id = btn.dataset.play;
    const card = btn.closest('article');
    const title = card.querySelector('h2').textContent;
    const note = TEST_MODE ? 'รอบทดสอบ · ไม่บันทึกเหรียญจริง' :
      account ? 'ใช้ 1 สิทธิ์ทันทีเมื่อเริ่ม แม้ออกจากเกมก่อนจบ' : 'รอบฝึกไม่สะสมเหรียญ';
    popup(card.querySelector('.game-card-icon').textContent, title, games[id][1] + '\n\n' + note,
      [['ยกเลิก'], ['เริ่มเกม', () => start(id, title)]], true);
  };
}

async function start(id, title) {
  if (busy || round) return;
  busy = true;
  refresh();
  let ticket;
  try {
    if (account) {
      el('playsLeftText').textContent = 'กำลังตรวจสอบสิทธิ์…';
      ticket = await account.reserve(id);
      if (!ticket) return;
    }
  } catch (error) {
    console.error(error);
    popup('📶', 'เริ่มเกมไม่ได้', 'ตรวจสอบการเชื่อมต่อแล้วลองใหม่อีกครั้ง', [['ตกลง']]);
    return;
  } finally {
    busy = false;
    refresh();
  }
  hub.classList.add('hidden');
  stage.classList.remove('hidden');
  el('stageTitle').textContent = title;
  window.scrollTo({ top: 0, behavior: 'instant' });
  round = { ticket, id, controls: new AbortController() };
  stage.dataset.game = id;
  games[id][0]({ round, layout, feedback, finish, dialog, chime });
  if (stage.getBoundingClientRect().bottom > innerHeight &&
      getComputedStyle(document.querySelector('.home-nav')).position === 'static') {
    stage.scrollIntoView({ block:'start', behavior:'instant' });
  }
  clock(round);
}

function back() {
  stage.classList.add('hidden');
  hub.classList.remove('hidden');
  body.replaceChildren();
  refresh();
  window.scrollTo({top:0, behavior:"instant"});
}

async function finish() {
  if (!round) return;
  const { ticket, id } = round;
  const [details, coins, score] = round.result();
  const high = best(id, score);
  const summary = '★ ' + score + ' แต้ม · สถิติในเครื่อง ' + high + '\n' + details;
  round.controls.abort();
  round = null;
  body.inert = true;
  const done = () => {
    body.inert = false;
    back();
    const btn = buttons.find(b => b.dataset.play === id);
    btn.focus({preventScroll:true});
    if (btn.getBoundingClientRect().bottom > innerHeight) btn.closest('article').scrollIntoView({block:'center', behavior:'instant'});
  };
  async function save() {
    if (ticket) {
      popup('🪙', 'กำลังบันทึกเหรียญ…', summary, []);
      try {
        await account.reward(ticket, coins);
        refresh();
      } catch (error) {
        console.error(error);
        popup('📶', 'ยังไม่ได้บันทึกเหรียญ', summary + '\nรางวัล ' + coins + ' เหรียญ',
          [['ออกโดยไม่บันทึก', done], ['ลองอีกครั้ง', save]]);
        return;
      }
    }
    const actions = [['เลือกเกม', done]];
    if (!account || playsLeft(account.plays, id) > 0) {
      actions.push([ticket ? 'เล่นอีก · ใช้ 1 สิทธิ์' : 'เล่นอีกครั้ง', () => {
        done();
        start(id, el('stageTitle').textContent);
      }]);
    }
    popup(coins ? '🏆' : '🌱', 'สรุปผลการเล่น', summary + '\n' +
      (TEST_MODE ? 'เหรียญจำลอง +' + coins : ticket ? 'ได้รับ ' + coins + ' เหรียญ' : 'โหมดฝึก · ไม่สะสมเหรียญ'), actions);
  }
  await save();
}

// ใช้เวลาในเกมร่วมกัน เพื่อให้พักได้ทั้งตัวจับเวลาและช่วงแสดงเฉลย
function clock(session) {
  let last = performance.now();
  function tick(now) {
    if (session.controls.signal.aborted) return;
    const dt = Math.max(0, Math.min(now - last, 150));
    last = now;
    if (!dialog.open && !document.hidden) {
      session.update?.(dt);
      if (session.wait && (session.wait.ms -= dt) <= 0 && !session.controls.signal.aborted) {
        const { action } = session.wait;
        session.wait = null;
        action();
      }
    }
    if (!session.controls.signal.aborted) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function pause() {
  if (!round || dialog.open) return;
  popup('⏸', 'พักเกม', games[round.id][1], [['จบเกม', finish], ['เล่นต่อ']], true);
  el('gameDialogActions').lastElementChild.focus();
}
el('pauseGameBtn').onclick = pause;
el('endGameBtn').onclick = () => {
  if (round) popup('⏱️', 'จบเกมตอนนี้ไหม?', 'สรุปคะแนนที่ทำได้จนถึงตอนนี้',
    [['เล่นต่อ'], ['จบเกม', finish]], true);
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && round && !dialog.open) {
    e.preventDefault();
    pause();
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

let audio, audible = false;
el('sound').onclick = () => {
  if (!window.AudioContext) { el('sound').hidden = true; return; }
  audio ||= new AudioContext();
  audio.resume();
  audible = !audible;
  el('sound').setAttribute('aria-pressed', audible);
  el('sound').textContent = audible ? 'เสียงเปิด' : 'เสียงปิด';
  chime(true);
};

function chime(ok) {
  if (!audible || document.hidden) return;
  (ok ? [523, 784] : [294, 220]).forEach((frequency, i) => {
    const wave = audio.createOscillator(), gain = audio.createGain();
    const t = audio.currentTime + i * .085;
    wave.frequency.value = frequency;
    gain.gain.setValueAtTime(.055, t);
    gain.gain.exponentialRampToValueAtTime(.001, t + .19);
    wave.connect(gain).connect(audio.destination);
    wave.start(t);
    wave.stop(t + .2);
  });
}

function layout(html) {
  body.innerHTML = '<div class="meter"><div id="bar"></div></div>' + html +
    '<p id="feedback" role="status"></p>';
  body.focus({preventScroll:true});
}
function feedback(text, wrong = false) {
  el('feedback').textContent = text;
  el('feedback').classList.toggle('wrong', wrong);
}

function best(id, score = 0) {
  let high = 0;
  const key = 'edubio.arcade.' + ({ memory:'evidence', bubble:'survey2' }[id] || id);
  try {
    high = Number(localStorage.getItem(key)) || 0;
    if (score > high) localStorage.setItem(key, score);
  } catch { /* ปิด localStorage ก็ยังเล่นได้ */ }
  const value = Math.max(high, score);
  document.querySelector('[data-game="' + id + '"] .record').textContent =
    value ? '★ สถิติในเครื่อง ' + value + ' แต้ม' : '';
  return value;
}
buttons.forEach(btn => best(btn.dataset.play));

if (TEST_MODE) {
  document.querySelector('.coin-display').textContent = 'โหมดทดสอบ';
  document.querySelector('.coin-display').title = 'เล่นได้ไม่จำกัด ใช้เหรียญจำลอง';
  document.querySelector('.plays-box p').textContent = 'โหมดฝึกซ้อม';
  document.querySelector('.games-hero h1 + p').textContent = 'เลือกภารกิจ แล้วลองทำลายสถิติของตัวเอง';
  document.querySelector('#gameHub > p').textContent = 'เหรียญในหน้าสรุปเป็นเหรียญจำลอง ไม่มีผลต่อยอดในบัญชี';
} else {
  try {
    const { connect } = await import('./game_account.js');
    account = await connect();
  } catch (error) {
    console.warn('เปิดโหมดฝึก', error);
  }
  setInterval(() => { if (!round && !busy) refresh(); }, 30000);
}
refresh();

function sorter() {
  const names = Object.keys(PHYLA);
  const animals = names.flatMap(phylum => PHYLA[phylum].map(name => ({ name, phylum })));
  let deck = [], correct = 0, attempts = 0, streak = 0, longest = 0, score = 0, hints = 2;
  let remaining = SORTER_SECONDS * 1000;
  const mistakes = new Set();
  round.result = () => [
    'ถูก ' + correct + ' จาก ' + attempts + ' ข้อ · คอมโบสูงสุด ×' + longest +
    (mistakes.size ? '\n\nทบทวนข้อที่พลาด\n' + [...mistakes].join('\n') : ''),
    sorterCoins(correct), score
  ];
  layout(`<div class="specimen">
    <div class="scanner"><img src="assets/game-scout.webp" width="134" height="134" alt=""></div>
    <div><p id="task"></p><h3 id="name"></h3></div>
    <div class="combo"><strong id="streak"></strong><div id="chain"></div><small>ครบ 3 รับ +3 วิ</small></div>
  </div>
  <div id="phyla"></div>
  <button class="assist" id="hint">ตัด 2 ตัวเลือก · เหลือ 2</button>`);
  const choices = el('phyla'), hint = el('hint');
  function stats() {
    el('stageStats').textContent = '★ ' + score + ' แต้ม   ·   ถูก ' + correct + '   ·   ' + Math.ceil(remaining/1000) + ' วิ';
    el('streak').textContent = 'คอมโบ ×' + streak;
    el('chain').innerHTML = [0,1,2].map(n => '<i class="' + (n < streak % 3 ? 'lit' : '') + '"></i>').join('');
  }
  function next() {
    if (!deck.length) deck = shuffle(animals);
    const item = deck.pop();
    const reverse = attempts % 3 === 2;
    const target = reverse ? item.name : item.phylum;
    el('task').textContent = reverse ? 'สัตว์ชนิดใดอยู่ในไฟลัมนี้?' : 'สัตว์ชนิดนี้อยู่ไฟลัมใด?';
    el('name').textContent = reverse ? item.phylum : item.name;
    const others = shuffle(names.filter(x => x !== item.phylum)).slice(0,4)
      .map(x => reverse ? shuffle(PHYLA[x])[0] : x);
    feedback('แตะคำตอบ หรือกดเลข 1–5');
    hint.disabled = !hints;
    hint.onclick = () => {
      if (!hints || round.wait) return;
      const wrong = [...choices.children].filter(b => b.value !== target);
      for (const b of shuffle(wrong).slice(0,2)) b.disabled = true;
      hint.disabled = true;
      hint.textContent = 'ตัด 2 ตัวเลือก · เหลือ ' + (--hints);
    };
    choices.replaceChildren(...shuffle([...others, target]).map((name, i) => {
      const btn = document.createElement('button');
      btn.innerHTML = '<b>' + (i+1) + '</b>' + name;
      btn.value = name;
      btn.onclick = () => {
        if (!round || round.wait) return;
        const ok = name === target;
        chime(ok);
        attempts++;
        if (ok) correct++;
        else mistakes.add(item.name + ' → ' + item.phylum);
        streak = ok ? streak + 1 : 0;
        longest = Math.max(longest, streak);
        const points = ok ? 100 + Math.min(5,streak - 1)*25 : 0;
        score += points;
        const bonus = ok && streak % 3 === 0;
        if (bonus) remaining += 3000;
        hint.disabled = true;
        for (const choice of choices.children) {
          choice.disabled = true;
          if (choice.value === target) choice.classList.add('right');
          else if (btn === choice) choice.classList.add('miss');
        }
        stats();
        feedback(ok ? '✓ +' + points + (bonus ? ' แต้ม · โบนัสเวลา +3 วินาที!' : ' แต้ม') :
          'เฉลย · ' + item.name + ' อยู่ใน ' + item.phylum, !ok);
        round.wait = { ms: ok ? 540 : 1650, action: next };
      };
      return btn;
    }));
  }
  document.addEventListener('keydown', e => {
    if (!dialog.open && !e.repeat && /^[1-5]$/.test(e.key)) choices.children[e.key - 1].click();
  }, {signal: round.controls.signal});
  next();
  stats();
  round.update = dt => {
    if (round.wait) return;
    const before = Math.ceil(remaining/1000);
    remaining = Math.max(0, remaining - dt);
    el('bar').style.width = Math.min(100, remaining / SORTER_SECONDS / 10) + '%';
    if (Math.ceil(remaining/1000) !== before) stats();
    if (!remaining) finish();
  };
}
