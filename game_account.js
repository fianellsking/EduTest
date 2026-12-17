import { auth, db, appId } from './firebase_app.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { doc, getDoc, runTransaction, increment, deleteField } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { consumePlay, mergePlays } from './games_logic.js';

export async function connect() {
  await auth.authStateReady();
  const uid = auth.currentUser?.uid;
  onAuthStateChanged(auth, user => {
    if (user?.uid !== uid) location.reload();
  });
  if (!uid) return null;

  const profile = doc(db, 'artifacts', appId, 'users', uid, 'profiles', 'userProfile');
  const key = 'gamePlays:' + appId + ':' + uid;
  function read(data) {
    let local;
    try { local = JSON.parse(localStorage.getItem(key)); } catch {}
    return mergePlays(data?.gamePlays, local);
  }
  const data = (await getDoc(profile)).data();
  return {
    balance: data?.coins || 0,
    plays: read(data),
    async reserve(game) {
      const ticket = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
      const result = await runTransaction(db, async tx => {
        const data = (await tx.get(profile)).data();
        const state = read(data);
        const next = consumePlay(state, game);
        if (!next) return { plays: state };
        // Keep concurrent rounds independent, including a game spanning midnight.
        const pending = { [ticket]: Date.now() };
        for (const [id, started] of Object.entries(data?.gamePending || {})) {
          if (Date.now() - started > 86400000) pending[id] = deleteField();
        }
        tx.set(profile, { gamePlays: next, gamePending: pending }, { merge: true });
        return { plays: next, ticket };
      });
      this.plays = result.plays;
      try { localStorage.setItem(key, JSON.stringify(this.plays)); } catch {}
      return result.ticket;
    },
    async reward(ticket, coins) {
      this.balance = await runTransaction(db, async tx => {
        const data = (await tx.get(profile)).data();
        const balance = data.coins || 0;
        if (!data.gamePending?.[ticket]) return balance;
        tx.update(profile, { ['gamePending.' + ticket]: deleteField(), coins: increment(coins) });
        return balance + coins;
      });
      try { localStorage.setItem('userCoinBalance', this.balance); } catch {}
    }
  };
}
