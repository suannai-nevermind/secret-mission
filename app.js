import { TASKS, TASK_MAP, CATS, CONFIRM, EX_PROMPT, PTS, HAND_SIZE } from './tasks.js';
import { STRINGS, LANGS } from './i18n.js';
import { createStore } from './store.js';

const store = await createStore();
const LOCAL = store.mode === 'local';
// 本地演示模式下每个标签页是一名独立玩家
const persist = LOCAL ? sessionStorage : localStorage;
const MIN_PLAYERS = 2;

const EMOJIS = ['🦊', '🐸', '🐼', '🦄', '🐙', '🐧', '🦖', '🐱', '🐶', '🐵', '🦉', '🐨', '🐯', '🍄', '👽', '🤖', '🥷', '🧛', '🦀', '🐝'];
const DURATIONS = [0, 15, 30, 45, 60, 90]; // 0 = 不限时

// ---------- 语言 ----------
let L = localStorage.getItem('sm_lang') || (() => {
  const n = (navigator.language || '').toLowerCase();
  return n.startsWith('zh') ? 'zh' : n.startsWith('de') ? 'de' : 'en';
})();
const t = (k, ...a) => { const v = STRINGS[L][k] ?? STRINGS.zh[k]; return typeof v === 'function' ? v(...a) : v; };
const tt = o => (o ? o[L] || o.zh || '' : '');
document.documentElement.lang = L === 'zh' ? 'zh-CN' : L;

const app = document.getElementById('app');
const $toast = document.getElementById('toast');

// ---------- 小工具 ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const stars = n => '★'.repeat(n) + '<span class="dim">' + '★'.repeat(3 - n) + '</span>';
const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function rid(n = 10) {
  const c = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(n)), x => c[x % c.length]).join('');
}
function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $toast.classList.remove('show'), 2400);
}
function confetti() {
  const colors = ['#FF6FAE', '#FFD23F', '#5B9DFF', '#3DDC97', '#9B7BFF', '#FF8A3D'];
  for (let i = 0; i < 140; i++) {
    const d = document.createElement('div');
    d.className = 'confetti';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = pickOne(colors);
    d.style.animationDuration = 2.2 + Math.random() * 2 + 's';
    d.style.animationDelay = Math.random() * 0.6 + 's';
    d.style.transform = `rotate(${Math.random() * 360}deg)`;
    if (Math.random() < 0.4) d.style.borderRadius = '50%';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 5000);
  }
}

// ---------- 状态 ----------
const me = { id: persist.getItem('sm_pid') || (() => { const v = rid(); persist.setItem('sm_pid', v); return v; })() };
const ui = {
  name: persist.getItem('sm_name') || '',
  emoji: persist.getItem('sm_emoji') || pickOne(EMOJIS),
  gender: persist.getItem('sm_gender') || 'x',
  native: persist.getItem('sm_native') || '',
  joinCode: '',
  peek: null, pick: null, armed: null,
  doneSheet: false, targetPick: null,
  guesses: {}, answers: {},
  phaseKey: '', confettiKey: '', busy: false, showClaim: false,
};
let roomCode = new URLSearchParams(location.search).get('room');
let room;            // undefined = 加载中, null = 不存在
let unsub = null;
let advancing = '';

const path = p => `rooms/${roomCode}${p ? '/' + p : ''}`;
const P = () => (room && room.players) || {};
const ids = () => Object.keys(P()).sort((a, b) => (P()[a].joinedAt || 0) - (P()[b].joinedAt || 0));
const others = () => ids().filter(id => id !== me.id);
const isHost = () => room && room.hostId === me.id;
const mine = () => P()[me.id];
const mode = () => (room && room.mode) || 'normal';
const roomDur = () => (room && room.durationMin != null ? room.durationMin : 30);
const ava = p => `<span class="ava">${esc(p?.emoji || '❔')}</span>`;
const pname = id => esc(P()[id]?.name || t('leftPlayer'));

// 交流模式下可以作证的人：母语不同的玩家
function eligibleWitnesses() {
  const list = others();
  if (mode() !== 'exchange') return list;
  const my = mine()?.native;
  return list.filter(id => P()[id].native && P()[id].native !== my);
}

// ---------- 路由 ----------
function openRoom(code, push = true) {
  roomCode = code;
  persist.setItem('sm_lastRoom', code);
  if (push) history.pushState({}, '', '?room=' + code);
  if (unsub) unsub();
  room = undefined;
  render();
  unsub = store.subscribe(`rooms/${code}`, v => { room = v; onRoom(); });
}
function goHome() {
  if (unsub) unsub();
  unsub = null; room = undefined; roomCode = null;
  history.pushState({}, '', location.pathname);
  render();
}
window.addEventListener('popstate', () => {
  const c = new URLSearchParams(location.search).get('room');
  if (c) openRoom(c, false); else { if (unsub) unsub(); roomCode = null; render(); }
});

// 认领座位：这台设备的请求被批准/拒绝后的处理
function checkMyClaim() {
  const c = room && room.claims && room.claims[me.id];
  if (!c) return;
  if (c.approved && P()[c.seat]) {
    const oldId = me.id;
    me.id = c.seat;
    persist.setItem('sm_pid', c.seat);
    const p = P()[c.seat];
    if (p.name) persist.setItem('sm_name', p.name);
    if (p.emoji) persist.setItem('sm_emoji', p.emoji);
    if (p.native) persist.setItem('sm_native', p.native);
    ui.phaseKey = '';
    ui.showClaim = false;
    store.update(path(), { [`claims/${oldId}`]: null });
    toast(t('claimApproved'));
  } else if (c.rejected) {
    store.update(path(), { [`claims/${me.id}`]: null });
    toast(t('claimRejected'));
  }
}

