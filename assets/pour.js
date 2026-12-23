// The burning picture is painted on a canvas over the green one; pouring erases it. Without a canvas the page simply shows the fire.
(function () {
  var box = document.getElementById('scene'), cv = box && box.querySelector('canvas'), fire = box && box.querySelector('.over');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d'), hint = document.getElementById('hint'), again = document.getElementById('again'), first = hint.textContent;
  var w = 0, h = 0, spots = [], last = null, tick = 0;

  function paint() {
    // same crop as object-fit: cover, object-position: 62% 50%
    var iw = fire.naturalWidth, ih = fire.naturalHeight, k = Math.max(w / iw, h / ih);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    g.drawImage(fire, (w - iw * k) * 0.62, (h - ih * k) * 0.5, iw * k, ih * k);
    g.globalCompositeOperation = 'destination-out'; spots.forEach(hole);
  }
  function size() {
    var r = box.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.width = Math.round(r.width * d); h = cv.height = Math.round(r.height * d); paint();
  }
  // A splash: one ragged blob plus a few drops around it.
  function hole(s) {
    var R = s.r * Math.min(w, h * 1.4), x = s.x * w, y = s.y * h, n = 48, i, a, q;
    g.beginPath();
    for (i = 0; i <= n; i++) { a = i / n * Math.PI * 2; q = R * (0.88 + 0.08 * Math.sin(s.s + a * 3) + 0.05 * Math.sin(s.s * 2 + a * 7)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * 0.72); }
    g.closePath(); g.fill();
    for (i = 0; i < 4; i++) { a = s.s * 3 + i * 1.9; q = R * (1.08 + 0.12 * i); g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.72, R * 0.07, 0, 7); g.fill(); }
  }
  function pour(x, y, r) { var s = { x: x, y: y, r: r || 0.1, s: Math.random() * 6.3 }; spots.push(s); g.globalCompositeOperation = 'destination-out'; hole(s); }
  function out() {
    var n = 0, c = 0, d = g.getImageData(0, Math.round(h * 0.45), w, 1).data, e = g.getImageData(0, Math.round(h * 0.75), w, 1).data;
    for (var i = 3; i < d.length; i += 40) { c += 2; if (d[i] < 90) n++; if (e[i] < 90) n++; } return n / c;
  }
  function move(e) {
    var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (last && Math.hypot((x - last.x) * r.width, (y - last.y) * r.height) < r.width * 0.018) return;
    last = { x: x, y: y }; pour(x, y);
    if (again.hidden) { again.hidden = false; box.classList.add('poured'); }
    if (++tick % 8 === 0 && hint.textContent === first) { try { if (out() > 0.7) hint.textContent = hint.dataset.done; } catch (x) { } }
  }
  function start() {
    size(); box.classList.add('live'); pour(0.3, 0.72, 0.17); pour(0.41, 0.8, 0.13);
    box.addEventListener('pointermove', move); box.addEventListener('pointerdown', move);
    again.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    again.addEventListener('pointermove', function (e) { e.stopPropagation(); });
    again.addEventListener('click', function () { spots = []; last = null; hint.textContent = first; paint(); again.hidden = true; box.classList.remove('poured'); });
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 120); });
  }
  if (fire.complete && fire.naturalWidth) start(); else fire.addEventListener('load', start);
})();
