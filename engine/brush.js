(()=>{
'use strict';
window.Mistletoe ||= {};
const SVG_NS='http://www.w3.org/2000/svg';
// Geometry stays in the unscaled SVG coordinate system. Bones are local to a
// part; the engine attaches each local root to the shared knot.
function rng(state) {
  return (a, b) => {
    state = (state * 16807) % 2147483647;
    return a + (b - a) * ((state - 1) / 2147483646);
  };
}

const DEG = Math.PI / 180;
const f1 = value => (+value).toFixed(1);
const translate = ([x, y]) => `translate(${f1(x)},${f1(y)})`;
const path = d => `<path d="${d}"/>`;
const group = (paths, fill, extra = '') => `<g fill="${fill}" ${extra}>${paths.map(path).join('')}</g>`;
const multInk = (a, b) => '#' + [1, 3, 5].map(i =>
  Math.round(parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16) / 255)
    .toString(16).padStart(2, '0')).join('');
const offsetGroup = (paths, fill, offset) => group(paths, fill, `transform="${translate(offset)}"`);
const scalePoint = ([x, y], scale) => [x * scale, y * scale];
const at = ([x, y], [dx, dy]) => [x + dx, y + dy];

function closed(points) {
  const n = points.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n], p1 = points[i];
    const p2 = points[(i + 1) % n], p3 = points[(i + 2) % n];
    if (!i) d += `M${f1(p1[0])},${f1(p1[1])}`;
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + 'Z';
}

// Straight sides keep the bevel sharper than the closed spline used for drifts.
function flatCap(a, b, y, thickness, phase) {
  const bevel = Math.min(thickness * .6, (b - a) * .12);
  const points = [[a, y + 1.2]];
  const n = Math.max(6, Math.round((b - a) / 4));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    points.push([a + bevel + (b - a - 2 * bevel) * t,
      y - thickness * (1 + .05 * Math.sin(t * Math.PI * 1.4 + phase))]);
  }
  points.push([b, y + 1.2]);
  return 'M' + points.map(([x, py]) => f1(x) + ',' + f1(py)).join('L') + 'Z';
}

function rot(x, y, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c];
}

function wob(rng) {
  const phases = [rng(0, 6.28), rng(0, 6.28), rng(0, 6.28)];
  return t => Math.sin(t * 3 + phases[0]) * .5 + Math.sin(t * 5 + phases[1]) * .3 +
    Math.sin(t * 8 + phases[2]) * .2;
}

function blob(rng, outline, n, amp, cx, cy) {
  const wave = wob(rng), points = [];
  for (let i = 0; i < n; i++) {
    const t = i / n, [x, y] = outline(t);
    const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1;
    const shift = amp * wave(t * 6.283);
    points.push([x + dx / len * shift, y + dy / len * shift]);
  }
  return closed(points);
}

function leaf(rng, x, y, len, width, angle, amp) {
  const outline = t => {
    const s = t * 6.283, u = (1 + Math.cos(s)) / 2;
    const [rx, ry] = rot(len * u, width / 2 * Math.sin(s) * (.5 + .65 * u), angle);
    return [x + rx, y + ry];
  };
  const [cx, cy] = rot(len / 2, 0, angle);
  return blob(rng, outline, 24, amp, x + cx, y + cy);
}

function vein(rng, x, y, len, width, angle, side) {
  const [ox, oy] = rot(len * .22, width * .1 * side, angle);
  return leaf(rng, x + ox, y + oy, len * rng(.55, .7), width * .28, angle + rng(-4, 4) * DEG, .6);
}

function tube(points, w0, w1) {
  const n = points.length, left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    const [x, y] = points[i];
    left.push([x + nx * w, y + ny * w]);
    right.push([x - nx * w, y - ny * w]);
  }
  return closed(left.concat(right.reverse()));
}

function bend(a, b, k, n = 7) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const c = [mx - dy * k, my + dx * k], points = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), u = 1 - t;
    points.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return points;
}

function off(rng) {
  const a = (-125 + rng(-60, 60)) * DEG, d = rng(1.2, 3);
  return [Math.cos(a) * d, Math.sin(a) * d];
}

function ellipsePath(x, y, rx, ry, rotation = 0) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, rotation * DEG, 0, 6.2832);
  return p;
}

