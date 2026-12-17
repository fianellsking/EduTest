import { taxonomyQuestions } from './taxonomy_questions.js';

export const QUESTIONS_PER_DAY = 3;
// Keep existing Thai quizStatus keys, including the Buddhist calendar year.
const thaiDay = new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok' });
export const quizDay = (now = new Date()) => thaiDay.format(now);

// Every device starts with the same seed for the Thai calendar day.
// Draw without replacement from a copy so the game question bank stays intact.
export function questionsForDay(day) {
  let seed = 2166136261;
  for (const ch of day) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  const pool = [...taxonomyQuestions];
  const questions = [];
  while (questions.length < QUESTIONS_PER_DAY && pool.length) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const index = Math.floor(seed / 4294967296 * pool.length);
    questions.push(pool.splice(index, 1)[0]);
  }
  return questions;
}
