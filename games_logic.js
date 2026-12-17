// ตรรกะของหน้าเกม (ไม่มี DOM / Firebase) — แยกไว้เพื่อให้ทดสอบได้ง่าย

// จำนวนครั้งที่เล่นได้ต่อวัน
export const PLAYS_PER_DAY = 3;
// false = 3 ครั้งรวมทุกเกม, true = เกมละ 3 ครั้ง
export const LIMIT_PER_GAME = false;
// เหรียญสูงสุดต่อการเล่น 1 ครั้ง (เท่ากับ Quiz ประจำวัน)
export const MAX_COINS_PER_PLAY = 6;

export const GAME_IDS = ['sorter', 'memory', 'bubble'];

// ใช้รูปแบบวันที่เดียวกับ Quiz ประจำวัน
export function getDateKey(date = new Date()) {
  return date.toLocaleDateString('th-TH');
}

// สถานะการเล่นของวันนี้ (ถ้าเป็นข้อมูลของวันอื่น ให้เริ่มนับใหม่)
export function normalizePlays(saved, dateKey = getDateKey()) {
  const counts = {};
  GAME_IDS.forEach(id => { counts[id] = 0; });
  if (saved && saved.date === dateKey && saved.counts) {
    GAME_IDS.forEach(id => {
      const n = Number(saved.counts[id]);
      counts[id] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    });
  }
  return { date: dateKey, counts };
}

export function totalPlays(state) {
  return GAME_IDS.reduce((sum, id) => sum + (state.counts[id] || 0), 0);
}

export function playsLeft(state, gameId) {
  const used = LIMIT_PER_GAME ? (state.counts[gameId] || 0) : totalPlays(state);
  return Math.max(0, PLAYS_PER_DAY - used);
}

// คืนค่าสถานะใหม่หลังใช้สิทธิ์ 1 ครั้ง (หรือ null ถ้าสิทธิ์หมด)
export function consumePlay(state, gameId) {
  if (!GAME_IDS.includes(gameId) || playsLeft(state, gameId) <= 0) return null;
  return { date: state.date, counts: { ...state.counts, [gameId]: (state.counts[gameId] || 0) + 1 } };
}

// รวมสถานะจากสองแหล่ง (Firestore + เครื่อง) โดยเชื่อค่าที่มากกว่า เพื่อกันการล้างข้อมูลแล้วเล่นซ้ำ
export function mergePlays(a, b, dateKey = getDateKey()) {
  const x = normalizePlays(a, dateKey);
  const y = normalizePlays(b, dateKey);
  const counts = {};
  GAME_IDS.forEach(id => { counts[id] = Math.max(x.counts[id], y.counts[id]); });
  return { date: dateKey, counts };
}

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---- การคิดเหรียญของแต่ละเกม ----

// แยกไฟลัมสัตว์: ทุก 2 ข้อที่ถูก = 1 เหรียญ
export function sorterCoins(correct) {
  return Math.min(MAX_COINS_PER_PLAY, Math.floor(Math.max(0, correct) / 2));
}

export const caseCoins = solved => Math.min(MAX_COINS_PER_PLAY, solved);
export const diveCoins = photos => Math.min(MAX_COINS_PER_PLAY, Math.floor(photos * 2 / 3));