function ellipseSvg([x, y, rx, ry, rotation], fill) {
  const transform = rotation ? ` transform="rotate(${rotation} ${f1(x)} ${f1(y)})"` : '';
  return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="${fill}"${transform}/>`;
}

function boxOf(points, radius) {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  return [x0 - radius, y0 - radius, x1 - x0 + 2 * radius, y1 - y0 + 2 * radius];
}

  function fruitCluster(random, p, n, sc=1, bone=-1) {
    const result=[];
    for (let i = 0; i < n; i++) {
      const a = random(0, 6.28), r = (n > 1 ? random(3, 7.5) : random(0, 2)) * sc;
      const x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r;
      const br = random(5, 8) * sc, ry = br * random(.88, 1.04);
      const d = blob(random, t => [x + Math.cos(t * 6.283) * br, y + Math.sin(t * 6.283) * ry], 10, .5, x, y);
      result.push({ d, offset: off(random), x, y, r: br, bone });
    }
    return result;
  }

function buildSprig(rng, anchor, opts) {
  const sc = opts.scale;
  const geom = { stems: [], leaves: [], veins: [], fruit: [], bones: [], stemBones: [], leafBones: [] };
  function growFruit(random,p,n,bone) {
    const fruit=fruitCluster(random,p,n,sc,bone);
    geom.fruit.push(...(opts.cluster ? opts.cluster({p,n,bone,fruit}) : fruit));
  }
  function grow(random, p, a, len, w0, w1, depth, par = -1) {
    const e = [p[0] + Math.cos(a) * len * sc, p[1] + Math.sin(a) * len * sc];
    const bone = geom.bones.push({ p, e, par, kind: par < 0 ? 'stem0' : 'stem1' }) - 1;
    geom.stemBones.push(bone);
    geom.stems.push(tube(bend(p, e, random(-.18, .18)), w0 * sc, w1 * sc));
    if (depth > 0) {
      const n = random(0, 1) < .75 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const s = n === 1 ? (random(0, 1) < .5 ? -1 : 1) * random(5, 16) : (i ? 1 : -1) * random(14, 40);
        grow(random, e, a + s * DEG, len * random(.5, .95), w1, w1 * .78, depth - 1, bone);
      }
      if (random(0, 1) < .7) growFruit(random, e, 1 + Math.floor(random(0, 2.6)), bone);
      return;
    }
    const n = [1, 2, 2, 2, 3][Math.floor(random(0, 5))];
    const spread = n === 1 ? [random(-14, 14)] : n === 2 ? [-random(14, 38), random(12, 42)] :
      [-random(28, 44), random(-8, 8), random(24, 44)];
    for (const s of spread) {
      const len = random(34, 64) * sc, width = len * random(.36, .5), angle = a + s * DEG;
      const d=leaf(random, e[0], e[1], len, width, angle, 2.4);
      geom.leaves.push(opts.leaf ? opts.leaf({x:e[0],y:e[1],len,width,angle,d}) : d);
      geom.veins.push(vein(random, e[0], e[1], len, width, angle, s > 0 ? -1 : 1));
      geom.leafBones.push(geom.bones.length);
      geom.bones.push({ p: e, e: [e[0] + Math.cos(angle) * len, e[1] + Math.sin(angle) * len], par: bone, kind: 'leaf' });
    }
    growFruit(random, e, Math.floor(random(0, 3)), bone);
  }
  for (const phase of ['main', 'extra']) {
    for (const [angle, length, depth] of opts[phase]) {
      grow(rng[phase], anchor, angle * DEG, length, 7, 5, depth);
    }
  }
  return { ...geom, offset: off(rng.offset) };
}

const whiteHighlight = ({ x, y, r }) => [x - r * .34, y - r * .36, r * .26, r * .2];

function drawSprig(g, c, { layer, volume }) {
  if (layer === 'berries') {
    return g.fruit.map(b => {
      const [x, y, rx, ry] = whiteHighlight(b);
      return `<g data-berry><path d="${b.d}" fill="${c.mis}" transform="${translate(scalePoint(b.offset, .5))}"/>` +
        `<path d="${b.d}" fill="${c.berry||c.cream}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff"/></g>`;
    }).join('');
  }
  const clip = 'clip-path="url(#lc0)"';
  return `<defs><clipPath id="lc0">${g.leaves.map(path).join('')}</clipPath></defs>` +
    offsetGroup(g.leaves, c.mis, g.offset) + offsetGroup(g.leaves, c.cream, scalePoint(g.offset, .5)) +
    group(g.stems, c.mid) +
    (volume ? group(g.leaves, multInk(c.deep, c.deep)) + group(g.leaves, c.deep, `${clip} transform="translate(-1.4,-2.4)"`) :
      group(g.leaves, c.deep)) +
    group(g.veins, c.mid) + group(g.stems, c.mid, `${clip} style="mix-blend-mode:multiply"`);
}

function rigSprig(g, c, { layer, bone, bones, volume }) {
  if (layer === 'berries') {
    return {
      ops: [{ t: 'berries' }],
      berries: g.fruit.map(b => ({
        b: bone(b.bone), cx: b.x, cy: b.y, br: b.r, pm: new Path2D(b.d), pc: new Path2D(b.d),
        ph: ellipsePath(...whiteHighlight(b)), off: scalePoint(b.offset, .5),
        box: [b.x - b.r - 4, b.y - b.r - 4, 2 * b.r + 8, 2 * b.r + 8],
      })),
    };
  }
  const items = (paths, indices) => paths.map((d, i) => ({ p: new Path2D(d), b: bone(indices[i]) }));
  const stems = items(g.stems, g.stemBones), leaves = items(g.leaves, g.leafBones);
  const veins = items(g.veins, g.leafBones);
  const leafSprite = (l, layers) => {
    const { p, e } = bones[l.b];
    const len = Math.hypot(e[0] - p[0], e[1] - p[1]);
    return { b: l.b, box: boxOf([p, e], len * .28 + 6), layers };
  };
  return { leaves, ops: [
    { t: 'sprite', items: leaves.map(l => leafSprite(l, [
      { p: l.p, fill: c.mis, off: g.offset }, { p: l.p, fill: c.cream, off: scalePoint(g.offset, .5) },
    ])) },
    { t: 'fill', fill: c.mid, items: stems },
    { t: 'sprite', items: leaves.map((l, i) => leafSprite(l,
      (volume ? [{ p: l.p, fill: multInk(c.deep, c.deep) }, { p: l.p, fill: c.deep, off: [-1.4, -2.4], clip: l.p }] :
        [{ p: l.p, fill: c.deep }]).concat([{ p: veins[i].p, fill: c.mid }]))) },
    { t: 'fill', fill: c.mid, clip: leaves, blend: 'multiply', items: stems },
  ] };
}

function buildBow(rng, anchor, opts) {
  const [cx, cy] = anchor, ears = [], tails = [], folds = [];
  for (const { side, scale, tilt, tail } of opts.ears) {
    const outline = t => {
      const a = t * 6.283, x = (Math.cos(a) + 1) / 2, y = Math.sin(a);
      const w = .5 + .5 * x;
      return [cx + side * (8 + x * 50) * scale, cy + (-6 + y * 19 * w - (x * x) * (9 + tilt)) * scale];
    };
    ears.push(blob(rng.shape, outline, 22, 1.5, cx + side * 33 * scale, cy - 11 * scale));
    const points = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      points.push([cx + side * 4 + tail.drift * t + tail.wave * Math.sin(t * Math.PI * 1.7 + tail.phase) * t,
        cy + 5 + tail.length * t]);
    }
    const w0 = tail.widths[0] * .82, w1 = tail.widths[1] * .9;
    tails.push({ d: tube(points, w0, w1), points, side, w0, w1 });
    folds.push(blob(rng.shape, t => {
      const a = t * 6.283;
      return [cx + side * (20 + Math.cos(a) * 11) * scale, cy + (-5 + Math.sin(a) * 7) * scale];
    }, 12, .6, cx + side * 20 * scale, cy - 5 * scale));
  }
  const knot = blob(rng.shape, t => {
    const a = t * 6.283;
    return [cx + 1 + Math.cos(a) * 11, cy + 1 + Math.sin(a) * 12.5];
  }, 12, .6, cx, cy);
  const highlights = [[[cx - 46, cy - 19, 4.6, 3, -18], [cx - 37, cy - 24, 2, 1.6]], [[cx + 31, cy - 17, 2.6, 1.8]]];
  return { anchor, ears, tails, folds, knot, highlights, offset: scalePoint(off(rng.offset), .6) };
}

function drawBow(g, c, { layer, width, height }) {
  if (layer === 'tails') {
    const notch = g.tails.map(({ points, side }) => {
      const [x, y] = points[18];
      return `<path d="M${f1(x - 8)},${f1(y + 4)} L${f1(x + side)},${f1(y - 6)} L${f1(x + 8)},${f1(y + 4)} Z" fill="#000"/>`;
    }).join('');
    const paths = g.tails.map(t => t.d);
    return `<defs><mask id="tailm" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">` +
      `<rect width="${width}" height="${height}" fill="#fff"/>${notch}</mask></defs><g mask="url(#tailm)">` +
      offsetGroup(paths, c.cream, g.offset) + group(paths, c.jump) + '</g>';
  }
  const paths = [...g.ears, g.knot];
  return offsetGroup(paths, c.cream, g.offset) + group(paths, c.jump) +
    `<defs><clipPath id="bowc">${g.ears.map(path).join('')}</clipPath></defs>` +
    group(g.folds, c.jumpD, 'clip-path="url(#bowc)"') + group([g.knot], c.jump) +
    g.highlights.flat().map(h => ellipseSvg(h, c.cream)).join('');
}

