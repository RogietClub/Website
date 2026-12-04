/* Rogiet Club – "What's on" poster row.
 * Paste the Apps Script web app URL below (README.md, section 2). */
const FEED_URL = 'https://script.google.com/macros/s/AKfycbx_WGTbvyJtj7FAXjvZfuNXwnZZ83ihnAhAKWB3G4jcBaxrwgjJMe3Hh765PxBTKfvONg/exec';

(function () {
  const FACEBOOK = 'https://www.facebook.com/rogietclub/';
  const MIN_TO_SCROLL = 4;          // fewer posters than this: show them still, centred
  const SECONDS_PER_POSTER = 7;     // scroll speed

  const rail = document.getElementById('rail');
  const track = document.getElementById('track');
  const controls = document.getElementById('rail-controls');
  const toggle = document.getElementById('rail-toggle');
  const box = document.getElementById('lightbox');
  const boxImg = document.getElementById('lightbox-img');
  const boxCap = document.getElementById('lightbox-cap');

  function thumb(id, width) {
    return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + width;
  }

  function todayUK() {
    // 'yyyy-mm-dd' in UK time
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  }

  function niceDate(iso) {
    if (!iso) return '';
    return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', {
      weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/London'
    });
  }

  // If Google blocks the direct image link, ask the feed for the image instead.
  function fallback(img, id) {
    if (img.dataset.fallback) return;
    img.dataset.fallback = '1';
    fetch(FEED_URL + '?img=' + encodeURIComponent(id))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.data) img.src = 'data:' + d.mime + ';base64,' + d.data; })
      .catch(function () {});
  }

  function card(p, copy) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'poster';
    const when = niceDate(p.date);
    const label = p.title + (when ? ', ' + when : '');
    b.setAttribute('aria-label', 'View poster: ' + label);
    if (copy) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }

    const img = document.createElement('img');
    img.alt = label;
    img.loading = 'lazy';
    img.width = 260; img.height = 368;
    img.referrerPolicy = 'no-referrer';
    img.src = thumb(p.id, 600);
    img.addEventListener('error', function () { fallback(img, p.id); });

    const cap = document.createElement('span');
    cap.className = 'cap';
    cap.textContent = when || p.title;
    if (when) {
      const s = document.createElement('small');
      s.textContent = p.title;
      cap.appendChild(s);
    }

    b.appendChild(img);
    b.appendChild(cap);
    b.addEventListener('click', function () { open(p, label, img); });
    return b;
  }

  function open(p, label, small) {
    boxImg.alt = label;
    boxImg.src = small.dataset.fallback ? small.src : thumb(p.id, 1600);
    boxImg.onerror = function () { boxImg.onerror = null; boxImg.src = small.src; };
    boxCap.textContent = label;
    if (typeof box.showModal === 'function') box.showModal();
    else window.open(small.src, '_blank');
  }

  document.getElementById('lightbox-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });

  toggle.addEventListener('click', function () {
    const paused = rail.classList.toggle('paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Resume scrolling' : 'Pause scrolling';
  });

  function empty(message) {
    track.className = 'track static';
    track.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'empty';
    p.innerHTML = message + ' See the latest on our <a href="' + FACEBOOK + '">Facebook page</a>.';
    track.appendChild(p);
    controls.hidden = true;
  }

  function render(posters) {
    const today = todayUK();
    posters = posters.filter(function (p) { return !p.date || p.date >= today; });
    if (!posters.length) return empty('No events posted just now.');

    track.innerHTML = '';
    posters.forEach(function (p) { track.appendChild(card(p, false)); });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (posters.length >= MIN_TO_SCROLL && !reduce) {
      // Second copy makes the loop seamless; hidden from screen readers and keyboard.
      posters.forEach(function (p) { track.appendChild(card(p, true)); });
      track.className = 'track moving';
      track.style.setProperty('--dur', (posters.length * SECONDS_PER_POSTER) + 's');
      controls.hidden = false;
    } else {
      track.className = 'track static';
      controls.hidden = true;
    }
  }

  if (!FEED_URL || FEED_URL.indexOf('PASTE_') === 0) {
    empty('Event posters are coming soon.');
    return;
  }

  fetch(FEED_URL)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { render((d && d.posters) || []); })
    .catch(function () { empty('We couldn’t load the event posters.'); });
})();
