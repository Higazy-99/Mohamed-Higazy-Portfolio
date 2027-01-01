import { clamp, isStill, mix, SLIM, smooth } from './scroll';
import { FRAMES, holds, slimScenes, socket, wideScenes } from './phone-scenes';
import type { Point, Scene } from './phone-scenes';

/** How far the first scene moves on the Arabic page, [right, down] in board units. */
const DROP_WIDE = [0, 230], DROP_SLIM = [70, 80];

/* Draws the telephone for About (AboutPhone.tsx): 57 pictures of a turning handset, and a lime cord drawn on a canvas.
   The scroll sets the pose; nothing is drawn while the pose stays the same. */

/* The pictures stay in memory, so coming back from a case study shows the telephone at once. */
const pictures: HTMLImageElement[] = [];
const picture = (i: number) => pictures[i] ??= new Image();
const address = (i: number) => `/frames/handset/${String(i).padStart(2, '0')}.webp`;
const isReady = (image?: HTMLImageElement) => !!image && image.complete && image.naturalWidth > 0;

/** When each block of words is on the screen, as [from, to] of the scroll. */
const words: Record<string, Point> = { title: [-1, .15], intro: [-1, .14], shift: [.2, .36], ask1: [.42, .57], ask2: [.65, .785], method: [.86, 2], numbers: [.9, 2] };

/** Which two scenes the scroll is between, and how far. */
function between(p: number): [number, number, number] {
  for (let i = 0; i < 5; i++) {
    if (p <= holds[i][1]) {
      if (p >= holds[i][0] || !i) return [i, i, 0];
      return [i - 1, i, smooth((p - holds[i - 1][1]) / (holds[i][0] - holds[i - 1][1]))];
    }
  }
  return [4, 4, 0];
}

const swinging = ([i, j]: number[]) => i !== j && (i === 3 || j === 3);