const TAIL_SEGMENTS = 6;
function bonesBow(g) {
  const bones = [];
  for (const { points } of g.tails) {
    let par = -1;
    for (let j = 0; j < TAIL_SEGMENTS; j++) {
      par = bones.push({ p: points[j * 3], e: points[j * 3 + 3], par, kind: 'tail', o: { f: 1.15 - .04 * j } }) - 1;
    }
  }
  const [x, y] = g.anchor;
  bones.push({ p: [x - 6, y + 1], e: [x - 52, y - 8], par: -1, kind: 'ear' },
    { p: [x + 6, y + 1], e: [x + 42, y - 6], par: -1, kind: 'ear' });
  return bones;
}

function rigBow(g, c, { layer, bone }) {
  if (layer === 'tails') {
    const items = g.tails.map((tail, k) => ({
      pts: tail.points.map(([x, y], i) => [x, y, bone(k * TAIL_SEGMENTS + Math.min(5, Math.floor(i / 3)))]),
      w0: tail.w0, w1: tail.w1, notch: 9, gb: bone(k * TAIL_SEGMENTS + 2),
    }));
    return { ops: [{ t: 'tube', fill: c.cream, off: g.offset, items }, { t: 'tube', fill: c.jump, grain: true, items }] };
  }
  const [x,y]=g.anchor, boxes=g.ears.map(()=>[x-110,y-105,220,188]);
  const items = g.ears.map((d, i) => {
    const p = new Path2D(d);
    return {
      b: bone(g.tails.length * TAIL_SEGMENTS + i), box: boxes[i],
      layers: [
        { p, fill: c.cream, off: g.offset }, { p, fill: c.jump },
        { p: new Path2D(g.folds[i]), fill: c.jumpD, clip: p },
        ...g.highlights[i].map(h => ({ p: ellipsePath(...h), fill: c.cream })),
      ],
    };
  });
  const knot = new Path2D(g.knot);
  items.push({ b: bone(-1), box: [x - 18, y - 18, 38, 38], layers: [
    { p: knot, fill: c.cream, off: g.offset }, { p: knot, fill: c.jump },
  ] });
  return { ops: [{ t: 'sprite', items }] };
}

