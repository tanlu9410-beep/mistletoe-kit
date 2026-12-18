// 示范参考 · 海边。角色、情节和画法仅属于这份示范。
// 这份示范里的日常 · 我们爱从渡船的圆舷窗看日落，枝条就沿窗沿绕了一圈，把那片海留在当中。
// 海边的傍晚 · 改 sky、sea 换日落，改 glow 换海光。
((M)=>{
  'use strict';
  const TAU = Math.PI * 2;
  const ink = '#2B2347';

  // 左边：小水母。朝右，最宽的两行顶到最右列，碰头时贴住。
  const jellyRest = [
    '.....KKKKKK.....',
    '...KKLLLLPPKK...',
    '..KLLWLPPPPPPK..',
    '.KLWLPPPPPPPPPK.',
    '.KLLPPPPPPPKPPK.',
    'KLPPPPPPPPPKPPPK',
    'KPPVPVPVPPPPPRPK',
    'KKKKKKKKKKKKKKKK',
    '.KTTKTTKTTKTTK..',
    '..T..T..T..T....',
    '...T..T..T..T...',
    '..T..T..T..T....'
  ];
  const jellyKiss = jellyRest.slice();
  jellyKiss[5] = 'KLPPPPPPPPKPKPPK';
  const jelly = M.mini(jellyRest, {K:ink,L:'#FFE3F0',W:'#FFFFFF',P:'#F49AC6',V:'#B47BDF',R:'#FF5E8A',T:'#F0A2D4'});
  const jellyLit = M.mini(jellyKiss, {K:ink,L:'#FFFFFF',W:'#FFFFFF',P:'#FFC6E2',V:'#E0B2FF',R:'#FF5E8A',T:'#FFD6F0'});

  // 右边：小寄居蟹。螺壳在后，眼柄和小钳子朝右。
  const crabRest = [
    '..KKKKK.....K.K.',
    '.KCCSSSK....K.K.',
    'KCSDDDSSK...O.O.',
    'KSDSSSDSK..KOKOK',
    'KSDSCSDSKKOOOOOK',
    'KSDSSDSSKOHOOORK',
    'KSDDSSSKOOOKKKK.',
    'KSSSSSKOOOKHHOOK',
    '.KSSSKOOOOKOOKK.',
    '..KKKKKKKKKKKK..',
    '...K.K..K.K.K...',
    '..K.K..K.K.K....'
  ];
  const crabKissRows = crabRest.slice();
  crabKissRows[0] = '..KKKKK.........';
  crabKissRows[5] = 'KSDSSDSSKOHOORRK';
  const crabCol = {K:ink,C:'#FFF1D6',S:'#F2C38E',D:'#B8764F',O:'#F26A4B',H:'#FFA27A',R:'#FF8FB1'};
  const crab = M.mini(crabRest, crabCol), crabKiss = M.mini(crabKissRows, crabCol);

  const pair = (g, s) => (s.side < 0 ? (s.contact ? jellyLit : jelly) : (s.contact ? crabKiss : crab))(g, s);

  // 整数倍放大的小印章，保证落在花位方框里。
  function stamp(rows, cols) {
    return (g, {size}) => {
      const w = rows[0].length, h = rows.length;
      const k = Math.max(1, Math.floor(Math.min(size / w, size / h)));
      const sx = -Math.floor(k * w / 2), sy = -Math.floor(k * h / 2);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const c = rows[j][i];
        if (c === '.') continue;
        g.fillStyle = cols[c];
        g.fillRect(sx + i * k, sy + j * k, k, k);
      }
    };
  }
  const shell = stamp([
    '..KKK..',
    '.KLPLK.',
    'KPLPLPK',
    'KPLPLPK',
    '.KPLPK.',
    '.KKLKK.',
    '..KKK..'
  ], {K:ink,P:'#F59A8B',L:'#FFD9C2'});
  const starfish = stamp([
    '..KOK..',
    '..KOK..',
    'KKOYOKK',
    'KOOOOOK',
    '.KOYOK.',
    '.KOKOK.',
    'KOK.KOK'
  ], {K:ink,O:'#FF7B54',Y:'#FFD6A0'});

  const design = M.gather({
    shape:'ring', style:'pixel', palette:'fig', berry:'pearl', seed:520,
    flowers:['star','star',shell,starfish,shell], repeat:false,
    tie:false, pair, perch:'leaf', heart:false,
    colors:{ink, deep:'#1D4558', green:'#2A6E70', jade:'#47A08F', lime:'#A6DDBE',
      dark:'#5A3E7A', ribbon:'#E2789F', shine:'#FFC1B5'}
  });

  // 环心是一扇圆窗：傍晚的天、半沉的太阳、海面。只画一次。
  design.back = (g) => {
    const sky = ['#2A2659','#3A3370','#523F80','#774C8C','#A3598F','#D06C88','#F08B7E','#FFAE78'];
    const sea = ['#6B5092','#58498C','#463F7E','#37356E','#2C2C60','#232552'];
    g.save(); g.scale(4, 4);
    for (let j = 7; j < 55; j++) for (let i = -24; i < 24; i++) {
      const x = i + .5, y = j + .5, r = Math.hypot(x, y - 31);
      if (r > 24) continue;
      let c;
      if (r > 23.1) c = ink;
      else if (j < 35) {
        const b = (j - 7) / 28 * 8; let k = Math.floor(b);
        if (b - k > .66 && (i + j) % 2 === 0) k++;
        c = sky[Math.min(7, k)];
        const d = Math.hypot(x, y - 35.5);
        if (d < 7.2) c = d < 5.2 ? '#FFEFAE' : '#FFD27A';
        else if (d < 9 && (i + j) % 2 === 0) c = '#FFC47E';
      } else if (j === 35) c = '#FFE0A6';
      else {
        const b = (j - 36) / 19 * 6; let k = Math.floor(b);
        if (b - k > .66 && (i + j) % 2 === 0) k++;
        c = sea[Math.min(5, k)];
        const w = 8.5 - (j - 36) * .6 + ((j * 5) % 3) - 1;
        if (j % 2 === 0 && Math.abs(x) < w) c = j < 42 ? '#FFC98A' : '#E8937F';
        else if (j % 2 === 1 && Math.abs(x) < w * .5) c = '#F6A884';
        else if ((i * 7 + j * 13 + 400) % 23 === 0 || (i * 7 + j * 13 + 399) % 23 === 0) c = '#8A7CC6';
      }
      g.fillStyle = c; g.fillRect(i, j, 1, 1);
    }
    g.fillStyle = '#FFF4D2';
    for (const [x, y] of [[7,15],[13,19],[-4,12],[-15,22],[2,17]]) g.fillRect(x, y, 1, 1);
    g.fillRect(-12, 15, 3, 1); g.fillRect(-11, 14, 1, 3);
    g.restore();
  };

  // 夜光藻：亲到的那一刻，从两位脚下的海里一圈圈亮开，再慢慢暗回去。
  const plankton = [];
  {
    let s = 520, guard = 0;
    const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    while (plankton.length < 30 && guard++ < 2000) {
      const x = Math.floor(r() * 38) - 19, y = 40 + Math.floor(r() * 10);
      if (Math.hypot(x + .5, y + .5 - 31) > 18) continue;
      if (plankton.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 3)) continue;
      plankton.push([x, y, r() * TAU]);
    }
  }
  function glow(g, t) {
    if (!(t < 4.8)) return;
    const T = t - .5;
    if (T <= 0) return;
    const fade = t < 2.8 ? 1 : 1 - (t - 2.8) / 2;
    if (fade <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    const cellA = (x, y, col, a) => {
      if (a <= .01 || y < 35 || Math.hypot(x + .5, y + .5 - 31) > 18.6) return;
      g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(x, y, 1, 1);
    };
    const spread = T * 34;
    for (let x = -19; x <= 19; x++) if (Math.abs(x + .5) < spread) cellA(x, 35, '#9FF6FF', (.85 - Math.abs(x) / 40) * fade);
    for (let k = 0; k < 3; k++) {
      const u = T - k * .25;
      if (u <= 0 || u > 1.6) continue;
      const rx = 2 + u * 12, ry = rx * .28, a = (1 - u / 1.6) * .8 * fade, seen = new Set();
      for (let q = 0; q < 64; q++) {
        const x = Math.round(rx * Math.cos(q * TAU / 64)), y = Math.round(43 + ry * Math.sin(q * TAU / 64));
        const key = x + ',' + y;
        if (seen.has(key)) continue;
        seen.add(key); cellA(x, y, '#6FE8FF', a);
      }
    }
    for (const [x, y, ph] of plankton) {
      const on = T - Math.hypot(x, (y - 43) * 2) * .013;
      if (on <= 0) continue;
      const a = Math.min(1, on / .15) * fade * (.7 + .3 * Math.sin(t * 8 + ph));
      cellA(x, y, '#EFFFFF', a);
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) cellA(x + dx, y + dy, '#4FD2FF', a * .55);
      for (const [dx, dy] of [[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0]]) cellA(x + dx, y + dy, '#2E7BFF', a * .3);
    }
    g.restore();
  }

  // 从触碰到海面暗下共 4.8 秒。保留默认会合，让海面自己收尾。
  window.myDesign = M.perform(design, {
    stillAt:.98, duration:4.8,
    before(g,{t}) {glow(g,t)}
  });
})(window.Mistletoe);