function onRoom() {
  checkMyClaim();
  const key = room ? `${room.status}:${room.round || 0}` : '';
  if (key !== ui.phaseKey) {
    ui.phaseKey = key;
    Object.assign(ui, { peek: null, pick: null, armed: null, doneSheet: false, targetPick: null, guesses: {}, answers: {} });
    advancing = '';
  }
  render();
  hostTick();
}

// ---------- 渲染 ----------
function render() {
  const a = document.activeElement;
  const fid = a && a.id;
  const pos = fid && a.selectionStart;
  app.innerHTML = view();
  if (fid) {
    const el = document.getElementById(fid);
    if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { /* 忽略 */ } }
  }
  document.title = `${t('appName')} · Secret Mission`;
  tickCountdowns();
  if (room && room.status === 'reveal' && (room.revealIndex || 0) > ids().length) {
    const k = 'c' + (room.round || 0);
    if (ui.confettiKey !== k) { ui.confettiKey = k; confetti(); }
  }
}

function btnArm(key, label, cls = 'btn-pink', extra = '') {
  const on = ui.armed === key;
  return `<button class="btn ${on ? 'btn-red armed' : cls}" data-act="${key}" ${extra}>${on ? t('tapAgain') : label}</button>`;
}

function langSwitch() {
  return `<div class="lang" role="group" aria-label="Language">${LANGS.map(([k, label]) =>
    `<button class="lang-btn ${L === k ? 'on' : ''}" data-act="lang" data-v="${k}">${label}</button>`).join('')}</div>`;
}

function shell(body, { title = '' } = {}) {
  const host = room && P()[room.hostId];
  return `
    <header class="topbar">
      <button class="logo-sm" data-act="home" title="${esc(t('home'))}">🕵️ <span class="lt">${esc(t('appName'))}</span></button>
      <div class="topbar-r">
        ${roomCode ? `<span class="pill">${t('room')} <b>${esc(roomCode)}</b></span>` : ''}
        ${langSwitch()}
      </div>
    </header>
    ${claimRequests()}
    ${title ? `<h2 class="h2">${title}</h2>` : ''}
    ${body}
    ${room && room.status !== 'lobby' && !isHost() && P()[me.id] ? `
      <footer class="foot">${t('host')}: ${host ? ava(host) + esc(host.name) : t('hostGone')} · ${btnArm('takeHost', t('takeHost'), 'btn-link')}</footer>` : ''}
  `;
}

// ---------- 认领座位 ----------
// 普通座位由房主批准；房主本人的座位由其他任意玩家批准
function canApprove(seat) {
  if (!room || !P()[me.id] || me.id === seat) return false;
  return seat === room.hostId ? true : isHost();
}
function claimRequests() {
  const cl = (room && room.claims) || {};
  return Object.entries(cl)
    .filter(([, c]) => c && !c.approved && !c.rejected && P()[c.seat] && canApprove(c.seat))
    .map(([dev, c]) => `
      <div class="card stack claim-req">
        <b>🔔 ${esc(t('claimReq', P()[c.seat].name))}</b>
        <p class="muted">${t('claimReqSub')}</p>
        <div class="row">
          <button class="btn btn-ghost" data-act="rejectClaim" data-v="${dev}">${t('reject')}</button>
          <button class="btn btn-green" data-act="approveClaim" data-v="${dev}">${t('approve')}</button>
        </div>
      </div>`).join('');
}
function claimList() {
  const mineClaim = (room.claims || {})[me.id];
  if (mineClaim && !mineClaim.rejected && !mineClaim.approved) {
    return `<div class="card center">
      <div class="big-emoji bounce">⏳</div>
      <p class="lead">${esc(t('claimWaiting', P()[mineClaim.seat]?.name || ''))}</p>
      <button class="btn btn-ghost" data-act="cancelClaim">${t('claimCancel')}</button>
    </div>`;
  }
  return `<div class="card stack">
    <b>${t('claimTitle')}</b>
    <p class="muted">${t('claimHint')}</p>
    <div class="claim-list">${ids().map(id => `
      <div class="claim-row">${ava(P()[id])}<span class="rn">${pname(id)}</span>
        <button class="btn btn-blue small" data-act="claimSeat" data-v="${id}">${t('claimBtn')}</button>
      </div>`).join('')}</div>
  </div>`;
}

// 任务卡（完整版）
function taskCard(tk, { showConfirm = false, cls = '' } = {}) {
  const c = CATS[tk.cat];
  const body = tk.mode === 'exchange'
    ? `<div class="tcard-text small-t">${esc(tt(EX_PROMPT[tk.cat]))}</div>
       <div class="phrase">${esc(tk.phrase)}</div>
       ${tk.pinyin ? `<div class="pinyin">${esc(tk.pinyin)}</div>` : ''}
       ${tk.lang !== L && tt(tk.mean) ? `<div class="mean">${t('meaning')}${esc(tt(tk.mean))}</div>` : ''}`
    : `<div class="tcard-text">${esc(tt(tk.text))}</div>`;
  return `
    <div class="tcard ${c.cls} ${cls}">
      <div class="tcard-top"><span class="tag">${c.icon} ${esc(tt(c.name))}</span><span class="stars">${stars(tk.stars)}</span></div>
      ${body}
      ${showConfirm ? `<div class="tcard-foot">${t('witness')}${esc(tt(CONFIRM[tk.confirm]))}</div>` : ''}
    </div>`;
}