function buildPine(rng, anchor, opts) {
  const random = rng.shape, sc = opts.scale, branches = [], needles = [];
  for (const [angle, length] of opts.branches) {
    const p = [anchor[0] + random(-5, 5), anchor[1] + random(2, 6)];
    const a = (angle + random(-6, 6)) * DEG;
    const e = [p[0] + Math.cos(a) * length * sc, p[1] + Math.sin(a) * length * sc];
    const points = bend(p, e, random(.12, .24) * (Math.cos(a) < 0 ? -1 : 1) * -1, 24);
    const w0 = 3 * sc, w1 = 1.2 * sc;
    const branch = branches.push({ d: tube(points, w0, w1), points, w0, w1 }) - 1;
    for (let i = 2; i < points.length; i++) {
      const t = i / (points.length - 1), [x0, y0] = points[i], [x1, y1] = points[i - 1];
      const da = Math.atan2(y0 - y1, x0 - x1);
      for (const side of [-1, 1]) {
        if (random(0, 1) < .12) continue;
        const u = side < 0 ? 0 : .5, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        const len = (20 - 10 * t) * sc * random(.72, 1.18);
        const d = leaf(random, x, y, len, len * .22, da + side * (random(32, 52) - t * 12) * DEG, .3);
        needles.push({ d, branch, point: i });
      }
    }
    const da = Math.atan2(e[1] - points[22][1], e[0] - points[22][0]);
    needles.push({ d: leaf(random, e[0], e[1], 9 * sc, 2.2 * sc, da, .3), branch, point: 23 });
  }
  return { branches, needles, offset: off(rng.offset) };
}