/** A smooth line through the points. */
function curve(points: Point[], steps: number) {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(points.length - 1, i + 2)];
    for (let j = 0; j < steps; j++) {
      const t = j / steps, t2 = t * t, t3 = t2 * t;
      const at = (k: 0 | 1) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const idle = (run: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(run, { timeout: 600 }) : setTimeout(run, 60));

/** `stage` is the tall block, `room` the part of it that stays on the screen. Returns the clean-up. */
export function startPhone(stage: HTMLElement, room: HTMLElement, canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!;
  const shade = document.createElement('canvas');
  const sg = shade.getContext('2d')!;
  const slim = matchMedia(SLIM);
  const blocks = [...stage.querySelectorAll<HTMLElement>('[data-words]')];
  const numbers = [...stage.querySelectorAll<HTMLElement>('.ab-numbers dd')];
  const isFlat = () => isStill() || innerHeight < 480;

  let gone = false;
  let width = 0, height = 0, density = 1;
  let columns: number[] = [], rtl = false;
  let now = -1, last = 0, raf = 0, rest = 0;
  let shown: HTMLImageElement | null = null, wanted: HTMLImageElement | undefined, drawn = '';
  let loaded = 0, loading = false;
  let moved = performance.now();
  const timers = new Set<number>();
  const later = (run: () => void, wait: number) => { const id = window.setTimeout(() => { timers.delete(id); if (!gone) run(); }, wait); timers.add(id); };

  /* ---------- pictures ---------- */
  const fetchPicture = (i: number) => {
    const image = picture(i);
    if (image.getAttribute('src')) return;
    image.decoding = 'async';
    image.src = address(i);
  };
  const arrived = () => { loaded++; kick(); };
  /* a few at a time while the section is far off, all at once when it is close */
  const loadAll = () => {
    if (loading) return;
    loading = true;
    let i = 0;
    const next = () => {
      for (let n = stage.getBoundingClientRect().top < innerHeight * 2 ? FRAMES : 3; n > 0 && i < FRAMES; n--, i++) {
        const image = picture(i);
        if (!isReady(image)) image.addEventListener('load', arrived, { once: true });
        fetchPicture(i);
      }
      if (i < FRAMES) later(next, 40);
    };
    next();
  };

  /* ---------- drawing ---------- */
  const paint = (p: number, time: number, fine = false) => {
    if (!width || !height) return;
    const m = slim.matches, scenes = m ? slimScenes : wideScenes, boardW = m ? 390 : 1440, boardH = m ? 800 : 900, flat = isFlat();
    const [i, j, t] = flat ? [0, 0, 0] : between(p);
    /* Arabic: the heading's second word sits where the handset starts, so the first scene starts lower to keep "عنّي" readable;
       the cord leaves with the handset and settles back to its usual path, away from the paragraph */
    const drop = rtl ? (m ? DROP_SLIM : DROP_WIDE) : [0, 0];
    const lower = (s: Scene, n: number): Scene => n || !(drop[0] || drop[1]) ? s : { ...s, x: s.x + drop[0], y: s.y + drop[1], cord: s.cord.map(([x, y], n) => { const w = Math.max(0, 1 - n / 6); return [x + drop[0] * w, y + drop[1] * w] as Point; }) };
    const a = lower(scenes[i], i), b = lower(scenes[j], j);
    const k = flat ? (m ? Math.min(1.2, width / 390) : Math.min(width / 1440, height / 900)) : Math.min(innerWidth / boardW, innerHeight / boardH);
    const ox = flat && !m ? 0 : m ? (width - boardW * k) / 2 : Math.max(0, (width - boardW * k) / 2), oy = (height - boardH * k) / 2;

    /* last scene: the cord runs straight under all three dots and right off the screen */
    const lay = (cord: Point[]) => {
      const nx = columns.map(x => (x - ox) / k), o = cord.map(v => [...v] as Point);
      if (m) {
        const shift = Math.min(0, (nx[0] || 99) - 28 - o[3][0]);
        [.15, .6, 1, 1, 1, .4].forEach((w, n) => { o[n][0] += shift * w; });
        const right = (width - ox) / k + 60, left = o[6][0];
        for (let n = 7; n < 11; n++) o[n][0] = left + (right - left) * (n - 6) / 4;
      } else {
        const shift = Math.max(0, (nx[2] || 0) + 34 - o[5][0]);
        [.04, .12, .4, .8, 1, 1].forEach((w, n) => { o[n][0] += shift * w; });
        const right = o[5][0], left = -ox / k - 60;
        for (let n = 6; n < 11; n++) o[n][0] = right + (left - right) * (n - 5) / 5;
      }
      return o;
    };
    const ac = i === 4 && !flat ? lay(a.cord) : a.cord, bc = j === 4 && !flat ? lay(b.cord) : b.cord;
    const lying = j === 4 ? (i === 4 ? 1 : t) : 0;
    const frame = Math.round(mix(a.frame, b.frame, t));
    const X = mix(a.x, b.x, t), Y = mix(a.y, b.y, t), S = mix(a.size, b.size, t), coil = mix(a.coil, b.coil, t);
    wanted = pictures[frame];
    const image = (isReady(wanted) ? wanted : pictures.find(isReady)) ?? null;
    shown = image;
    /* on its way to and from the hanging scene it swings a little */
    const hang = swinging([i, j]) ? 2 * t * (1 - t) : 0;
    const sway = flat || isStill() ? 0 : hang * Math.sin(time / 900) * .055;
    g.setTransform(density, 0, 0, density, 0, 0);
    g.clearRect(0, 0, width, height);
    if (!image) return;

    /* where the cord meets the handset; while it hangs, everything swings about the top */
    const at = socket[frame], pivotY = hang > 0 ? -60 : Y;
    const turn = (x: number, y: number): Point => {
      if (!sway) return [x, y];
      const c = Math.cos(sway), s = Math.sin(sway), dx = x - X - 20, dy = y - pivotY;
      return [X + 20 + dx * c - dy * s, pivotY + dx * s + dy * c];
    };
    const P0 = turn(X + (at[0] - .5) * S, Y + (at[1] - .5) * S), P1 = turn(X + (at[2] - .5) * S, Y + (at[3] - .5) * S);
    const dx = P0[0] - P1[0], dy = P0[1] - P1[1], dl = Math.hypot(dx, dy) || 1, U = S * .045;
    const runOn = (cord: Point[]): Point => [2 * cord[10][0] - cord[9][0], 2 * cord[10][1] - cord[9][1]];
    const e0 = a.end ?? runOn(ac), e1 = b.end ?? runOn(bc);
    /* between scenes the loose end travels round the outside of the screen, so nobody ever sees where the cord stops */
    let bend: Point = [0, 0];
    if (j !== i && i > 1) {
      const right = (width - ox) / k;
      const Q = i === 2 ? [(right - e0[0] * .0625 - e1[0] * .5625) / .375 + (m ? 170 : 300), m ? 150 : 400] : m ? [right + 310, -200] : [-ox / k - 500, -600];
      const z = 2 * t * (1 - t);
      bend = [0, 1].map(n => (1 - t) ** 2 * e0[n] + z * Q[n] + t * t * e1[n] - mix(e0[n], e1[n], t)) as Point;
    }
    const points: Point[] = [P1, P0, [P0[0] + dx / dl * U, P0[1] + dy / dl * U]];
    for (let n = 0; n < 11; n++) {
      const h = ((n + 1) / 12) ** 1.6, x = mix(ac[n][0], bc[n][0], t) + bend[0] * h, y = mix(ac[n][1], bc[n][1], t) + bend[1] * h;
      points.push(sway && n < 9 ? turn(x, y) : [x, y]);
    }
    points.push([mix(e0[0], e1[0], t) + bend[0], mix(e0[1], e1[1], t) + bend[1]]);
    const line = curve(points, 30).slice(30), length = [0];
    for (let n = 1; n < line.length; n++) length[n] = length[n - 1] + Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]);
    const total = length[length.length - 1];

    /* Shadows: only the blurred shadow is kept, the shape itself is drawn outside the canvas.
       The cord comes down to rest on the ground in the last scene, so its shadow closes in under it. */
    const sw = shade.width, sk = sw / width, q = k * sk, OX = m ? 10 : 34, OY = m ? 26 : 62, far = sw * 3;
    const handset = (c: CanvasRenderingContext2D) => { c.save(); c.translate(...turn(X, Y)); c.rotate(sway); c.drawImage(image, -S / 2, -S / 2, S, S); c.restore(); };
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.clearRect(0, 0, sw, shade.height);
    sg.shadowColor = '#1d2418';
    sg.imageSmoothingQuality = 'low';
    sg.shadowOffsetX = far;
    sg.shadowOffsetY = 0;
    sg.setTransform(q, 0, 0, q, (ox + OX * k) * sk - far, (oy + OY * k) * sk);
    sg.shadowBlur = (m ? 13 : 27) * q;
    handset(sg);
    sg.setTransform(q, 0, 0, q, ox * sk - far, oy * sk);
    sg.shadowBlur = (m ? mix(13, 5, lying) : mix(27, 11, lying)) * q;
    sg.lineWidth = (m ? 6 : 11) + coil * (m ? .8 : .82);
    sg.strokeStyle = '#000';
    sg.lineCap = sg.lineJoin = 'round';
    sg.beginPath();
    for (let n = 0; n < line.length; n += 3) {
      const h = mix(1, mix(1, .13, smooth(clamp(length[n] / (m ? 190 : 430)))), lying), x = line[n][0] + OX * h, y = line[n][1] + OY * h;
      if (n) sg.lineTo(x, y); else sg.moveTo(x, y);
    }
    sg.stroke();
    sg.shadowColor = 'transparent';
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = fine ? 'high' : 'low';
    g.globalAlpha = .24;
    g.drawImage(shade, 0, 0, width, height);
    g.globalAlpha = 1;
    g.setTransform(density * k, 0, 0, density * k, density * ox, density * oy);

    /* the cord: a helix wound along the line, back half first */
    const w = m ? mix(4.6, 5.2, coil < 1 ? 1 : 0) : 8.5, turns = m ? 46 : 54, count = turns * (coil > .4 ? 14 : 4), helix: [number, number, number][] = [];
    let z = 0;
    for (let n = 0; n <= count; n++) {
      const L = total * n / count;
      while (z < length.length - 2 && length[z + 1] < L) z++;
      const f = (L - length[z]) / ((length[z + 1] - length[z]) || 1), A = line[z], B = line[z + 1], x = mix(A[0], B[0], f), y = mix(A[1], B[1], f);
      let tx = B[0] - A[0], ty = B[1] - A[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const u = n / count, am = coil * smooth(clamp(u / .05)) * smooth(clamp((1 - u) / .03)), th = u * turns * 6.2832, s = Math.sin(th), c = Math.cos(th);
      helix.push([x - ty * s * am + tx * c * am * .42, y + tx * s * am + ty * c * am * .42, c]);
    }
    g.lineCap = g.lineJoin = 'round';
    const strand = (back: boolean) => {
      g.beginPath();
      let on = false;
      helix.forEach((v, n) => {
        if (!(coil < .4 ? !back : (v[2] < 0) === back)) { on = false; return; }
        if (!on) { const o = helix[Math.max(0, n - 1)]; g.moveTo(o[0], o[1]); on = true; }
        g.lineTo(v[0], v[1]);
      });
    };
    const stroke = (size: number, color: string) => { g.lineWidth = size; g.strokeStyle = color; g.stroke(); };
    if (coil >= .4) { strand(true); stroke(w, '#7f9b12'); }
    strand(false);
    stroke(w + 1.6, '#8fae17');
    stroke(w - .6, '#c8f02f');
    g.save();
    g.translate(-w * .14, -w * .2);
    strand(false);
    stroke(w * .26, '#f4ffc4');
    g.restore();
    handset(g);

    /* a dot on the cord above each number */
    if (!flat && p > .88) columns.forEach((column, n) => {
      const grown = smooth(clamp((p - .88 - n * .02) / .05));
      if (grown <= 0) return;
      const x = (column - ox) / k;
      let y = 0, best = 1e9;
      for (let v = line.length >> 2; v < line.length; v++) { const d = Math.abs(line[v][0] - x); if (d < best) { best = d; y = line[v][1]; } }
      g.beginPath();
      g.arc(x, y, (m ? 7 : 12) * grown, 0, 7);
      g.fillStyle = '#0b0c0d';
      g.fill();
    });
  };

  const say = (p: number) => blocks.forEach(block => {
    const key = block.dataset.words!, [from, to] = slim.matches && key === 'intro' ? [-1, .105] : words[key];
    const into = smooth(clamp((p - from) / .05)), out = smooth(clamp((p - to) / .05)), v = into * (1 - out);
    block.style.opacity = v.toFixed(3);
    block.style.visibility = v > .01 ? 'visible' : 'hidden';
    block.style.transform = `translate3d(0,${((1 - into) * 46 - out * 46).toFixed(1)}px,0)`;
  });

  /* ---------- the loop ---------- */
  const goal = () => clamp(-stage.getBoundingClientRect().top / Math.max(1, stage.offsetHeight - room.offsetHeight));
  const isNear = () => { const r = stage.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; };
  /* The telephone holds still for long stretches: the same pose is never drawn twice. While it moves the picture is scaled the light way, and once it rests it is drawn again at full quality. */
  const pose = (p: number) => `${between(p)}${p > .87 ? `|${p}` : ''}|`;
  const step = (time: number) => {
    raf = 0;
    if (gone || !isNear()) return;
    const dt = Math.min(.05, (time - last) / 1000 || .016), to = goal(), flat = isFlat();
    last = time;
    now = now < 0 ? to : now + (to - now) * (1 - Math.exp(-dt * 9));
    if (Math.abs(to - now) < .0003) now = to;
    const swings = !flat && swinging(between(now));
    const key = pose(now) + (isReady(wanted) && shown !== wanted ? loaded : 0);
    if (!flat) say(now);
    if (swings || key !== drawn || !shown) {
      paint(now, time);
      drawn = `${pose(now)}0`;
      clearTimeout(rest);
      if (!swings) rest = window.setTimeout(() => { if (!gone && isNear() && `${pose(now)}0` === drawn) paint(now, last, true); }, 140);
    }
    if (now !== to || swings) raf = requestAnimationFrame(step);
  };
  const kick = () => {
    if (gone) return;
    if (!loading && stage.getBoundingClientRect().top < innerHeight * 6) loadAll();
    if (!raf && isNear()) raf = requestAnimationFrame(step);
  };

  /* About comes up as one more sheet: card size first, then the whole screen. */
  const slide = () => {
    const box = stage.getBoundingClientRect();
    if (box.top > innerHeight * 1.6) return;
    const left = 1 - smooth(clamp((innerHeight - box.top) / innerHeight)), side = (left * room.clientWidth * .09).toFixed(1);
    stage.style.clipPath = left < .002 ? 'none' : `inset(0 ${side}px 0 ${side}px round ${(left * 28).toFixed(1)}px)`;
  };

  /* ---------- the first showing, prepared ahead ---------- */
  /* It costs a lot at once (picture, canvas, blur, big type), so it is done in pieces, in a moment when the page stands still. Never later than two screens before it is needed. */
  const quiet = (run: () => void) => {
    const wait = () => {
      if (gone || now >= 0) return;
      const late = stage.getBoundingClientRect().top < innerHeight * 3;
      if (performance.now() - moved > 280 || late) idle(() => { if (!gone && now < 0) run(); });
      else later(wait, 120);
    };
    wait();
  };
  const prepare = () => {
    if (isFlat()) return;
    quiet(() => {
      const first = picture(0);
      fetchPicture(0);
      const go = () => quiet(() => { say(0); quiet(() => { paint(0, 0, true); now = 0; drawn = `${pose(0)}0`; }); });
      const decoded = () => { loaded++; first.decode().then(go, go); };
      if (isReady(first)) decoded(); else first.addEventListener('load', decoded, { once: true });
    });
  };

  const measure = () => {
    if (gone) return;
    const flat = isFlat();
    stage.classList.toggle('is-flat', flat);
    if (flat) blocks.forEach(block => block.removeAttribute('style'));
    const box = canvas.getBoundingClientRect();
    density = Math.min(2, devicePixelRatio || 1);
    width = box.width;
    height = box.height;
    drawn = '';
    canvas.width = width * density;
    canvas.height = height * density;
    shade.width = slim.matches ? 320 : 520;
    shade.height = Math.max(1, Math.round(shade.width * height / width));
    /* the middle of each number, so its dot can sit right above it */
    /* right to left the canvas is drawn mirrored (about-phone.css), so the dots are placed from the other edge */
    rtl = getComputedStyle(stage).direction === 'rtl';
    columns = numbers.map(node => { const range = document.createRange(); range.selectNodeContents(node); const r = range.getBoundingClientRect(), x = r.left + r.width / 2 - box.left; return rtl ? width - x : x; });
    slide();
    kick();
  };

  let frame = 0;
  const onScroll = () => {
    moved = performance.now();
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; slide(); kick(); });
  };
  /* a phone's address bar sliding away is not a new size */
  let knownW = innerWidth, knownH = innerHeight;
  const onResize = () => {
    if (innerWidth === knownW && Math.abs(innerHeight - knownH) < 130) return;
    knownW = innerWidth;
    knownH = innerHeight;
    measure();
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  motion.addEventListener('change', measure);
  measure();
  document.fonts.ready.then(() => {
    if (gone) return;
    measure();
    later(prepare, document.readyState === 'complete' ? 700 : 1600);
  });
  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(frame);
    clearTimeout(rest);
    timers.forEach(clearTimeout);
    pictures.forEach(image => image.removeEventListener('load', arrived));
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    motion.removeEventListener('change', measure);
  };
}
