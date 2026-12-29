/* =============================================================
   엘리베이터 동작 (층 정보는 floors.js 에 있어요)
   ============================================================= */
(function () {
  'use strict';

  const T = window.TOWER;
  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;

  if (!T || !Array.isArray(T.floors) || !T.floors.length) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="noscript">floors.js 파일을 확인해 주세요. (쉼표나 따옴표가 빠졌을 수 있어요)</p>');
    return;
  }

  const floors = T.floors;
  const els = {
    num: $('#floorNum'),
    up: $('#arrowUp'),
    down: $('#arrowDown'),
    status: $('#status'),
    shaft: $('#shaft'),
    room: $('#room'),
    buttons: $('#buttons'),
    dialog: $('#directory'),
    dirList: $('#dirList'),
  };

  /* ---------- 도우미 ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const isUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u.trim());
  const reduced = () => root.dataset.motion === 'reduce';
  const linksOf = (f) => (Array.isArray(f.links) ? f.links.filter((l) => l && isUrl(l.url)) : []);

  // HTML 요소 만들기: h('a', { href: '...' }, '글자')
  function h(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      n.append(c.nodeType ? c : document.createTextNode(c));
    }
    return n;
  }

  function arrow() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'ico');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M7 17L17 7M9 7h8v8"/>';
    return s;
  }
  const newTab = () => h('span', { class: 'sr-only' }, ' (새 탭에서 열림)');
  const extLink = (cls, url, ...kids) => h('a', { class: cls, href: url.trim(), target: '_blank', rel: 'noopener noreferrer' }, ...kids, newTab());

  // 화면 읽기 프로그램용 층 이름: "3" → "3층", "B1" → "지하 1층", "R" → "옥상"
  function floorText(f) {
    const l = String(f.label);
    if (/^\d+$/.test(l)) return `${l}층`;
    if (/^R$/i.test(l)) return '옥상';
    if (/^B\d+$/i.test(l)) return `지하 ${l.slice(1)}층`;
    return l;
  }

  if (T.owner) $('#owner').textContent = T.owner;
  if (T.subtitle) $('#subtitle').textContent = T.subtitle;

  /* ---------- 이메일 (누르면 메일 쓰기, 옆에 복사 버튼) ---------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // 오래된 브라우저용 예비 방법
      const ta = h('textarea', { readonly: true, style: 'position:fixed;opacity:0;top:0;left:0' });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }

  function fillContact(box, email) {
    let timer = null;
    const btn = h('button', { class: 'copy-btn', type: 'button', 'aria-label': '이메일 주소 복사' }, '복사');
    btn.addEventListener('click', async () => {
      const ok = await copyText(email);
      btn.textContent = ok ? '복사됨' : '복사 안 됨';
      els.status.textContent = ok ? '이메일 주소를 복사했어요' : '복사하지 못했어요';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = '복사'; }, 1600);
    });
    box.replaceChildren(h('a', { class: 'mail', href: `mailto:${email}` }, email), btn);
    box.hidden = false;
  }

  const email = typeof T.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(T.email.trim()) ? T.email.trim() : '';
  if (email) {
    fillContact($('#contactTop'), email);
    fillContact($('#contactDir'), email);
  }

  /* ---------- 층 버튼 ---------- */
  let current = Math.max(0, floors.findIndex((f) => String(f.label) === String(T.startFloor)));
  let lit = -1;      // 주황색으로 켜진 버튼 (누른 층)
  let open = false;
  let busy = false;

  const buttons = floors.map((f, i) =>
    h('button', { class: 'floor-btn', type: 'button', 'aria-label': `${floorText(f)} ${f.title}`, onclick: () => goTo(i) }, String(f.label))
  );
  els.buttons.append(...buttons.slice().reverse()); // 위층이 먼저

  function markButtons() {
    buttons.forEach((b, k) => {
      b.classList.toggle('is-on', k === lit);
      if (k === current && open) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  function setArrow(dir) {
    els.up.classList.toggle('on', dir > 0);
    els.down.classList.toggle('on', dir < 0);
  }

  function setOpen(v) {
    open = v;
    els.shaft.classList.toggle('is-open', v);
    els.room.inert = !v; // 문이 닫혀 있으면 방 안 링크에 닿지 않게
    els.room.setAttribute('aria-hidden', String(!v));
  }

  /* ---------- 방 ---------- */
  function renderRoom(i) {
    const f = floors[i];
    const links = linksOf(f);
    const info = h('div', { class: 'room-info' },
      h('h2', { class: 'room-title' }, f.title),
      f.desc ? h('p', { class: 'room-desc' }, f.desc) : null);

    if (f.image) {
      info.append(h('img', { class: 'room-image', src: f.image, alt: f.imageAlt || f.title, width: '592', height: '592', decoding: 'async' }));
    }
    if (links.length) {
      info.append(h('ul', { class: 'links' }, links.map((l) => h('li', null, extLink('', l.url, h('span', null, l.title), arrow())))));
    } else if (!f.soon && isUrl(f.url)) {
      info.append(extLink('open-btn', f.url, '열기', arrow()));
    } else if (!f.image) {
      info.append(h('p', { class: 'soon' }, '준비 중'));
    }

    els.room.replaceChildren(h('p', { class: 'room-num', 'aria-hidden': 'true' }, String(f.label)), info);
  }

  /* ---------- 이동 ---------- */
  async function goTo(i) {
    if (busy || !floors[i]) return;
    if (i === current && open) return;
    busy = true;
    lit = i;
    markButtons();
    const slow = !reduced();

    if (open) {
      setOpen(false);
      markButtons();
      await wait(slow ? 250 : 200);
    }

    if (i !== current) {
      const dir = i > current ? 1 : -1;
      setArrow(dir);
      if (slow) {
        const per = Math.min(120, 260 / Math.abs(i - current));
        while (current !== i) {
          await wait(per);
          current += dir;
          els.num.textContent = String(floors[current].label);
        }
        await wait(60);
      } else {
        current = i;
        els.num.textContent = String(floors[current].label);
        await wait(80);
      }
      setArrow(0);
    }

    renderRoom(i);
    setOpen(true);
    markButtons();
    els.status.textContent = `${floorText(floors[i])}, ${floors[i].title}`;
    try { history.replaceState(null, '', `#${encodeURIComponent(floors[i].label)}`); } catch (e) { /* 무시 */ }
    await wait(slow ? 800 : 200);
    busy = false;
  }

  const indexOfLabel = (label) => floors.findIndex((f) => String(f.label).toLowerCase() === String(label).toLowerCase());

  /* ---------- 전체 보기 ---------- */
  floors.slice().reverse().forEach((f) => {
    const links = linksOf(f);
    let row;
    if (links.length) {
      row = h('li', null,
        h('div', { class: 'dir-row' }, h('span', null, f.title)),
        h('ul', { class: 'dir-sub' }, links.map((l) => h('li', null, extLink('dir-row', l.url, h('span', null, l.title), arrow())))));
    } else if (!f.soon && isUrl(f.url)) {
      row = h('li', null, extLink('dir-row', f.url, h('span', null, f.title), arrow()));
    } else if (f.image) {
      row = h('li', null, h('a', { class: 'dir-row', href: f.image, target: '_blank', rel: 'noopener' }, h('span', null, f.title), arrow(), newTab()));
    } else {
      row = h('li', null, h('div', { class: 'dir-row is-soon' }, h('span', null, f.title), h('span', null, '준비 중')));
    }
    els.dirList.append(row);
  });

  const openDirectory = () => (typeof els.dialog.showModal === 'function' ? els.dialog.showModal() : els.dialog.setAttribute('open', ''));
  const closeDirectory = () => (typeof els.dialog.close === 'function' ? els.dialog.close() : els.dialog.removeAttribute('open'));
  $('#directoryBtn').addEventListener('click', openDirectory);
  $('#dirClose').addEventListener('click', closeDirectory);
  els.dialog.addEventListener('click', (e) => { if (e.target === els.dialog) closeDirectory(); });

  /* ---------- 다크 모드 ---------- */
  const themeBtn = $('#themeBtn');
  function applyTheme(t, save) {
    root.dataset.theme = t;
    themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0B0B0B' : '#F7F6F3');
    if (save) { try { localStorage.setItem('yt-theme', t); } catch (e) { /* 무시 */ } }
  }
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  themeBtn.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  /* ---------- 움직임 줄이기 ---------- */
  const motionBtn = $('#motionBtn');
  function applyMotion(m, save) {
    root.dataset.motion = m;
    motionBtn.setAttribute('aria-pressed', String(m === 'reduce'));
    if (save) { try { localStorage.setItem('yt-motion', m); } catch (e) { /* 무시 */ } }
  }
  applyMotion(root.dataset.motion === 'reduce' ? 'reduce' : 'full', false);
  motionBtn.addEventListener('click', () => applyMotion(reduced() ? 'full' : 'reduce', true));

  /* ---------- 시작 ---------- */
  setOpen(false);
  els.num.textContent = String(floors[current].label);

  // 주소 끝에 #3 처럼 층을 붙이면 그 층으로 바로 가요
  const fromHash = indexOfLabel(decodeURIComponent(location.hash.slice(1)));
  if (fromHash >= 0) setTimeout(() => goTo(fromHash), 300);
  window.addEventListener('hashchange', () => {
    const i = indexOfLabel(decodeURIComponent(location.hash.slice(1)));
    if (i >= 0 && !(i === current && open)) goTo(i);
  });
})();