function bonesPine(g) {
  const bones = [];
  for (const { points } of g.branches) {
    let par = -1;
    for (const [a, b, f] of [[0, 8, .85], [8, 16, .95], [16, 23, 1.1]]) {
      par = bones.push({ p: points[a], e: points[b], par, kind: 'pine', o: { f } }) - 1;
    }
  }
  return bones;
}

function drawPine(g, c) {
  const needles = g.needles.map(n => n.d);
  return group(g.branches.map(b => b.d), c.mid) + offsetGroup(needles, c.mis, g.offset) +
    group(needles, multInk(c.deep, c.deep));
}

function rigPine(g, c, { bone, bones }) {
  const pineBone = (branch, point) => bone(branch * 3 + (point < 8 ? 0 : point < 16 ? 1 : 2));
  const segments = new Map();
  for (const { d, branch, point } of g.needles) {
    const b = pineBone(branch, point);
    if (!segments.has(b)) segments.set(b, []);
    segments.get(b).push(new Path2D(d));
  }
  const fill = multInk(c.deep, c.deep);
  return { ops: [
    { t: 'tube', fill: c.mid, items: g.branches.map(({ points, w0, w1 }, branch) => ({
      pts: points.map(([x, y], i) => [x, y, pineBone(branch, i)]), w0, w1,
    })) },
    { t: 'sprite', items: [...segments].sort(([a], [b]) => a - b).map(([b, paths]) => ({
      b, box: boxOf([bones[b].p, bones[b].e], 30),
      layers: paths.map(p => ({ p, fill: c.mis, off: g.offset })).concat(paths.map(p => ({ p, fill }))),
    })) },
  ] };
}

const redHighlight = ({ x, y, r }) => [x - r * .35, y - r * .38, r * .26, r * .2];

function buildRedBerries(rng, anchor, opts) {
  const fruit = [], random = rng.shape;
  for (const [dx, dy] of opts.clusters) {
    const r = random(5.2, 6.2), a0 = random(0, 6.28);
    for (let i = 0; i < 3; i++) {
      const a = a0 + i * 2.094 + random(-.3, .3), distance = r * random(.95, 1.15);
      const x = anchor[0] + dx + Math.cos(a) * distance, y = anchor[1] + dy + Math.sin(a) * distance;
      const radius = r * random(.9, 1.08);
      const d = blob(rng.paths, t => [x + Math.cos(t * 6.283) * radius, y + Math.sin(t * 6.283) * radius], 10, .3, x, y);
      fruit.push({ x, y, r: radius, d });
    }
  }
  return { fruit };
}

function drawRedBerries(g, c) {
  return g.fruit.map(b => {
    const [x, y, rx, ry] = redHighlight(b);
    return `<path d="${b.d}" fill="${c.cream}" transform="translate(-1,-1)"/><path d="${b.d}" fill="${c.jump}"/>` +
      `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c.cream}"/>`;
  }).join('');
}