// 任务卡（竞猜用的紧凑版）
function optText(tk) {
  if (tk.mode !== 'exchange') return esc(tt(tk.text));
  return `<b>${esc(tk.phrase)}</b>${tk.pinyin ? ` <span class="pinyin-s">${esc(tk.pinyin)}</span>` : ''}${tk.lang !== L && tt(tk.mean) ? `<span class="mean-s">${esc(tt(tk.mean))}</span>` : ''}`;
}

function waitList(doneMap, label) {
  const left = ids().filter(id => !doneMap[id]);
  return `
    <div class="card center">
      <div class="big-emoji bounce">⏳</div>
      <p class="lead">${label}</p>
      <div class="chips">${ids().map(id => `<span class="chip ${doneMap[id] ? 'ok' : 'wait'}">${ava(P()[id])}${pname(id)} ${doneMap[id] ? '✓' : '…'}</span>`).join('')}</div>
      ${left.length ? `<p class="muted">${t('left', left.length)}</p>` : ''}
    </div>`;
}

function view() {
  if (!roomCode) return homeView();
  if (room === undefined) return shell(`<div class="card center"><div class="big-emoji spin">🌀</div><p class="lead">${t('loadingRoom')}</p></div>`);
  if (room === null) return shell(`<div class="card center"><div class="big-emoji">🫥</div><p class="lead">${t('notFound')}</p><button class="btn btn-blue" data-act="home">${t('backHome')}</button></div>`);
  if (!mine()) return room.status === 'lobby' ? joinView() : lockedView();
  switch (room.status) {
    case 'lobby': return lobbyView();
    case 'drawing': return drawingView();
    case 'playing': return playingView();
    case 'guessing': return guessingView();
    case 'confirming': return confirmingView();
    case 'reveal': return (room.revealIndex || 0) > ids().length ? boardView() : revealView();
    default: return shell('<p>?</p>');
  }
}

function homeView() {
  const last = persist.getItem('sm_lastRoom');
  return `
    <header class="topbar"><span></span><div class="topbar-r">${langSwitch()}</div></header>
    <div class="hero">
      <div class="logo-blob wobble">🕵️</div>
      <h1 class="title">${esc(t('appName'))}</h1>
      <p class="tagline">${t('tagline')}</p>
    </div>
    <div class="card stack">
      <button class="btn btn-pink big" data-act="create">${t('create')}</button>
      <div class="or"><span>${t('or')}</span></div>
      <div class="row">
        <input id="joinCode" class="input code-in" inputmode="numeric" maxlength="4" placeholder="${esc(t('codePh'))}" data-bind="joinCode" value="${esc(ui.joinCode)}">
        <button class="btn btn-blue" data-act="joinCode">${t('enter')}</button>
      </div>
      ${last ? `<button class="btn btn-ghost" data-act="rejoin">${esc(t('rejoin', last))}</button>` : ''}
    </div>
    <details class="card rules">
      <summary>${t('howTo')}</summary>
      <ol>${t('rules').map(r => `<li>${esc(r)}</li>`).join('')}</ol>
    </details>
    ${LOCAL ? `<div class="banner">${t('localBanner')}</div>` : ''}
  `;
}

