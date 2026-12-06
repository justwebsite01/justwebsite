/* BookScan core: detection, perspective warp, split, clean-up, PDF writer.
   Pure JS, no dependencies. Works in a Web Worker, the page, or Node. */
(function (root) {
  'use strict';

  function toGray(img) {
    const d = img.data, n = img.width * img.height, g = new Uint8ClampedArray(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    return g;
  }

  function boxBlur(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h), d = 2 * r + 1;
    const cl = (v, m) => (v < 0 ? 0 : v > m ? m : v);
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0;
      for (let x = -r; x <= r; x++) s += src[o + cl(x, w - 1)];
      for (let x = 0; x < w; x++) { tmp[o + x] = s / d; s += src[o + cl(x + r + 1, w - 1)] - src[o + cl(x - r, w - 1)]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += tmp[cl(y, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = s / d;
        s += tmp[cl(y + r + 1, h - 1) * w + x] - tmp[cl(y - r, h - 1) * w + x];
      }
    }
    return out;
  }

  function maxFilter(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = 0; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) m = Math.max(m, src[y * w + k]);
      tmp[y * w + x] = m;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let m = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) m = Math.max(m, tmp[k * w + x]);
      out[y * w + x] = m;
    }
    return out;
  }

  function otsu(vals, n) {
    const hist = new Float64Array(256);
    for (let i = 0; i < n; i++) hist[Math.min(255, Math.max(0, vals[i] | 0))]++;
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let wB = 0, sumB = 0, best = -1, t = 127;
    for (let i = 0; i < 256; i++) {
      wB += hist[i]; if (!wB) continue;
      const wF = n - wB; if (!wF) break;
      sumB += i * hist[i];
      const mB = sumB / wB, mF = (sum - sumB) / wF, v = wB * wF * (mB - mF) * (mB - mF);
      if (v > best) { best = v; t = i; }
    }
    return t;
  }

  function polyArea(q) {
    let a = 0; for (let i = 0; i < 4; i++) { const p = q[i], r = q[(i + 1) % 4]; a += p[0] * r[1] - r[0] * p[1]; }
    return Math.abs(a) / 2;
  }

  /* Find the bright book/page blob; returns [tl,tr,br,bl] in img pixels or null. */
  function detectQuad(img) {
    const w = img.width, h = img.height, n = w * h;
    const b = boxBlur(toGray(img), w, h, Math.max(3, Math.round(w / 60)));
    const t = otsu(b, n);
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i++) mask[i] = b[i] > t ? 1 : 0;
    const seen = new Uint8Array(n), stack = new Int32Array(n);
    let best = null;
    for (let s = 0; s < n; s++) {
      if (!mask[s] || seen[s]) continue;
      let sp = 0, area = 0; stack[sp++] = s; seen[s] = 1;
      let mnS = 1e9, mxS = -1e9, mnD = 1e9, mxD = -1e9, tl, br, bl, tr;
      while (sp) {
        const p = stack[--sp], x = p % w, y = (p / w) | 0; area++;
        const sm = x + y, df = x - y;
        if (sm < mnS) { mnS = sm; tl = [x, y]; }
        if (sm > mxS) { mxS = sm; br = [x, y]; }
        if (df < mnD) { mnD = df; bl = [x, y]; }
        if (df > mxD) { mxD = df; tr = [x, y]; }
        if (x > 0 && mask[p - 1] && !seen[p - 1]) { seen[p - 1] = 1; stack[sp++] = p - 1; }
        if (x < w - 1 && mask[p + 1] && !seen[p + 1]) { seen[p + 1] = 1; stack[sp++] = p + 1; }
        if (y > 0 && mask[p - w] && !seen[p - w]) { seen[p - w] = 1; stack[sp++] = p - w; }
        if (y < h - 1 && mask[p + w] && !seen[p + w]) { seen[p + w] = 1; stack[sp++] = p + w; }
      }
      const frac = area / n;
      if (frac < 0.12 || frac > 0.95) continue;
      if (!best || area > best.area) best = { area, q: [tl, tr, br, bl] };
    }
    if (!best) return null;
    const pa = polyArea(best.q);
    if (pa <= 0 || best.area / pa < 0.75) return null;
    return best.q;
  }

  function shrinkQuad(q, f) {
    const cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4;
    return q.map(p => [cx + (p[0] - cx) * (1 - f), cy + (p[1] - cy) * (1 - f)]);
  }

  function solveH(from, to) {
    const A = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = from[i], [u, v] = to[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
    }
    for (let c = 0; c < 8; c++) {
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < 8; r++) {
        if (r === c) continue;
        const f = A[r][c] / A[c][c];
        for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
      }
    }
    return A.map((row, i) => row[8] / row[i]);
  }

  function outputSize(q, maxDim) {
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let W = Math.max(d(q[0], q[1]), d(q[3], q[2])), H = Math.max(d(q[0], q[3]), d(q[1], q[2]));
    const s = Math.min(1, maxDim / Math.max(W, H));
    return [Math.max(2, Math.round(W * s)), Math.max(2, Math.round(H * s))];
  }

  function warp(src, sw, sh, quad, W, H) {
    const m = solveH([[0, 0], [W - 1, 0], [W - 1, H - 1], [0, H - 1]], quad);
    const out = new Uint8ClampedArray(W * H * 4);
    let o = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
      const den = m[6] * x + m[7] * y + 1;
      let sx = (m[0] * x + m[1] * y + m[2]) / den, sy = (m[3] * x + m[4] * y + m[5]) / den;
      sx = sx < 0 ? 0 : sx > sw - 1.001 ? sw - 1.001 : sx;
      sy = sy < 0 ? 0 : sy > sh - 1.001 ? sh - 1.001 : sy;
      const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, i = (y0 * sw + x0) * 4;
      const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy, r = sw * 4;
      out[o] = src[i] * a + src[i + 4] * b + src[i + r] * c + src[i + r + 4] * d;
      out[o + 1] = src[i + 1] * a + src[i + 5] * b + src[i + r + 1] * c + src[i + r + 5] * d;
      out[o + 2] = src[i + 2] * a + src[i + 6] * b + src[i + r + 2] * c + src[i + r + 6] * d;
      out[o + 3] = 255;
    }
    return out;
  }

  /* Gutter = darkest column near the middle. */
  function findGutter(px, w, h) {
    const a = Math.floor(w * 0.42), b = Math.ceil(w * 0.58), n = b - a, prof = new Float32Array(n);
    const y0 = Math.floor(h * 0.1), y1 = Math.floor(h * 0.9);
    for (let x = a; x < b; x++) {
      let s = 0, c = 0;
      for (let y = y0; y < y1; y += 3) { const i = (y * w + x) * 4; s += (px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8; c++; }
      prof[x - a] = s / c;
    }
    const sm = boxBlur(prof, n, 1, Math.max(2, Math.round(w * 0.005)));
    let mn = 1e9, mx = -1e9, at = 0;
    for (let i = 0; i < n; i++) { if (sm[i] < mn) { mn = sm[i]; at = i; } if (sm[i] > mx) mx = sm[i]; }
    return mx - mn > 6 ? a + at : Math.floor(w / 2);
  }

  /* Remove shadows / uneven light. mode: color | gray | bw. In place. */
  function enhance(px, w, h, mode) {
    const f = 8, sw = Math.ceil(w / f), sh = Math.ceil(h / f);
    const sum = new Float32Array(sw * sh), cnt = new Uint16Array(sw * sh);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, k = ((y / f) | 0) * sw + ((x / f) | 0);
      sum[k] += (px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8; cnt[k]++;
    }
    let bg = new Float32Array(sw * sh);
    for (let i = 0; i < bg.length; i++) bg[i] = sum[i] / Math.max(1, cnt[i]);
    bg = boxBlur(boxBlur(maxFilter(bg, sw, sh, 6), sw, sh, 3), sw, sh, 3);
    const gain = new Float32Array(w);
    const flat = mode === 'bw' ? new Uint8Array(w * h) : null;
    for (let y = 0; y < h; y++) {
      const fy = Math.min(sh - 1, Math.max(0, (y + 0.5) / f - 0.5)), y0 = fy | 0, y1 = Math.min(sh - 1, y0 + 1), ty = fy - y0;
      for (let x = 0; x < w; x++) {
        const fx = Math.min(sw - 1, Math.max(0, (x + 0.5) / f - 0.5)), x0 = fx | 0, x1 = Math.min(sw - 1, x0 + 1), tx = fx - x0;
        const v = (bg[y0 * sw + x0] * (1 - tx) + bg[y0 * sw + x1] * tx) * (1 - ty) + (bg[y1 * sw + x0] * (1 - tx) + bg[y1 * sw + x1] * tx) * ty;
        gain[x] = Math.min(4, 245 / Math.max(v, 60));
      }
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, g = gain[x];
        if (mode === 'color') { px[i] *= g; px[i + 1] *= g; px[i + 2] *= g; }
        else {
          const Y = Math.min(255, ((px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8) * g);
          if (flat) flat[y * w + x] = Y; else px[i] = px[i + 1] = px[i + 2] = Y;
        }
      }
    }
    if (flat) {
      const t = Math.min(215, otsu(flat, w * h));
      for (let p = 0, i = 0; p < flat.length; p++, i += 4) px[i] = px[i + 1] = px[i + 2] = flat[p] > t ? 255 : 0;
    }
  }

  function crop(px, w, h, x0, x1) {
    const cw = x1 - x0, out = new Uint8ClampedArray(cw * h * 4);
    for (let y = 0; y < h; y++) out.set(px.subarray((y * w + x0) * 4, (y * w + x1) * 4), y * cw * 4);
    return { w: cw, h, buffer: out.buffer };
  }

  /* m: {buffer,w,h,quad(px),layout,mode,rtl,maxDim?} -> [{w,h,buffer}] */
  function process(m) {
    const src = new Uint8ClampedArray(m.buffer);
    const q = shrinkQuad(m.quad, 0.004);
    const [W, H] = outputSize(q, m.maxDim || 4096);
    const px = warp(src, m.w, m.h, q, W, H);
    const gx = m.layout === 'spread' ? findGutter(px, W, H) : 0;
    enhance(px, W, H, m.mode);
    if (m.layout !== 'spread') return [{ w: W, h: H, buffer: px.buffer }];
    const L = crop(px, W, H, 0, gx), R = crop(px, W, H, gx, W);
    return m.rtl ? [R, L] : [L, R];
  }

  /* Minimal PDF writer. pages: [{jpeg: Uint8Array|Blob, w, h}] -> parts for new Blob(parts) */
  function buildPdf(pages, dpi) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let pos = 0;
    const push = x => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); pos += (u.size !== undefined ? u.size : u.length); };
    const n = pages.length;
    push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    offs[1] = pos; push('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
    offs[2] = pos; push('2 0 obj\n<</Type/Pages/Count ' + n + '/Kids[' + pages.map((_, i) => (5 + 3 * i) + ' 0 R').join(' ') + ']>>\nendobj\n');
    pages.forEach((p, i) => {
      const im = 3 + 3 * i, ct = 4 + 3 * i, pg = 5 + 3 * i;
      const pw = (p.w * 72 / dpi).toFixed(2), ph = (p.h * 72 / dpi).toFixed(2);
      const len = p.jpeg.size !== undefined ? p.jpeg.size : p.jpeg.length;
      offs[im] = pos;
      push(im + ' 0 obj\n<</Type/XObject/Subtype/Image/Width ' + p.w + '/Height ' + p.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + len + '>>\nstream\n');
      push(p.jpeg); push('\nendstream\nendobj\n');
      const c = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
      offs[ct] = pos; push(ct + ' 0 obj\n<</Length ' + c.length + '>>\nstream\n' + c + '\nendstream\nendobj\n');
      offs[pg] = pos; push(pg + ' 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + pw + ' ' + ph + ']/Resources<</XObject<</Im0 ' + im + ' 0 R>>>>/Contents ' + ct + ' 0 R>>\nendobj\n');
    });
    const total = 3 + 3 * n, xref = pos;
    let x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<</Size ' + total + '/Root 1 0 R>>\nstartxref\n' + xref + '\n%%EOF');
    return parts;
  }

  const api = { toGray, boxBlur, detectQuad, shrinkQuad, outputSize, warp, findGutter, enhance, process, buildPdf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BookCore = api;
})(typeof self !== 'undefined' ? self : globalThis);