function rigRedBerries(g, c, { bone, bones }) {
  function nearestStem(x, y) {
    let nearest = bone(-1), distance = 1e9;
    bones.forEach(({ p, e, kind }, i) => {
      if (kind !== 'stem0' && kind !== 'stem1') return;
      const dx = e[0] - p[0], dy = e[1] - p[1];
      const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)));
      const d = Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y);
      if (d < distance) {
        distance = d;
        nearest = i;
      }
    });
    return nearest;
  }
  if (!g.fruit.length) return { ops: [] };
  return { ops: [{ t: 'sprite', items: g.fruit.map(b => {
    const { x, y, r, d } = b, p = new Path2D(d);
    return { b: nearestStem(x, y), box: [x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8], layers: [
      { p, fill: c.cream, off: [-1, -1] }, { p, fill: c.jump },
      { p: ellipsePath(...redHighlight(b)), fill: c.cream },
    ] };
  }) }] };
}

function buildBell(rng, anchor, opts) {
  const offset = off(rng.shape), wave = wob(rng.shape);
  const points = [[-12, -27], [-15, -15], [-18, -3], [-23, 7], [-31, 13], [-30, 18], [0, 19], [30, 18],
    [31, 13], [23, 7], [18, -3], [15, -15], [12, -27], [7, -33], [0, -35], [-7, -33]];
  const body = closed(points.map(([x, y], i) => [x + wave(i) * .6, y]));
  const rim = blob(rng.shape, t => {
    const a = t * 6.283;
    return [Math.cos(a) * 27, 13 + Math.sin(a) * 3.6];
  }, 12, .4, 0, 13);
  return {
    anchor, from: at(anchor, opts.from), to: at(anchor, opts.to), center: at(anchor, opts.at),
    scale: opts.scale, tilt: opts.tilt, body, rim, offset,
  };
}

function drawBell(g, c) {
  return `<path d="M${g.from} L${g.to}" stroke="${c.goldD}" stroke-width="1.5"/>` +
    `<g transform="translate(${g.center}) rotate(${g.tilt}) scale(${g.scale})">` +
    `<circle cx="0" cy="-40" r="5.5" fill="none" stroke="${c.cream}" stroke-width="2.3"/>` +
    `<circle cx="3" cy="22" r="6" fill="${c.ink}"/>` +
    `<path d="${g.body}" fill="${c.cream}" transform="${translate(g.offset)}"/><path d="${g.body}" fill="${c.gold}"/><path d="${g.rim}" fill="${c.goldD}"/>` +
    `<ellipse cx="-7" cy="-19" rx="2.6" ry="5.8" fill="${c.cream}" transform="rotate(14 -7 -19)"/>` +
    `<ellipse cx="-12" cy="-5" rx="1.6" ry="2.1" fill="${c.cream}"/></g>`;
}

function rigBell(g, c, { bone, spriteImage }) {
  const box = boxOf([g.from,g.to,g.center], 45*g.scale+5);
  return { ops: [{ t: 'img', items: [{ img: spriteImage(drawBell(g, c), box), box, b: bone(0) }] }] };
}

const sprig = { kind: 'sprig', build: buildSprig, draw: drawSprig, bones: g => g.bones, rig: rigSprig };
const bow = { kind: 'bow', build: buildBow, draw: drawBow, bones: bonesBow, rig: rigBow };
const pine = { kind: 'pine', build: buildPine, draw: drawPine, bones: bonesPine, rig: rigPine };
const redBerries = { kind: 'redBerries', build: buildRedBerries, draw: drawRedBerries, bones: () => [], rig: rigRedBerries };
const bell = { kind: 'bell', build: buildBell, draw: drawBell,
  bones: g => [{ p: g.from, e: g.center, par: -1, kind: 'bell' }], rig: rigBell };
const parts = { sprig, bow, pine, redBerries, bell };
function makeGrain(palette,random=Math.random) {
  const amount = palette.grain * .7;
  const cream = [1, 3, 5].map(i => parseInt(palette.cream.slice(i, i + 2), 16));
  const light = (data, i) => {
    const v = random();
    if (v > .55) {
      const s = (v - .55) / .45;
      data[i] = cream[0];
      data[i + 1] = cream[1];
      data[i + 2] = cream[2];
      data[i + 3] = s * s * 120 * amount;
    }
  };
  const dark = (data, i) => {
    const v = random();
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = 255;
    if (v < .35) {
      const s = 1 - v / .35, k = 255 - s * s * 55 * amount;
      data[i] = data[i + 1] = data[i + 2] = k;
    }
  };
  return { light, dark };
}