function genderPicker() {
  return `
    <label class="lbl">${t('gender')} <span class="muted">${t('genderNote')}</span></label>
    <div class="seg">
      ${[['m', t('male')], ['f', t('female')], ['x', t('noSay')]].map(([v, l]) => `<button class="seg-btn ${ui.gender === v ? 'on' : ''}" data-act="gender" data-v="${v}">${l}</button>`).join('')}
    </div>`;
}
function nativePicker(act = 'native') {
  const cur = act === 'native' ? ui.native : mine()?.native;
  return `
    <div class="seg">
      ${[['zh', t('nZh')], ['de', t('nDe')]].map(([v, l]) => `<button class="seg-btn big-seg ${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}
    </div>`;
}

function joinView() {
  const ex = mode() === 'exchange';
  return shell(`
    <div class="card stack">
      <label class="lbl" for="name">${t('nickname')}</label>
      <input id="name" class="input" maxlength="12" placeholder="${esc(t('nickPh'))}" data-bind="name" value="${esc(ui.name)}">
      <label class="lbl">${t('avatar')}</label>
      <div class="emoji-grid">${EMOJIS.map(e => `<button class="emoji-btn ${ui.emoji === e ? 'on' : ''}" data-act="emoji" data-v="${e}">${e}</button>`).join('')}</div>
      ${ex ? `<label class="lbl">${t('native')} <span class="muted">${t('nativeNote')}</span></label>${nativePicker()}` : genderPicker()}
      <button class="btn btn-pink big" data-act="join">${esc(t('sit', ui.emoji))}</button>
    </div>
    <p class="muted center">${t('alreadyIn')}${ids().map(id => ava(P()[id])).join(' ') || t('nobodyFirst')}</p>
    ${ids().length ? (ui.showClaim || (room.claims || {})[me.id] ? claimList() : `<div class="center"><button class="btn btn-link" data-act="showClaim">${t('claimLink')}</button></div>`) : ''}
  `, { title: t('joinTitle') });
}

function lockedView() {
  return shell(`
    <div class="card center">
      <div class="big-emoji">🙈</div>
      <p class="lead">${t('lockedMsg')}</p>
    </div>
    ${claimList()}`);
}

// 开局前的检查：返回 null 表示可以开，否则返回原因
function startBlocker() {
  const list = ids();
  if (list.length < MIN_PLAYERS) return t('needMin', MIN_PLAYERS);
  if (mode() === 'exchange') {
    if (list.some(id => !P()[id].native)) return t('exNeedNative');
    const langs = new Set(list.map(id => P()[id].native));
    if (!(langs.has('zh') && langs.has('de'))) return t('exNeedBoth');
  }
  return null;
}

function lobbyView() {
  const link = location.origin + location.pathname + '?room=' + roomCode;
  const n = ids().length;
  const dur = roomDur();
  const ex = mode() === 'exchange';
  const block = startBlocker();
  const flag = id => (ex && P()[id].native ? (P()[id].native === 'zh' ? ' 🇨🇳' : ' 🇩🇪') : '');
  return shell(`
    ${ex && !mine().native ? `<div class="card stack attention"><b>${t('pickNative')}</b>${nativePicker('setNative')}</div>` : ''}
    <div class="card center">
      <div class="code-tiles">${String(roomCode).split('').map((d, i) => `<span class="tile t${i}">${esc(d)}</span>`).join('')}</div>
      <img class="qr" alt="QR" src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(link)}">
      <p class="muted">${t('scanHint')}</p>
      <button class="btn btn-ghost small" data-act="copyLink">${t('copyLink')}</button>
    </div>
    <div class="card">
      <div class="row-between"><b>${t('seated', n)}</b><span class="muted">${n < MIN_PLAYERS ? t('needMin', MIN_PLAYERS) : t('enough')}</span></div>
      <div class="players">${ids().map((id, i) => `
        <div class="player pop" style="animation-delay:${i * 60}ms">
          <span class="ava-lg wobble-slow">${esc(P()[id].emoji)}</span>
          <span class="pn">${pname(id)}${id === room.hostId ? ' 👑' : ''}${flag(id)}${id === me.id ? `<small>${t('you')}</small>` : ''}</span>
        </div>`).join('')}</div>
    </div>
    ${isHost() ? `
      <div class="card stack">
        <label class="lbl">${t('modeLabel')}</label>
        <div class="seg">
          <button class="seg-btn ${!ex ? 'on' : ''}" data-act="mode" data-v="normal">${t('modeNormal')}</button>
          <button class="seg-btn ${ex ? 'on' : ''}" data-act="mode" data-v="exchange">${t('modeEx')}</button>
        </div>
        ${ex ? `<p class="muted">${t('modeExNote')}</p>` : ''}
        <label class="lbl">${t('durLabel')}</label>
        <div class="seg">${DURATIONS.map(m => `<button class="seg-btn ${dur === m ? 'on' : ''}" data-act="dur" data-v="${m}">${t('durOpt', m)}</button>`).join('')}</div>
        ${dur === 0 ? `<p class="muted">${t('untimedNote')}</p>` : ''}
        ${block && n >= MIN_PLAYERS ? `<p class="warn">⚠️ ${block}</p>` : ''}
        <button class="btn btn-green big" data-act="start" ${block ? 'disabled' : ''}>${t('start')}</button>
      </div>` : `
      <div class="card center">
        <p class="lead">${t('waitHost')}<span class="dots"><i>.</i><i>.</i><i>.</i></span></p>
        <p class="muted">${t('modeShow')}${ex ? t('modeEx') : t('modeNormal')} · ${t('durShow')}${t('durOpt', dur)}</p>
        ${ex ? `<p class="muted">${t('modeExNote')}</p>` : ''}
      </div>`}
    <div class="center"><button class="btn btn-link" data-act="leave">${t('leave')}</button></div>
  `, { title: t('lobbyTitle') });
}

function drawingView() {
  const m = mine();
  if (m.taskId) {
    const done = Object.fromEntries(ids().map(id => [id, !!P()[id].taskId]));
    return shell(waitList(done, t('lockedWait')), { title: t('pickedTitle') });
  }
  const hand = m.hand || [];
  return shell(`
    <p class="hint">${t('drawHint')}</p>
    <div class="hand">
      ${hand.map(tid => {
        const tk = TASK_MAP[tid];
        if (!tk) return '';
        const sel = ui.pick === tid;
        return `<button class="pickcard ${sel ? 'sel' : ''}" data-act="pick" data-v="${tid}">
          ${taskCard(tk, { showConfirm: true })}
          ${sel ? `<span class="selmark">${t('selected')}</span>` : ''}
        </button>`;
      }).join('')}
    </div>
    <div class="sticky-bottom">${ui.pick ? btnArm('lock', t('lock'), 'btn-pink big') : `<button class="btn big" disabled>${t('pickFirst')}</button>`}</div>
  `, { title: t('drawTitle') });
}

function playingView() {
  const m = mine();
  const tk = TASK_MAP[m.taskId];
  const peek = ui.peek === 'mine';
  const tips = t('tips');
  const tip = tips[Math.floor(Date.now() / 20000) % tips.length];
  let action;
  if (m.done) {
    action = `<div class="card center done-card">
      <div class="big-emoji">🎉</div>
      <p class="lead">${t('doneMsg')}${ava(P()[m.targetId])}${pname(m.targetId)}</p>
      <p class="muted">${t('doneSub')}</p>
      ${btnArm('undoDone', t('undo'), 'btn-link')}
    </div>`;
  } else if (ui.doneSheet) {
    const el = eligibleWitnesses();
    action = `<div class="card stack sheet">
      <b>${t('whoWitness')}</b>
      <p class="muted">${t('witnessNote', esc(tt(CONFIRM[tk.confirm])))}${mode() === 'exchange' ? ' ' + t('exWitnessNote') : ''}</p>
      <div class="pick-list">${el.length ? el.map(id => `<button class="pick-btn ${ui.targetPick === id ? 'on' : ''}" data-act="target" data-v="${id}">${ava(P()[id])}${pname(id)}</button>`).join('') : `<span class="muted">${t('noEligible')}</span>`}</div>
      <div class="row"><button class="btn btn-ghost" data-act="cancelDone">${t('cancel')}</button><button class="btn btn-green" data-act="submitDone">${t('submit')}</button></div>
    </div>`;
  } else {
    action = `<button class="btn btn-green big jiggle" data-act="openDone">${t('iDidIt')}</button>`;
  }
  return shell(`
    ${room.endsAt
      ? `<div class="countdown-blob"><span class="cd-label">${t('timeLeft')}</span><span class="cd" data-countdown="${room.endsAt}">--:--</span></div>`
      : `<div class="countdown-blob"><span class="cd-label">${t('untimed')}</span><span class="cd">∞</span></div>`}
    <div class="peekzone ${peek ? 'peek' : ''}" data-hold="mine">
      ${peek && tk ? taskCard(tk, { showConfirm: true, cls: 'big-card' }) : `
        <div class="back bk4"><span class="q small-q">👀</span><span class="no">${t('holdPeek')}</span><span class="no-sub">${t('holdPeekSub')}</span></div>`}
    </div>
    ${action}
    ${readyEndCard()}
    <div class="tip">💡 ${esc(tip)}</div>
    ${isHost() ? `<div class="center">${btnArm('endEarly', t('forceEnd'), 'btn-ghost small')}</div>` : ''}
  `, { title: t('playTitle') });
}

function readyEndCard() {
  const re = room.readyEnd || {};
  const list = ids();
  const n = list.filter(id => re[id]).length;
  const mineReady = !!re[me.id];
  return `<div class="card stack ready-card">
    <div class="row-between"><b>${t('readyN', n, list.length)}</b><span>${list.filter(id => re[id]).map(id => ava(P()[id])).join('') || `<span class="muted">${t('nobodyYet')}</span>`}</span></div>
    <p class="muted">${t('readyNote')}${room.endsAt ? ' ' + t('readyNoteTimed') : ''}</p>
    <button class="btn ${mineReady ? 'btn-ghost' : 'btn-yellow'}" data-act="readyEnd">${mineReady ? t('readyOff') : t('readyOn')}</button>
  </div>`;
}

function guessingView() {
  const gd = room.guessDone || {};
  if (gd[me.id]) {
    return shell(waitList(gd, t('guessWait')) +
      (isHost() ? `<div class="center">${btnArm('skipGuess', t('skipWait'), 'btn-ghost small')}</div>` : ''), { title: t('guessTitle') });
  }
  return shell(`
    <p class="hint">${t('guessHint')}</p>
    ${others().map(id => `
      <div class="card guess-block">
        <div class="gb-head">${ava(P()[id])}<b>${esc(t('pickedIs', P()[id]?.name || ''))}</b></div>
        <div class="opts">${(P()[id].hand || []).map(tid => {
          const tk = TASK_MAP[tid];
          return tk ? `<button class="opt ${ui.guesses[id] === tid ? 'on' : ''} ${CATS[tk.cat].cls}" data-act="guess" data-t="${id}" data-v="${tid}"><span class="stars">${stars(tk.stars)}</span><span class="opt-t">${optText(tk)}</span></button>` : '';
        }).join('')}</div>
      </div>`).join('')}
    <div class="sticky-bottom"><button class="btn btn-pink big" data-act="submitGuess">${t('submitGuess', Object.keys(ui.guesses).length, others().length)}</button></div>
  `, { title: t('guessTitle') });
}

function claimsOnMe() {
  return ids().filter(id => id !== me.id && P()[id].done && P()[id].targetId === me.id);
}

function confirmingView() {
  const cd = room.confirmDone || {};
  if (cd[me.id]) {
    return shell(waitList(cd, t('confirmWait')) +
      (isHost() ? `<div class="center">${btnArm('skipConfirm', t('skipWait'), 'btn-ghost small')}</div>` : ''), { title: t('confirmTitle') });
  }
  const claims = claimsOnMe();
  if (!claims.length) {
    return shell(`
      <div class="card center">
        <div class="big-emoji">🫥</div>
        <p class="lead">${t('noClaims')}</p>
        <p class="muted">${t('noClaimsSub')}</p>
        <button class="btn btn-blue big" data-act="submitConfirm">${t('okBtn')}</button>
      </div>`, { title: t('confirmTitle') });
  }
  return shell(`
    <p class="hint">${t('confirmHint')}</p>
    ${claims.map(id => {
      const tk = TASK_MAP[P()[id].taskId];
      const a = ui.answers[id];
      return `<div class="card claim">
        <div class="gb-head">${ava(P()[id])}<b>${esc(t('claims', P()[id].name))}</b></div>
        ${tk ? taskCard(tk) : ''}
        <div class="row">
          <button class="btn ${a === true ? 'btn-green' : 'btn-ghost'}" data-act="ans" data-c="${id}" data-v="1">${t('yes')}</button>
          <button class="btn ${a === false ? 'btn-red' : 'btn-ghost'}" data-act="ans" data-c="${id}" data-v="0">${t('no')}</button>
        </div>
      </div>`;
    }).join('')}
    <div class="sticky-bottom"><button class="btn btn-pink big" data-act="submitConfirm">${t('submitTestimony')}</button></div>
  `, { title: t('confirmTitle2') });
}

// ---------- 计分 ----------
function computeScores() {
  const list = ids();
  const Pl = P();
  const G = room.guesses || {};
  const C = room.confirms || {};
  const res = {};
  for (const id of list) {
    const p = Pl[id];
    const tk = TASK_MAP[p.taskId];
    let status = 'none';
    if (p.done) status = C[id] === true ? 'ok' : C[id] === false ? 'denied' : 'unconfirmed';
    res[id] = { id, t: tk, status, task: status === 'ok' && tk ? PTS[tk.stars] : 0, stealth: 0, guess: 0, rightBy: [], wrongBy: [] };
  }
  for (const g of list) for (const x of list) {
    if (g === x) continue;
    const guess = G[g] && G[g][x];
    if (!guess) continue;
    if (guess === Pl[x].taskId) { res[g].guess++; res[x].rightBy.push(g); }
    else { res[x].wrongBy.push(g); if (res[x].status === 'ok') res[x].stealth++; }
  }
  for (const r of Object.values(res)) r.total = r.task + r.stealth + r.guess;
  const rank = Object.values(res).sort((a, b) =>
    b.total - a.total || (b.t?.stars || 0) - (a.t?.stars || 0) || (Pl[a.id].doneAt || 9e15) - (Pl[b.id].doneAt || 9e15));
  return { res, rank };
}

function statusBadge(r) {
  const who = P()[r.id].targetId;
  const wn = esc(P()[who]?.name || t('leftPlayer'));
  switch (r.status) {
    case 'ok': return `<span class="badge ok">${t('badgeOk', ava(P()[who]) + wn)}</span>`;
    case 'denied': return `<span class="badge bad">${t('badgeDenied', wn)}</span>`;
    case 'unconfirmed': return `<span class="badge meh">${t('badgeUnconf')}</span>`;
    default: return `<span class="badge meh">${t('badgeNone')}</span>`;
  }
}

function revealView() {
  const { res } = computeScores();
  const order = ids();
  const i = room.revealIndex || 0;
  const shown = order.slice(0, i).reverse();
  return shell(`
    <p class="hint">${t('revealHint')}</p>
    <div class="progress"><div style="width:${(i / order.length) * 100}%"></div></div>
    ${i < order.length ? `<div class="deck">${t('cardsLeft', order.length - i)}</div>` : ''}
    ${shown.map((id, k) => {
      const r = res[id];
      return `<div class="card reveal ${k === 0 ? 'flip-in' : ''}">
        <div class="gb-head">${ava(P()[id])}<b>${esc(t('secretIs', P()[id].name))}</b></div>
        ${r.t ? taskCard(r.t) : ''}
        ${statusBadge(r)}
        <p class="small">${r.rightBy.length ? t('caughtBy') + r.rightBy.map(g => ava(P()[g])).join('') : t('nobodyGuessed')}${r.wrongBy.length ? t('fooled', r.wrongBy.length) : ''}</p>
        <div class="pts">${t('pts', r.task, r.stealth, r.guess)} <b>${r.total}</b></div>
      </div>`;
    }).join('')}
    <div class="sticky-bottom">${isHost()
      ? `<button class="btn btn-pink big" data-act="revealNext">${i < order.length ? t('nextCard') : t('toBoard')}</button>`
      : `<p class="muted center">${t('hostFlipping')}</p>`}</div>
  `, { title: t('revealTitle') });
}

function boardView() {
  const { rank } = computeScores();
  const medals = ['🥇', '🥈', '🥉'];
  const top = rank.slice(0, 3);
  const podiumOrder = [top[1], top[0], top[2]].filter(Boolean);
  return shell(`
    <div class="podium">${podiumOrder.map(r => {
      const place = rank.indexOf(r);
      return `<div class="pod p${place}"><span class="ava-lg">${esc(P()[r.id].emoji)}</span><b>${pname(r.id)}</b><span class="pod-bar">${medals[place]}<br>${t('ptsUnit', r.total)}</span></div>`;
    }).join('')}</div>
    <div class="card">
      ${rank.map((r, k) => `<div class="rank-row">
        <span class="rk">${k + 1}</span>${ava(P()[r.id])}<span class="rn">${pname(r.id)}</span>
        <span class="rd">${t('rankDetail', r.task, r.stealth, r.guess)}</span><b class="rt">${r.total}</b>
      </div>`).join('')}
    </div>
    <div class="stack">
      ${isHost() ? btnArm('again', t('again'), 'btn-green big') : `<p class="muted center">${t('waitAgain')}</p>`}
      <button class="btn btn-ghost" data-act="home">${t('backHome')}</button>
    </div>
  `, { title: t('boardTitle') });
}

// ---------- 发牌 ----------
// 每人 4 张：至少 1 张 ★、1 张 ★★★；同一局尽量不重复
function deal() {
  const list = ids();
  const Pl = P();
  const ex = mode() === 'exchange';
  const hasM = list.some(id => Pl[id].gender === 'm');
  const hasF = list.some(id => Pl[id].gender === 'f');
  const used = new Set();
  const seen = (room && room.seen) || {};
  const hands = {};
  for (const id of shuffle(list)) {
    const p = Pl[id];
    const pool = shuffle(TASKS.filter(tk => (ex
      ? tk.mode === 'exchange' && tk.lang === p.native
      : tk.mode === 'normal' && (!tk.opposite || (p.gender === 'm' && hasF) || (p.gender === 'f' && hasM)))))
      // 同一房间里，没出现过/最久没出现的卡优先（先洗牌再稳定排序，同组内仍随机）
      .sort((a, b) => (seen[a.id] ?? -1) - (seen[b.id] ?? -1));
    const hand = [];
    const take = (f, allowUsed = false) => {
      const tk = pool.find(x => !hand.includes(x.id) && (allowUsed || !used.has(x.id)) && f(x));
      if (tk) { used.add(tk.id); hand.push(tk.id); }
      return tk;
    };
    take(x => x.stars === 1) || take(x => x.stars === 1, true);
    take(x => x.stars === 3) || take(x => x.stars === 3, true);
    while (hand.length < HAND_SIZE && take(() => true));
    while (hand.length < HAND_SIZE && take(() => true, true));
    hands[id] = shuffle(hand);
  }
  return hands;
}

// ---------- 房主推进 ----------
async function advance(status, extra = {}) {
  const key = `${status}:${room.round || 0}`;
  if (advancing === key) return;
  advancing = key;
  try { await store.update(path(), { status, ...extra }); } catch (e) { advancing = ''; toast(t('netErr')); }
}

function hostTick() {
  if (!room || !isHost()) return;
  const list = ids();
  const now = store.now();
  if (room.status === 'drawing' && list.length && list.every(id => P()[id].taskId)) {
    const dur = roomDur();
    advance('playing', { endsAt: dur ? now + dur * 60000 : null });
  } else if (room.status === 'playing' && room.endsAt && now >= room.endsAt) {
    advance('guessing');
  } else if (room.status === 'playing' && list.length && list.every(id => (room.readyEnd || {})[id])) {
    advance('guessing');
  } else if (room.status === 'guessing' && list.every(id => (room.guessDone || {})[id])) {
    advance('confirming');
  } else if (room.status === 'confirming' && list.every(id => (room.confirmDone || {})[id])) {
    advance('reveal', { revealIndex: 0 });
  }
}

function tickCountdowns() {
  const now = store.now();
  document.querySelectorAll('[data-countdown]').forEach(el => {
    const end = +el.dataset.countdown;
    el.textContent = end ? fmt(end - now) : '--:--';
    el.classList.toggle('urgent', end && end - now < 60000);
  });
}
setInterval(() => { tickCountdowns(); hostTick(); }, 500);

// ---------- 交互 ----------
function armed(key) {
  if (ui.armed === key) { ui.armed = null; return true; }
  ui.armed = key;
  render();
  clearTimeout(ui.armT);
  ui.armT = setTimeout(() => { if (ui.armed === key) { ui.armed = null; render(); } }, 3000);
  return false;
}

async function busy(fn) {
  if (ui.busy) return;
  ui.busy = true;
  try { await fn(); } catch (e) { console.error(e); toast(t('err') + (e.message || e)); } finally { ui.busy = false; }
}

const resetPlayer = id => ({ [`players/${id}/hand`]: null, [`players/${id}/taskId`]: null, [`players/${id}/done`]: null, [`players/${id}/targetId`]: null, [`players/${id}/doneAt`]: null });

const actions = {
  lang: d => { L = d.v; localStorage.setItem('sm_lang', L); document.documentElement.lang = L === 'zh' ? 'zh-CN' : L; render(); },
  home: goHome,
  rejoin: () => openRoom(persist.getItem('sm_lastRoom')),
  create: () => busy(async () => {
    for (let k = 0; k < 20; k++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      const ex = await store.get(`rooms/${code}`);
      // 不限时的局可能持续好几天，所以 14 天内的房间号都不复用
      if (ex && store.now() - (ex.createdAt || 0) < 14 * 24 * 3600e3) continue;
      await store.set(`rooms/${code}`, { status: 'lobby', hostId: me.id, durationMin: 30, mode: 'normal', createdAt: store.now(), round: 1 });
      openRoom(code);
      return;
    }
    toast(t('codesFull'));
  }),
  joinCode: () => {
    const c = (ui.joinCode || '').trim();
    if (!/^\d{4}$/.test(c)) return toast(t('code4'));
    openRoom(c);
  },
  emoji: d => { ui.emoji = d.v; persist.setItem('sm_emoji', d.v); render(); },
  gender: d => { ui.gender = d.v; persist.setItem('sm_gender', d.v); render(); },
  native: d => { ui.native = d.v; persist.setItem('sm_native', d.v); render(); },
  setNative: d => { ui.native = d.v; persist.setItem('sm_native', d.v); store.update(path(`players/${me.id}`), { native: d.v }); },
  join: () => busy(async () => {
    const name = ui.name.trim();
    if (!name) return toast(t('needName'));
    if (mode() === 'exchange' && !ui.native) return toast(t('needNative'));
    persist.setItem('sm_name', name);
    const p = { name, emoji: ui.emoji, gender: ui.gender, joinedAt: store.now() };
    if (ui.native) p.native = ui.native;
    await store.set(path(`players/${me.id}`), p);
  }),
  copyLink: async () => {
    const link = location.origin + location.pathname + '?room=' + roomCode;
    try { await navigator.clipboard.writeText(link); toast(t('copied')); } catch { toast(link); }
  },
  mode: d => isHost() && store.update(path(), { mode: d.v }),
  dur: d => isHost() && store.update(path(), { durationMin: +d.v }),
  start: () => busy(async () => {
    if (!isHost() || startBlocker()) return;
    const hands = deal();
    const upd = { status: 'drawing', round: (room.round || 0) + 1, guesses: null, guessDone: null, confirms: null, confirmDone: null, revealIndex: null, endsAt: null, readyEnd: null };
    for (const [id, hand] of Object.entries(hands)) {
      Object.assign(upd, resetPlayer(id), { [`players/${id}/hand`]: hand });
      for (const tid of hand) upd[`seen/${tid}`] = upd.round;
    }
    await store.update(path(), upd);
  }),
  leave: () => busy(async () => {
    const rest = others();
    if (isHost() && rest.length) await store.update(path(), { hostId: rest[0] });
    await store.remove(path(`players/${me.id}`));
    if (!rest.length) await store.remove(path());
    goHome();
  }),
  showClaim: () => { ui.showClaim = true; render(); },
  claimSeat: d => store.update(path(), { [`claims/${me.id}`]: { seat: d.v, at: store.now() } }),
  cancelClaim: () => store.update(path(), { [`claims/${me.id}`]: null }),
  approveClaim: d => store.update(path(), { [`claims/${d.v}/approved`]: true, [`claims/${d.v}/by`]: me.id }),
  rejectClaim: d => store.update(path(), { [`claims/${d.v}/rejected`]: true, [`claims/${d.v}/by`]: me.id }),
  pick: d => { ui.pick = d.v; render(); },
  lock: () => { if (armed('lock') && ui.pick) store.update(path(`players/${me.id}`), { taskId: ui.pick }); },
  openDone: () => { ui.doneSheet = true; render(); },
  cancelDone: () => { ui.doneSheet = false; ui.targetPick = null; render(); },
  target: d => { ui.targetPick = d.v; render(); },
  submitDone: () => busy(async () => {
    if (!ui.targetPick) return toast(t('needWitness'));
    await store.update(path(`players/${me.id}`), { done: true, targetId: ui.targetPick, doneAt: store.now() });
    ui.doneSheet = false;
    toast(t('nice'));
  }),
  undoDone: () => { if (armed('undoDone')) store.update(path(`players/${me.id}`), { done: null, targetId: null, doneAt: null }); },
  readyEnd: () => store.update(path(), { [`readyEnd/${me.id}`]: (room.readyEnd || {})[me.id] ? null : true }),
  endEarly: () => { if (armed('endEarly') && isHost()) advance('guessing'); },
  guess: d => { ui.guesses[d.t] = d.v; render(); },
  submitGuess: () => busy(async () => {
    const need = others();
    const left = need.filter(id => !ui.guesses[id]).length;
    if (left) return toast(t('guessLeft', left));
    await store.update(path(), { [`guesses/${me.id}`]: ui.guesses, [`guessDone/${me.id}`]: true });
  }),
  skipGuess: () => { if (armed('skipGuess')) store.update(path(), Object.fromEntries(ids().map(id => [`guessDone/${id}`, true]))); },
  ans: d => { ui.answers[d.c] = d.v === '1'; render(); },
  submitConfirm: () => busy(async () => {
    const claims = claimsOnMe();
    if (claims.some(id => ui.answers[id] === undefined)) return toast(t('answerAll'));
    const upd = { [`confirmDone/${me.id}`]: true };
    for (const id of claims) upd[`confirms/${id}`] = ui.answers[id];
    await store.update(path(), upd);
  }),
  skipConfirm: () => { if (armed('skipConfirm')) store.update(path(), Object.fromEntries(ids().map(id => [`confirmDone/${id}`, true]))); },
  revealNext: () => isHost() && store.update(path(), { revealIndex: (room.revealIndex || 0) + 1 }),
  again: () => {
    if (!armed('again') || !isHost()) return;
    const upd = { status: 'lobby', guesses: null, guessDone: null, confirms: null, confirmDone: null, revealIndex: null, endsAt: null, readyEnd: null };
    for (const id of ids()) Object.assign(upd, resetPlayer(id));
    store.update(path(), upd);
  },
  takeHost: () => { if (armed('takeHost')) store.update(path(), { hostId: me.id }).then(() => toast(t('nowHost'))); },
};

// 长按偷看（只在潜伏阶段的「我的任务」上）
let holdT = null;
let peeked = false;
app.addEventListener('pointerdown', e => {
  peeked = false;
  const el = e.target.closest('[data-hold]');
  if (!el) return;
  const id = el.dataset.hold;
  holdT = setTimeout(() => { ui.peek = id; peeked = true; render(); if (navigator.vibrate) navigator.vibrate(12); }, 170);
});
const endHold = () => { clearTimeout(holdT); if (ui.peek) { ui.peek = null; render(); } };
window.addEventListener('pointerup', endHold);
window.addEventListener('pointercancel', endHold);
app.addEventListener('contextmenu', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); });

app.addEventListener('click', e => {
  if (peeked) { peeked = false; return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset, el);
});
app.addEventListener('input', e => {
  const k = e.target.dataset.bind;
  if (k) ui[k] = e.target.value;
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'joinCode') actions.joinCode();
  if (e.target.id === 'name') actions.join();
});

// 启动
if (roomCode) openRoom(roomCode, false); else render();
