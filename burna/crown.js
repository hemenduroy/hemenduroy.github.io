// The animated crown from burna.win: three diamonds are thrown into a crown, the sides fold behind the middle one and
// two ribbons drop. It loops while on screen.
(function () {
  var crown = document.getElementById('crown');
  if (!crown || !crown.getContext || !window.Path2D) return;
  var g = crown.getContext('2d');
  var shape = function (pts) { var p = new Path2D(); pts.forEach(function (q, i) { p[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); p.closePath(); return p; };
  var DIA = shape([[89.25, .75], [165, 207.5], [89.5, 302.25], [13.25, 207.5]]);
  var RIBBONS = [
    shape([[14, 236.25], [14, 237.25], [89.25, 331], [164.75, 237.25], [164.75, 236.25], [155.25, 236.25], [154, 237], [90.75, 316.25], [89, 317.25], [24.75, 237], [23.5, 236.25]]),
    shape([[13.75, 265.25], [89, 359.75], [89.75, 359.75], [165, 265.5], [154, 265.5], [89.25, 346], [24.75, 265.5]])
  ];
  // The finished logo is 120 x 240 with its middle at (CX, CY). Diamonds turn about their bottom point (PY).
  var CX = 170, CY = 250, K = 240 / 360, PY = 302.25, BASE = CY + (PY - 180) * K;
  var FALL = [.64, .2, .42], FLIGHT = .24, FAR = 420, FOLD = 1.25, FOLDED = FOLD + .36, RIBBON = [2.05, 2.55], END = 3.3, LEAN = .66, SIDE = .74;
  var seg = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var spring = function (t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(8.5 * t) * (1 - t); };
  var piece = function (p, x, y, k, a, rot, py, gap) {
    if (a <= 0 || k <= 0) return;
    g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.translate(-89.5, -py);
    // A dark gap round a diamond keeps the crown's points separate.
    if (gap) { g.strokeStyle = '#0A0A0B'; g.lineWidth = gap; g.lineJoin = 'miter'; g.stroke(p); }
    g.fillStyle = '#FAFC4D'; g.fill(p); g.restore();
  };
  // Thrown like a javelin: it flies in point first along its own line, strikes the shared point and quivers.
  var javelin = function (t, i, lean) {
    var x = seg(t, FALL[i], FALL[i] + FLIGHT), hit = t - FALL[i] - FLIGHT;
    var quiver = hit > 0 && hit < .55 ? .13 * Math.exp(-8 * hit) * Math.sin(34 * hit) * (i === 2 ? -1 : 1) * (1 - seg(hit, .4, .55)) : 0;
    var away = (1 - Math.pow(x, 1.5)) * FAR;
    return { rot: lean + quiver, x: CX + Math.sin(lean) * away, y: BASE - Math.cos(lean) * away, a: x > 0 ? 1 : 0, flying: x > 0 && x < 1, hit: hit };
  };
  var thrown = function (j, size, gap) {
    if (j.flying) for (var n = 3; n > 0; n--) piece(DIA, j.x + Math.sin(j.rot) * n * 34, j.y - Math.cos(j.rot) * n * 34, K * size * (1 - n * .14), .3 - n * .07, j.rot, PY);
    piece(DIA, j.x, j.y, K * size, j.a, j.rot, PY, gap);
  };
  var paint = function (t) {
    // Draw at the size on screen times the pixel density, so the browser never shrinks it and roughens the edges.
    var w = Math.round(crown.clientWidth * (window.devicePixelRatio || 1)) || 1200;
    if (crown.width !== w) { crown.width = w; crown.height = Math.round(w * .65); }
    var z = w / 600;
    g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, 600, 390); g.translate(130, 0);
    var js = [javelin(t, 0, 0), javelin(t, 1, -LEAN), javelin(t, 2, LEAN)], jolt = 0, tuck = 0;
    js.forEach(function (j) { if (j.hit > 0 && j.hit < .3) jolt += 7 * Math.exp(-14 * j.hit) * Math.sin(40 * j.hit); });
    g.translate(0, jolt);
    var f = ease(seg(t, FOLD, FOLDED));
    if (f < 1) [1, 2].forEach(function (i) { var j = js[i]; thrown({ rot: j.rot * (1 - f), x: j.x, y: j.y, a: j.a, flying: j.flying }, SIDE); });
    else tuck = Math.min(1, 2 * Math.sin(seg(t, FOLDED, FOLDED + .28) * Math.PI));
    var k = 1 + .025 * tuck; g.save(); g.translate(CX, BASE); g.scale(k, k); g.translate(-CX, -BASE); thrown(js[0], 1, 22); g.restore();
    RIBBONS.forEach(function (p, i) { var u = spring(seg(t, RIBBON[i], RIBBON[i] + .55)); if (u > 0) piece(p, CX, CY - (1 - u) * 34, K, seg(t, RIBBON[i], RIBBON[i] + .16), 0, 180); });
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    addEventListener('resize', function () { paint(END); });
    return paint(END);
  }
  var HOLD = 1.5, raf = null, t0 = null;
  var frame = function (now) {
    if (t0 === null) t0 = now;
    paint(Math.min((now - t0) / 1000 % (END + HOLD), END));
    raf = requestAnimationFrame(frame);
  };
  // Loop only while it's on screen.
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { if (!raf) { t0 = null; raf = requestAnimationFrame(frame); } }
    else if (raf) { cancelAnimationFrame(raf); raf = null; }
  }).observe(crown);
})();