function spriteImage(svg, box) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="${SVG_NS}" viewBox="${box.join(' ')}" width="${box[2] * 4}" height="${box[3] * 4}">${svg}</svg>`);
  return img;
}

function assembleRig(recipe, built, palette, anchor) {
  const bones = [{ p: anchor, e: [anchor[0], anchor[1] + 30], par: -1, kind: 'knot' }];
  const offsets = new Map();
  for (const kind of recipe.boneOrder) {
    const { part, geom } = built.get(kind), offset = bones.length;
    offsets.set(kind, offset);
    for (const b of part.bones(geom)) {
      bones.push({ ...b, par: b.par < 0 ? 0 : b.par + offset });
    }
  }
  const ops = [], berries = [], leaves=[];
  for (const [kind, layer] of recipe.layers) {
    const { part, geom } = built.get(kind);
    const bone = i => i < 0 ? 0 : offsets.get(kind) + i;
    const drawing = part.rig(geom, palette, { layer, bone, bones, volume: recipe.volume, spriteImage });
    ops.push(...drawing.ops);
    if(drawing.leaves)leaves.push(...drawing.leaves);
    if (drawing.berries){const op=drawing.ops.find(o=>o.t==="berries");op.items=drawing.berries.map((_,i)=>berries.length+i);berries.push(...drawing.berries);}
  }
  return { bones, ops, berries, leaves };
}

// Park–Miller states immediately before each phase in the original drawing.
// A phase starts from the recorded state even when another part is changed.
const original = {
  palette: 'cyanstrawberry',
  scale: .5,
  volume: true,
  parts: [
    {
      kind: 'sprig',
      seeds: { main: 7, extra: 525620909, offset: 1552308341 },
      opts: {
        scale: 1.08,
        main: [[140, 42, 1], [114, 62, 1], [92, 56, 1], [70, 60, 1], [46, 38, 0]],
        extra: [[146, 70, 1], [34, 72, 1], [100, 92, 1], [124, 40, 0], [58, 40, 0], [80, 96, 1]],
      },
    },
    {
      kind: 'bow',
      seeds: { shape: 1263137111, offset: 824200785 },
      opts: {
        ears: [
          { side: -1, scale: 1.14, tilt: -3, tail: { length: 210, drift: -26, wave: 15, phase: .2, widths: [15, 11] } },
          { side: 1, scale: .84, tilt: 7, tail: { length: 166, drift: 22, wave: 12, phase: 1.6, widths: [13, 10] } },
        ],
      },
    },
    {
      kind: 'pine',
      seeds: { shape: 4242, offset: 1188711714 },
      opts: {
        scale: 1.08,
        branches: [[184, 116], [-4, 110], [150, 98], [32, 102], [118, 82], [64, 86]],
      },
    },
    {
      kind: 'redBerries',
      seeds: { shape: 568591918, paths: 1484615274 },
      opts: { clusters: [[-50, 34], [46, 44], [-84, 96], [92, 90]] },
    },
    {
      kind: 'bell',
      seeds: { shape: 322120215 },
      opts: { from: [1, 11], to: [1.5, 30], at: [2, 54], scale: .56, tilt: -9 },
    },
  ],
  boneOrder: ['sprig', 'pine', 'bow', 'bell'],
  layers: [
    ['pine', 'branches'],
    ['sprig', 'leaves'],
    ['bow', 'tails'],
    ['bow', 'knot'],
    ['sprig', 'berries'],
    ['redBerries', 'fruit'],
    ['bell', 'bell'],
  ],
  shadow: { sho: .24, shd: 2, shy: 1, shx: 7 },
  capSnow: { seed: 1207431827, scale: 1.35, edge: 'lump' },
  motionSeed: 7,
};

function streams(seeds) {
  return Object.fromEntries(Object.entries(seeds).map(([key,n])=>[key,rng(n)]));
}
Object.assign(window.Mistletoe,{brush:{rng,streams,closed,blob,leaf,vein,bend,tube,off,fruitCluster,parts,makeGrain,original,assembleRig,spriteImage,boxOf,DEG}});
})();
