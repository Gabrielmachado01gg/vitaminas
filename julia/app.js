(() => {
  'use strict';
  const P = window.PLAN;
  const STORE_KEY = 'plano.julia.v1';

  /* ---------- Estado ---------- */
  let state = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.log) return { log: s.log, won: s.won || {}, seenDone: s.seenDone || {}, rem: s.rem };
    } catch (e) { /* storage indisponível */ }
    return { log: {}, won: {}, seenDone: {} };
  }
  const REM_DEFAULT = [
    { name: '1 copo de água em jejum', time: '07:30' },
    { name: '500 ml de água', time: '10:00' },
    { name: '500 ml de água', time: '14:30' },
    { name: '500 ml de água', time: '17:30' }
  ];
  if (!Array.isArray(state.rem) || state.rem.length !== 4) state.rem = REM_DEFAULT.map((x) => ({ ...x }));
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignora */ } }

  /* ---------- Datas ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const todayKey = () => keyOf(new Date());
  const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
  const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtLong = (k) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseKey(k));
  const fmtShort = (k) => new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric' }).format(parseKey(k)).replace('.', '');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Ícones ---------- */
  const IC = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>',
    drop: '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5s6 6.4 6 10.6a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
    cup: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9h10v5a5 5 0 0 1-10 0zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 4.5c0 1 1 1 1 2M12 4.5c0 1 1 1 1 2"/></svg>',
    plate: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
    apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5c-1.5-1.3-6-1.2-6 3.8 0 3.4 2.4 7.2 4.4 7.2.9 0 1.1-.5 1.6-.5s.7.5 1.6.5c2 0 4.4-3.8 4.4-7.2 0-5-4.5-5.1-6-3.8zM12 8.5c0-2 .8-3.3 2.5-4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5.5L8.5 12l6.5 6.5"/></svg>'
  };

  /* ---------- Estrutura do dia ---------- */
  const MEAL_ICON = { cafe: IC.cup, almoco: IC.plate, lanche: IC.apple, jantar: IC.moon };
  const MEAL_NAME = { cafe: 'Café da manhã', almoco: 'Almoço', lanche: 'Lanche da tarde', jantar: 'Jantar' };
  const STEPS = [
    { id: 'jejum', type: 'jejum' },
    { id: 'cafe', type: 'meal' }, { id: 'w0', type: 'water' },
    { id: 'almoco', type: 'meal' }, { id: 'w1', type: 'water' },
    { id: 'lanche', type: 'meal' }, { id: 'w2', type: 'water' },
    { id: 'jantar', type: 'meal' }
  ];
  const DAILY = [
    { id: 'verduras', t: 'Verduras e legumes', s: 'Com um fio de azeite de oliva na salada' },
    { id: 'frutas', t: 'Frutas', s: 'Bem lavadas, inclusive as que vão com casca' },
    { id: 'sementes', t: 'Sementes', s: 'Linhaça, chia e outras' },
    { id: 'aveia', t: 'Aveia', s: 'Em flocos ou farinha' },
    { id: 'psyllium', t: 'Psyllium', s: '1 colher de chá, em jejum' }
  ];
  const TOTAL = STEPS.length + DAILY.length;

  function day(key, create) {
    let d = state.log[key];
    if (!d && create) d = state.log[key] = {};
    if (d) { d.w = d.w || [false, false, false]; d.meals = d.meals || {}; d.daily = d.daily || {}; d.slips = d.slips || {}; }
    return d;
  }
  const stepDone = (d, s) => !!d && (s.type === 'jejum' ? !!d.jejum : s.type === 'water' ? !!d.w[+s.id[1]] : !!d.meals[s.id] && !!d.meals[s.id].done);
  // "Todo dia" marca sozinho conforme o que foi anotado nas refeições. Tocar manualmente sobrepõe.
  const AUTO_RE = { aveia: /aveia/, sementes: /linha[cç]a|chia|semente/, frutas: /fruta|banana|ma[cç][aã]/, verduras: /verdura|legume|salada|salsa/ };
  function autoDaily(d) {
    const out = {};
    if (d.jejum) out.psyllium = true;
    for (const [id, m] of Object.entries(d.meals)) {
      if (!m || !m.done || m.opt === 'outro') continue;
      const list = id === 'cafe' ? P.cafe : id === 'lanche' ? P.lanche : id === 'jantar' ? P.jantar : [];
      const o = list.find((x) => x.id === m.opt);
      const txt = o ? (o.title + ' ' + o.items.join(' ')).toLowerCase() : '';
      for (const k of Object.keys(AUTO_RE)) if (AUTO_RE[k].test(txt)) out[k] = true;
      if (m.opt === 'builder' || m.opt === 'j-igual') out.verduras = true;
    }
    return out;
  }
  const dailyOn = (d, id) => (d.daily[id] !== undefined ? !!d.daily[id] : !!autoDaily(d)[id]);
  function progressOf(key) {
    const d = day(key, false);
    if (!d) return { done: 0, total: TOTAL };
    const done = STEPS.filter((s) => stepDone(d, s)).length + DAILY.filter((x) => dailyOn(d, x.id)).length;
    return { done, total: TOTAL };
  }
  const mealsLogged = (d) => !!d && Object.values(d.meals).some((m) => m && m.done);

  /* ---------- Resumo de refeição ---------- */
  function mealSummary(id, m) {
    if (!m || !m.done) return '';
    if (m.opt === 'outro') return m.text ? m.text : 'Outra coisa';
    const list = P[id === 'cafe' ? 'cafe' : id === 'lanche' ? 'lanche' : id === 'jantar' ? 'jantar' : null];
    if (id === 'almoco' || (m.sel && Object.keys(m.sel).length)) {
      const parts = [];
      const pick = (arr, v) => { const x = arr.find((i) => i.id === v); return x ? x.t : ''; };
      if (m.sel) {
        if (m.sel.carne) parts.push(pick(P.carne, m.sel.carne));
        if (m.sel.carbo) parts.push(pick(P.carbo, m.sel.carbo));
        if (m.sel.leg) parts.push(pick(P.leg, m.sel.leg));
      }
      return parts.filter(Boolean).join(' · ') || 'Almoço feito';
    }
    const o = (list || []).find((x) => x.id === m.opt);
    return o ? o.title : 'Feito';
  }

  /* ---------- Desafios ---------- */
  function chStatus(ch, key) {
    const d = day(key, false);
    if (ch.slip) {
      if (d && d.slips[ch.slip]) return 'slip';
      return mealsLogged(d) ? 'ok' : 'none';
    }
    if (!d) return 'none';
    if (ch.id === 'agua') return d.jejum && d.w.every(Boolean) ? 'ok' : (d.jejum || d.w.some(Boolean) ? 'part' : 'none');
    const p = progressOf(key);
    return p.done === p.total ? 'ok' : (p.done ? 'part' : 'none');
  }
  // Dias seguidos "ok" até hoje. Hoje ainda sem registro não quebra a sequência.
  function streak(ch, upto) {
    const today = todayKey();
    let k = upto || today, n = 0;
    for (let i = 0; i < 400; i++) {
      const s = chStatus(ch, k);
      if (s === 'ok') n++;
      else if (s === 'none' || s === 'part') { if (k !== today) break; }
      else break;
      k = addDays(k, -1);
    }
    return n;
  }
  function bestStreak(ch) {
    const keys = Object.keys(state.log).sort();
    if (!keys.length) return 0;
    let best = 0, run = 0, k = keys[0];
    const end = todayKey();
    while (k <= end) {
      if (chStatus(ch, k) === 'ok') { run++; best = Math.max(best, run); } else run = 0;
      k = addDays(k, 1);
    }
    return best;
  }

  /* ---------- Mensagens ---------- */
  const pickMsg = (arr, seed) => arr[Math.abs(seed) % arr.length];
  const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

  const loveRoot = document.getElementById('love-root');
  const loveQueue = [];
  function celebrate(title, msg) {
    toastEl.hidden = true;
    loveQueue.push({ title, msg });
    if (loveRoot.hidden) showLove();
  }
  function showLove() {
    const n = loveQueue.shift();
    if (!n) return;
    document.getElementById('love-title').textContent = n.title;
    document.getElementById('love-msg').textContent = n.msg;
    loveRoot.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => loveRoot.classList.add('open')));
    setTimeout(() => document.getElementById('love-ok').focus({ preventScroll: true }), 60);
  }
  document.getElementById('love-ok').addEventListener('click', () => {
    loveRoot.classList.remove('open');
    setTimeout(() => { loveRoot.hidden = true; showLove(); }, 260);
  });

  // Confere marcos de desafios e dia completo depois de cada mudança.
  function checkWins(key) {
    if (key !== todayKey()) return;
    for (const ch of P.desafios) {
      if (ch.id === 'dia') continue;
      const n = streak(ch, key);
      const mark = P.marcos.filter((m) => n >= m).pop();
      if (mark && state.won[`${ch.id}:${mark}`] === undefined) {
        // marca todos os marcos atingidos para não repetir
        P.marcos.filter((m) => n >= m).forEach((m) => { state.won[`${ch.id}:${m}`] = key; });
        save();
        celebrate(`Desafio vencido: ${ch.titulo}`, `${n} ${n === 1 ? 'dia' : 'dias'} seguidos! ${pickMsg(P.amor, hash(ch.id + mark))}`);
      }
    }
    const p = progressOf(key);
    if (p.done === p.total && !state.seenDone[key]) {
      state.seenDone[key] = 1; save();
      celebrate('Dia completo!', pickMsg(P.amor, hash(key)));
    }
  }

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById('toast');
  let toastT = null;
  function toast(msg) {
    toastEl.hidden = true; void toastEl.offsetWidth;
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 4200);
  }

  /* ---------- Navegação ---------- */
  const view = document.getElementById('view');
  let tab = 'hoje';
  let cur = todayKey(); // dia que a aba Hoje está mostrando

  function go(next, animate = true) {
    tab = next;
    toastEl.hidden = true;
    document.querySelectorAll('.tab').forEach((b) => (b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    render();
    window.scrollTo(0, 0);
    if (animate) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); }
  }
  function render() { (tab === 'hoje' ? renderToday : tab === 'semana' ? renderWeek : renderPlan)(); }

  /* ---------- Hoje ---------- */
  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  }
  const progressMsg = (done) => (done === 0 ? 'Vamos começar?' : done < 5 ? 'Bom começo' : done < TOTAL - 2 ? 'Mais da metade' : 'Quase lá');

  function renderToday() {
    const d = day(cur, false) || { w: [false, false, false], meals: {}, daily: {}, slips: {} };
    const isToday = cur === todayKey();
    const p = progressOf(cur);
    const full = p.done === p.total;

    const stepRows = STEPS.map((s) => {
      if (s.type === 'jejum') {
        const on = !!d.jejum;
        return `<li><button class="row${on ? ' done' : ''}" data-act="jejum" aria-pressed="${on}">
          <span class="glyph">${IC.sun}</span>
          <span class="info"><span class="title">Ao acordar</span><span class="sub">${on ? 'Feito' : '1 copo de água + 1 c. chá de psyllium'}</span></span>
          <span class="check">${IC.check}</span></button></li>`;
      }
      if (s.type === 'water') {
        const i = +s.id[1], on = !!d.w[i];
        return `<li><button class="row water${on ? ' done' : ''}" data-act="water" data-i="${i}" aria-pressed="${on}">
          ${IC.drop}<span class="info"><span class="title">500 ml de água</span><span class="sub">${on ? 'Bebido' : 'Hidratação'}</span></span>
          <span class="check">${IC.check}</span></button></li>`;
      }
      const m = d.meals[s.id], on = !!(m && m.done);
      const sub = on ? `${m.time ? m.time + ' · ' : ''}${esc(mealSummary(s.id, m))}` : 'Toque para escolher';
      return `<li><button class="row${on ? ' done' : ''}" data-act="meal" data-id="${s.id}">
        <span class="glyph">${MEAL_ICON[s.id]}</span>
        <span class="info"><span class="title">${MEAL_NAME[s.id]}</span><span class="sub">${sub}</span></span>
        ${on ? `<span class="check">${IC.check}</span>` : IC.chev}</button></li>`;
    }).join('');

    const dailyRows = DAILY.map((x) => {
      const on = dailyOn(d, x.id);
      return `<li><button class="row${on ? ' done' : ''}" data-act="daily" data-id="${x.id}" aria-pressed="${on}">
        <span class="info"><span class="title">${x.t}</span><span class="sub">${on ? 'Feito' : x.s}</span></span>
        <span class="check">${IC.check}</span></button></li>`;
    }).join('');
    const mov = !!d.daily.mov;
    const movRow = `<li><button class="row${mov ? ' done' : ''}" data-act="daily" data-id="mov" aria-pressed="${mov}">
        <span class="info"><span class="title">Atividade física</span><span class="sub">${mov ? 'Feito' : 'Ajuda no sono, na glicose e na pressão (bônus)'}</span></span>
        <span class="check">${IC.check}</span></button></li>`;

    const slips = P.desafios.filter((c) => c.slip).map((c) => {
      const on = !!d.slips[c.slip];
      return `<button class="slip" data-act="slip" data-id="${c.slip}" aria-pressed="${on}"><i></i>${esc(c.botao)}</button>`;
    }).join('');

    view.innerHTML = `
      <header class="top">
        <p class="eyebrow">${cap(fmtLong(cur))}</p>
        <h1>${isToday ? `${greeting()}, Júlia` : 'Dia anterior'}</h1>
        ${isToday ? '' : `<button class="back" data-act="today">${IC.back}Voltar para hoje</button>`}
      </header>

      <section class="progress${full ? ' is-done' : ''}" aria-live="polite">
        <div class="progress-row"><span class="count">${p.done}<small>de ${p.total}</small></span><span class="msg">${progressMsg(p.done)}</span></div>
        <div class="bar"><i style="--p:${p.done / p.total}"></i></div>
        <div class="done-line">${IC.heart}<div><b>Dia completo!</b><span>${esc(pickMsg(P.amor, hash(cur)))}</span></div></div>
      </section>

      <section class="group"><h2>Seu dia</h2><ul class="list">${stepRows}</ul></section>
      <section class="group"><h2>Todo dia</h2><ul class="list">${dailyRows}${movRow}</ul></section>
      <section class="group">
        <h2>Se escorregar, é só anotar</h2>
        <p class="hint">Sem culpa. Anotar ajuda você a acertar nos próximos dias.</p>
        <div class="slips">${slips}</div>
      </section>`;
  }

  function after(key) { save(); checkWins(key); }

  function refreshToday() { const y = window.scrollY; renderToday(); window.scrollTo(0, y); }

  /* ---------- Painel da refeição ---------- */
  const sheetRoot = document.getElementById('sheet-root');
  const sheetBody = document.getElementById('sheet-body');
  let sheetCtx = null;

  function openSheet(ctx) {
    sheetCtx = ctx;
    document.getElementById('sheet-title').textContent = ctx.title;
    document.getElementById('sheet-sub').textContent = ctx.sub || '';
    sheetBody.innerHTML = ctx.html;
    sheetBody.scrollTop = 0;
    sheetRoot.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => sheetRoot.classList.add('open')));
  }
  function closeSheet() {
    if (sheetRoot.hidden) return;
    sheetRoot.classList.remove('open');
    setTimeout(() => { sheetRoot.hidden = true; }, 320);
    sheetCtx = null;
  }

  const choice = (group, id, title, sub, checked, pref) =>
    `<button class="choice" role="radio" aria-checked="${checked}" data-g="${group}" data-v="${id}"><span class="radio"></span><span><b>${esc(title)}${pref ? '<em class="pref-badge">preferir</em>' : ''}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;

  function openMeal(id) {
    const d = day(cur, true);
    const m = d.meals[id] || {};
    const isBuilder = id === 'almoco';
    const opts = id === 'cafe' ? P.cafe : id === 'lanche' ? P.lanche : id === 'jantar' ? P.jantar : [];
    const state0 = { id, opt: m.opt || null, sel: Object.assign({}, m.sel || {}), text: m.text || '' };
    sheetCtx = null;
    const html = buildMealHTML(id, opts, state0, isBuilder);
    openSheet({ kind: 'meal', id, title: MEAL_NAME[id], sub: cap(fmtLong(cur)), html, st: state0, opts, isBuilder });
  }

  function buildMealHTML(id, opts, st, isBuilder) {
    let h = '';
    const builder = () => `
      <h3>Escolha uma porção de carne</h3>${P.carne.map((x) => choice('carne', x.id, x.t, '', st.sel.carne === x.id)).join('')}
      <h3>Escolha uma porção de carboidrato — não misture</h3>
      <p class="info-line">Prefira os que têm a etiqueta <b>preferir</b>.</p>${P.carbo.map((x) => choice('carbo', x.id, x.t, '', st.sel.carbo === x.id, x.pref)).join('')}
      ${id === 'almoco' ? `<h3>Leguminosa (1 concha pequena)</h3>${P.leg.map((x) => choice('leg', x.id, x.t, '', st.sel.leg === x.id)).join('')}` : ''}
      <h3>À vontade</h3>
      <p class="info-line"><b>Verduras e legumes:</b> ${esc(P.verduras)}. Adicione azeite de oliva na salada.</p>
      <div class="hi">Fontes de ferro: ${esc(P.ferro)}. Não misture com fontes de cálcio (leite, queijo, iogurte).</div>`;
    if (isBuilder) {
      h += builder();
    } else {
      h += opts.map((o) => {
        const checked = st.opt === o.id;
        return choice('opt', o.id, o.title, o.items.join(' · '), checked);
      }).join('');
      if (id === 'jantar') h += `<div id="jantar-builder" ${st.opt === 'j-igual' ? '' : 'hidden'}>${builder()}</div>`;
    }
    h += `<h3>Comi outra coisa</h3>${choice('opt', 'outro', 'Outra coisa', 'Escreva o que você comeu', st.opt === 'outro')}
      <div id="outro-box" ${st.opt === 'outro' ? '' : 'hidden'}><textarea id="outro-text" maxlength="220" placeholder="Ex.: não comi o pão, mas comi uma fatia de bolo de aveia">${esc(st.text)}</textarea></div>
      <div class="sheet-actions"><button class="btn block" data-act="meal-save">Comi isso</button>${(day(cur, false) || { meals: {} }).meals[id] && day(cur, false).meals[id].done ? '<button class="btn block ghost" data-act="meal-clear">Desmarcar</button>' : ''}</div>`;
    return h;
  }

  sheetRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) return closeSheet();
    if (!sheetCtx) return;
    const ch = e.target.closest('.choice');
    if (ch && sheetCtx.kind === 'meal') {
      const g = ch.dataset.g, v = ch.dataset.v, st = sheetCtx.st;
      if (g === 'opt') {
        st.opt = v;
        sheetBody.querySelectorAll('.choice[data-g="opt"]').forEach((b) => b.setAttribute('aria-checked', String(b === ch)));
        const jb = document.getElementById('jantar-builder'); if (jb) jb.hidden = v !== 'j-igual';
        document.getElementById('outro-box').hidden = v !== 'outro';
        if (v === 'outro') setTimeout(() => document.getElementById('outro-text').focus({ preventScroll: true }), 50);
      } else {
        st.sel[g] = st.sel[g] === v ? undefined : v;
        sheetBody.querySelectorAll(`.choice[data-g="${g}"]`).forEach((b) => b.setAttribute('aria-checked', String(st.sel[g] === b.dataset.v)));
      }
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    if (act.dataset.act === 'meal-save') return saveMeal();
    if (act.dataset.act === 'meal-clear') {
      const d = day(cur, true); delete d.meals[sheetCtx.id];
      after(cur); closeSheet(); refreshToday();
    }
  });
  sheetBody.addEventListener('input', (e) => { if (e.target.id === 'outro-text' && sheetCtx) sheetCtx.st.text = e.target.value; });

  function saveMeal() {
    const c = sheetCtx, st = c.st;
    const hasSel = st.sel && (st.sel.carne || st.sel.carbo || st.sel.leg);
    if (c.isBuilder) {
      if (!hasSel) return toast('Escolha pelo menos um item, ou toque em “Outra coisa”.');
    } else if (!st.opt) return toast('Escolha uma opção, ou toque em “Outra coisa”.');
    if (st.opt === 'outro' && !st.text.trim()) return toast('Escreva o que você comeu.');
    const d = day(cur, true);
    const prev = d.meals[c.id];
    const entry = { done: true, time: prev && prev.done ? prev.time : (cur === todayKey() ? nowHM() : ''), opt: c.isBuilder ? 'builder' : st.opt };
    if (st.opt === 'outro') entry.text = st.text.trim();
    else if (c.isBuilder || st.opt === 'j-igual') entry.sel = Object.fromEntries(Object.entries(st.sel).filter(([, v]) => v));
    d.meals[c.id] = entry;
    after(cur); closeSheet(); refreshToday();
  }

  /* ---------- Cliques na aba Hoje ---------- */
  view.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'rem-on') return remEnable();
    if (act === 'rem-off') return remDisable();
    if (act === 'rem-test') return remTest();
    if (act === 'today') { cur = todayKey(); return renderToday(); }
    if (tab === 'hoje') {
      const d = day(cur, true);
      if (act === 'jejum') { d.jejum = !d.jejum; after(cur); return refreshToday(); }
      if (act === 'water') { const i = +a.dataset.i; d.w[i] = !d.w[i]; after(cur); return refreshToday(); }
      if (act === 'daily') { d.daily[a.dataset.id] = !dailyOn(d, a.dataset.id); after(cur); return refreshToday(); }
      if (act === 'meal') return openMeal(a.dataset.id);
      if (act === 'slip') {
        const k = a.dataset.id;
        d.slips[k] = !d.slips[k];
        after(cur); refreshToday();
        if (d.slips[k]) toast(pickMsg(P.escorregou, hash(cur + k)));
        return;
      }
    }
    if (tab === 'semana' && act === 'editday') { cur = a.dataset.day; return go('hoje'); }
    if (tab === 'semana' && act === 'pickday') { weekSel = a.dataset.day; return renderWeek(); }
  });

  view.addEventListener('change', (e) => {
    const t = e.target.closest('[data-rem]');
    if (!t || !/^\d\d:\d\d$/.test(t.value)) return;
    state.rem[+t.dataset.rem].time = t.value; save(); remSyncSoon();
  });

  /* ---------- Desafios / Semana ---------- */
  let weekSel = todayKey();
  const DOW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
  function weekDays() {
    const t = parseKey(todayKey());
    const off = (t.getDay() + 6) % 7; // segunda = 0
    const start = addDays(todayKey(), -off);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  function renderWeek() {
    const days = weekDays();
    const t = todayKey();
    const ring = (k) => {
      const p = progressOf(k); const off = 100.5 * (1 - p.done / p.total);
      return `<div class="ring"><svg viewBox="0 0 38 38"><circle class="bg" cx="19" cy="19" r="16" /><circle class="fg" cx="19" cy="19" r="16" style="--off:${off}" /></svg></div>`;
    };
    const week = days.map((k, i) => `<div class="wd${k === t ? ' today' : ''}${k === weekSel ? ' sel' : ''}"><button data-act="pickday" data-day="${k}" aria-label="${esc(fmtLong(k))}">${ring(k)}${DOW[i]}</button></div>`).join('');

    const chs = P.desafios.map((ch) => {
      const n = streak(ch);
      const dots = days.map((k, i) => {
        const s = k > t ? 'none' : chStatus(ch, k);
        return `<div class="dot ${s === 'ok' ? 'ok' : s === 'slip' ? 'slip' : ''}${k === t ? ' today' : ''}"><i></i>${DOW[i][0].toUpperCase()}</div>`;
      }).join('');
      const best = bestStreak(ch);
      const next = P.marcos.find((m) => m > n);
      return `<li class="ch">
        <div class="ch-head"><div class="info"><b>${esc(ch.titulo)}</b><span>${esc(ch.dica)}</span></div>
        <div class="streak"><b>${n}</b><span>${n === 1 ? 'dia' : 'dias'}</span></div></div>
        <div class="dots">${dots}</div>
        <p class="best">${best > 0 ? `Seu recorde: ${best} ${best === 1 ? 'dia' : 'dias'}. ` : ''}${next ? `Próxima conquista: ${next} dias seguidos.` : 'Você passou de todas as conquistas!'}</p></li>`;
    }).join('');

    const sel = weekSel;
    const dd = day(sel, false);
    const lines = ['cafe', 'almoco', 'lanche', 'jantar'].map((id) => {
      const m = dd && dd.meals[id];
      return m && m.done ? `<b>${MEAL_NAME[id]}</b><p>${m.time ? esc(m.time) + ' · ' : ''}${esc(mealSummary(id, m))}</p>` : '';
    }).join('');
    const waterN = dd ? (dd.jejum ? 1 : 0) + dd.w.filter(Boolean).length : 0;
    const slipNames = dd ? P.desafios.filter((c) => c.slip && dd.slips[c.slip]).map((c) => c.botao) : [];
    const diary = `<ul class="list diary"><li><b>${cap(fmtLong(sel))}</b>
      ${lines || '<p class="empty">Nada anotado neste dia.</p>'}
      ${waterN ? `<p>Água: ${waterN} de 4 marcas</p>` : ''}
      ${slipNames.length ? `<p>Deslizes: ${esc(slipNames.join(', '))}</p>` : ''}
      <button class="edit" data-act="editday" data-day="${sel}">${sel === t ? 'Abrir hoje' : 'Editar este dia'}</button></li></ul>`;

    view.innerHTML = `
      <header class="top"><p class="eyebrow">Esta semana</p><h1>Seus desafios</h1></header>
      <div class="week" role="group" aria-label="Dias da semana">${week}</div>
      <section class="group"><h2>Diário</h2>${diary}</section>
      <section class="group"><h2>Desafios</h2>
        <p class="hint">Não são cobranças: mostram quantos dias seguidos você vem acertando. Cada conquista ganha uma mensagem.</p>
        <ul class="list">${chs}</ul></section>`;
  }


  /* ---------- Lembretes de água (notificações push) ---------- */
  const WORKER_URL = 'https://vitaminas-avisos.gabrielolwmachado.workers.dev';
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let remMsg = '', remBusy = false;
  const urlB64 = (b64) => {
    const p = (b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    return Uint8Array.from(atob(p), (c) => c.charCodeAt(0));
  };
  async function api(path, body) {
    const r = await fetch(WORKER_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  }
  let vapidKey = null;
  async function getKey() {
    if (vapidKey) return vapidKey;
    const r = await fetch(WORKER_URL + '/key');
    if (!r.ok) throw new Error('key ' + r.status);
    vapidKey = (await r.json()).key;
    return vapidKey;
  }
  const sameKey = (sub, key) => {
    const k = sub.options && sub.options.applicationServerKey;
    if (!k) return true;
    const a = new Uint8Array(k), b = urlB64(key);
    return a.length === b.length && a.every((v, i) => v === b[i]);
  };
  async function ensureSub(create) {
    const reg = await navigator.serviceWorker.ready;
    const key = await getKey();
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub, key)) { await sub.unsubscribe(); sub = null; }
    if (!sub && create) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(key) });
    return sub;
  }
  async function getSub() {
    if (!pushSupported) return null;
    const reg = await navigator.serviceWorker.ready;
    return reg.pushManager.getSubscription();
  }
  const tzName = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'; } catch (e) { return 'America/Sao_Paulo'; } };
  const remItems = () => state.rem.filter((r) => /^\d\d:\d\d$/.test(r.time)).map((r) => ({ name: r.name, time: r.time }));
  async function remSync() {
    try {
      if (!(await getSub()) || Notification.permission !== 'granted') return;
      const sub = await ensureSub(true);
      await api('/subscribe', { subscription: sub.toJSON(), items: remItems(), tz: tzName() });
    } catch (e) { /* tenta de novo na próxima mudança */ }
  }
  let remTimer = null;
  function remSyncSoon() { clearTimeout(remTimer); remTimer = setTimeout(remSync, 800); }

  async function remUI() {
    const on = document.getElementById('rem-on'), off = document.getElementById('rem-off'), test = document.getElementById('rem-test'), msg = document.getElementById('rem-msg');
    if (!on) return;
    let active = false;
    if (!pushSupported) {
      on.hidden = true;
      msg.textContent = isIOS && !isStandalone ? 'Para receber lembretes, abra o app pelo ícone na Tela de Início (Compartilhar > Adicionar à Tela de Início).' : 'Este aparelho não aceita lembretes.';
    } else {
      try { active = !!(await getSub()) && Notification.permission === 'granted'; } catch (e) { /* ignora */ }
      on.hidden = active; off.hidden = !active; test.hidden = !active;
      on.disabled = remBusy;
      msg.textContent = remMsg || (active ? 'Lembretes ligados.' : '');
    }
  }
  async function remEnable() {
    if (remBusy) return;
    remBusy = true; remMsg = ''; remUI();
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { remMsg = 'Sem permissão não dá para avisar. Libere em Ajustes do iPhone > Notificações > Meu plano.'; return; }
      const sub = await ensureSub(true);
      await api('/subscribe', { subscription: sub.toJSON(), items: remItems(), tz: tzName() });
      const t = await api('/test', { endpoint: sub.endpoint }).catch(() => null);
      remMsg = t && t.ok ? 'Pronto! Enviei um aviso de teste agora.' : 'Lembretes ligados, mas o aviso de teste falhou.';
    } catch (e) {
      remMsg = 'Não consegui ligar os lembretes. Confira a internet e tente de novo.';
    } finally { remBusy = false; remUI(); }
  }
  async function remDisable() {
    if (remBusy) return;
    remBusy = true; remMsg = ''; remUI();
    try {
      const sub = await getSub();
      if (sub) { await api('/unsubscribe', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
      remMsg = 'Lembretes desligados.';
    } catch (e) { remMsg = 'Não consegui desligar agora. Tente de novo.'; }
    finally { remBusy = false; remUI(); }
  }
  async function remTest() {
    try {
      remMsg = 'Enviando aviso de teste...'; remUI();
      const sub = await ensureSub(true);
      await api('/subscribe', { subscription: sub.toJSON(), items: remItems(), tz: tzName() });
      const r = await api('/test', { endpoint: sub.endpoint });
      remMsg = r.ok ? 'Aviso de teste enviado.' : `O teste falhou (${r.status}).`;
    } catch (e) { remMsg = 'Não consegui falar com o servidor agora.'; }
    remUI();
  }

  /* ---------- Plano ---------- */
  function renderPlan() {
    const opts = (arr) => arr.map((o) => `<div class="opt"><b>${esc(o.title)}</b><ul class="bul">${o.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');
    const tags = (arr, pref) => `<div class="tags">${arr.map((x) => `<span class="tag${pref && x.pref ? ' pref' : ''}">${esc(x.t)}</span>`).join('')}</div>`;
    view.innerHTML = `
      <header class="top"><p class="eyebrow">Da nutricionista Suzyane</p><h1>Seu plano</h1></header>

      <section class="rem-card">
        <h2>Lembretes de água</h2>
        <p class="muted">Um aviso no celular na hora de beber. Mude os horários como preferir.</p>
        ${state.rem.map((r, i) => `<label class="rem-row"><span>${esc(r.name)}</span><input type="time" data-rem="${i}" value="${r.time}"></label>`).join('')}
        <div class="sheet-actions">
          <button class="btn block" id="rem-on" type="button" data-act="rem-on">Ativar lembretes</button>
          <button class="btn block ghost" id="rem-test" type="button" data-act="rem-test" hidden>Enviar aviso de teste</button>
          <button class="link" id="rem-off" type="button" data-act="rem-off" hidden>Desligar lembretes</button>
        </div>
        <p class="note" id="rem-msg"></p>
      </section>
      <details class="acc" open><summary>Ao acordar</summary><div class="body"><p>${esc(P.chaJejum)}</p></div></details>
      <details class="acc"><summary>Café da manhã</summary><div class="body"><p class="muted">Escolha uma opção.</p>${opts(P.cafe)}</div></details>
      <details class="acc"><summary>Almoço</summary><div class="body">
        <h3>Escolha uma porção de carne</h3>${tags(P.carne)}
        <h3>Escolha uma porção de carboidrato (não misturar)</h3>${tags(P.carbo, true)}
        <p class="pref" style="margin-top:8px">Prefira os que estão em verde.</p>
        <h3>Uma opção de leguminosas (1 concha pequena)</h3>${tags(P.leg)}
        <h3>Verduras e legumes (à vontade)</h3><p>${esc(P.verduras)}.</p>
        <div class="hi">Adicionar azeite de oliva na salada.<br>Fontes de ferro: ${esc(P.ferro)}.</div></div></details>
      <details class="acc"><summary>Lanche da tarde</summary><div class="body">${opts(P.lanche)}</div></details>
      <details class="acc"><summary>Jantar</summary><div class="body">${opts(P.jantar)}<p class="muted" style="margin-top:10px">No jantar, não entram as leguminosas (feijão, lentilha, ervilha, grão de bico).</p></div></details>
      <details class="acc"><summary>Hidratação</summary><div class="body"><ul class="bul"><li>1 copo de água em jejum (ou o quanto conseguir)</li><li>500 ml depois do café da manhã</li><li>500 ml depois do almoço</li><li>500 ml depois do lanche da tarde</li></ul></div></details>
      <details class="acc"><summary>Porções de fruta</summary><div class="body"><div class="tags">${P.frutas.map(([t, p]) => `<span class="tag${p ? ' pref' : ''}">${esc(t)}</span>`).join('')}</div><p class="pref" style="margin-top:8px">Prefira as que estão em verde.</p></div></details>
      <details class="acc"><summary>Observações importantes</summary><div class="body">
        ${P.destaques.map((x) => `<div class="hi">${esc(x)}</div>`).join('')}
        <ul class="bul" style="margin-top:8px">${P.observacoes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></details>
      <details class="acc"><summary>Receitas</summary><div class="body">${P.receitas.map((r) => `<div class="opt rec"><b>${esc(r.t)}</b><p><b style="display:inline">Ingredientes:</b> ${esc(r.ing)}</p><p><b style="display:inline">Preparo:</b> ${esc(r.prep)}</p></div>`).join('')}</div></details>
      <details class="acc"><summary>Sugestões de produtos</summary><div class="body">${P.produtos.map(([g, l]) => `<h3>${esc(g)}</h3><ul class="bul">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div></details>
      <p class="credit">Plano da nutricionista Suzyane Rela Moraes (CRN2 14455D). Em caso de dúvida, fale com ela.</p>`;
    remUI();
  }

  /* ---------- Eventos gerais ---------- */
  document.querySelector('.tabbar').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    if (b.dataset.tab === 'hoje') cur = cur; // mantém o dia em edição
    if (b.dataset.tab !== tab) go(b.dataset.tab);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  // Virada do dia
  let lastDay = todayKey();
  function tick() {
    const t = todayKey();
    if (t !== lastDay) {
      if (cur === lastDay) cur = t;
      lastDay = t; weekSel = t;
      if (sheetRoot.hidden && loveRoot.hidden) render();
    }
  }
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  go('hoje', false);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
