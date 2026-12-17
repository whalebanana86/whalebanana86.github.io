// 의존성 없는 SVG 다이어그램 생성기: 시퀀스(seq)와 구성도(flow)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** 글자 폭 어림 (한글은 전각) */
export const textWidth = (s, size = 13) =>
  [...String(s)].reduce((w, c) => w + (/[ㄱ-힣、。]/.test(c) ? 0.95 : /[A-Z0-9_]/.test(c) ? 0.66 : c === " " ? 0.28 : 0.55), 0) * size;

export const warnings = [];
const fit = (id, text, size, max) => {
  const w = textWidth(text, size);
  if (w > max) warnings.push(`${id}: "${text}" 약 ${Math.round(w)}px > ${Math.round(max)}px`);
};

export const DIAGRAM_CSS = `
.dg text{font-family:"IBM Plex Sans KR",system-ui,"Apple SD Gothic Neo",sans-serif;font-size:13px;fill:var(--d-text2)}
.dg .b{fill:var(--d-box);stroke:var(--d-line)}
.dg .t{font-weight:600;fill:var(--d-text)}
.dg .s{font-size:11.5px;fill:var(--d-muted)}
.dg .life{stroke:var(--d-line);stroke-dasharray:3 4}
.dg .e{stroke:var(--d-edge);fill:none;stroke-width:1.5}
.dg .ah{fill:var(--d-edge)}
.dg .ok .e,.dg .ok.b{stroke:var(--d-ok)}.dg .ok .ah{fill:var(--d-ok)}.dg .ok text{fill:var(--d-ok)}
.dg .bad .e,.dg .bad.b{stroke:var(--d-bad)}.dg .bad .ah{fill:var(--d-bad)}.dg .bad text{fill:var(--d-bad)}
.dg .key .e,.dg .key.b{stroke:var(--d-key)}.dg .key .ah{fill:var(--d-key)}.dg .key text{fill:var(--d-key)}
.dg .dash{stroke-dasharray:5 4}
.dg .n{fill:var(--d-note);stroke:var(--d-line)}`;

const VARS = `--d-bg:#101214;--d-box:#1a1d21;--d-note:#15181b;--d-line:#3a3f47;--d-edge:#9aa0a8;--d-text:#e8e6e1;--d-text2:#b4b8bf;--d-muted:#8b9098;--d-ok:#6fdc8c;--d-bad:#ff8f87;--d-key:#f0a93b`;

const head = (x, y, dir) => {
  const p = { r: [-8, -4, -8, 4], l: [8, -4, 8, 4], d: [-4, -8, 4, -8], u: [-4, 8, 4, 8] }[dir];
  return `<path class="ah" d="M${x} ${y}l${p[0]} ${p[1]}L${x + p[2]} ${y + p[3]}z"/>`;
};

function wrap(id, d, w, h, body) {
  const inner = `<title>${esc(d.title)}</title><desc>${esc(d.desc)}</desc>${body}`;
  const open = `<svg class="dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"`;
  return { w, h,
    inline: `${open} aria-label="${esc(d.title + ". " + d.desc)}">${inner}</svg>`,
    file: `${open} style="${VARS};background:#101214"><style>${DIAGRAM_CSS}</style>${inner}</svg>\n`,
  };
}

function seq(id, d) {
  const gap = d.gap ?? 200, left = 80, n = d.actors.length, W = left * 2 + gap * (n - 1);
  const x = Object.fromEntries(d.actors.map((a, i) => [a.id, left + i * gap]));
  let y = 66, out = "";
  for (const s of d.steps) {
    const c = s.tone ?? "";
    if (s.note) {
      const [a, b] = [x[s.over[0]], x[s.over.at(-1)]];
      const tw = textWidth(s.note, 13) + 24, w = Math.max(tw, b - a + 60);
      let l = (a + b) / 2 - w / 2; l = Math.max(4, Math.min(l, W - 4 - w));
      fit(id, s.note, 13, W - 32);
      out += `<g class="${c}"><rect class="n ${c ? c + " b" : ""}" x="${l}" y="${y}" width="${w}" height="28"/><text x="${l + w / 2}" y="${y + 18.5}" text-anchor="middle">${esc(s.note)}</text></g>`;
      y += 44; continue;
    }
    const a = x[s.from], b = x[s.to], r = b > a;
    fit(id, s.text, 13, Math.abs(b - a) - 14);
    const ly = y + 20;
    out += `<g class="${c}"><text x="${(a + b) / 2}" y="${ly - 7}" text-anchor="middle">${esc(s.text)}</text><path class="e${s.dash ? " dash" : ""}" d="M${a} ${ly}H${b + (r ? -6 : 6)}"/>${head(b, ly, r ? "r" : "l")}</g>`;
    y += 38;
  }
  const H = y + 12;
  const heads = d.actors.map(a => {
    const w = Math.min(gap - 16, 152); fit(id, a.label, 13, w - 10); if (a.sub) fit(id, a.sub, 11.5, w - 10);
    return `<path class="life" d="M${x[a.id]} 48V${H - 6}"/><rect class="b" x="${x[a.id] - w / 2}" y="4" width="${w}" height="44"/><text class="t" x="${x[a.id]}" y="${a.sub ? 22 : 31}" text-anchor="middle">${esc(a.label)}</text>${a.sub ? `<text class="s" x="${x[a.id]}" y="39" text-anchor="middle">${esc(a.sub)}</text>` : ""}`;
  }).join("");
  return wrap(id, d, W, H, heads + out);
}

function flow(id, d) {
  const bw = d.bw ?? 168, bh = 58, gx = d.gx ?? 72, gy = d.gy ?? 52, m = 6;
  const cols = Math.max(...d.nodes.map(n => n.col)) + 1, rows = Math.max(...d.nodes.map(n => n.row)) + 1;
  const W = m * 2 + cols * bw + (cols - 1) * gx, H = m * 2 + rows * bh + (rows - 1) * gy;
  const pos = Object.fromEntries(d.nodes.map(n => [n.id, { x: m + n.col * (bw + gx), y: m + n.row * (bh + gy) }]));
  const boxes = d.nodes.map(n => {
    const p = pos[n.id]; fit(id, n.label, 13, bw - 10); if (n.sub) fit(id, n.sub, 11.5, bw - 8);
    return `<rect class="b ${n.tone ?? ""}" x="${p.x}" y="${p.y}" width="${bw}" height="${bh}"/><text class="t" x="${p.x + bw / 2}" y="${p.y + (n.sub ? 25 : 34)}" text-anchor="middle">${esc(n.label)}</text>${n.sub ? `<text class="s" x="${p.x + bw / 2}" y="${p.y + 43}" text-anchor="middle">${esc(n.sub)}</text>` : ""}`;
  }).join("");
  const edges = d.edges.map(e => {
    const a = pos[e.from], b = pos[e.to], o = e.off ?? 0, cls = `e${e.dash ? " dash" : ""}`;
    let path, hd, lab = "";
    if (a.y === b.y) {
      const r = b.x > a.x, y = a.y + bh / 2 + o, x1 = r ? a.x + bw : a.x, x2 = r ? b.x : b.x + bw;
      path = `M${x1} ${y}H${x2 + (r ? -6 : 6)}`; hd = head(x2, y, r ? "r" : "l");
      if (e.label) { fit(id, e.label, 11.5, Math.abs(x2 - x1) - 6); lab = `<text class="s" x="${(x1 + x2) / 2}" y="${y + (o > 0 ? 16 : -7)}" text-anchor="middle">${esc(e.label)}</text>`; }
    } else {
      const down = b.y > a.y, x1 = a.x + bw / 2 + o, x2 = b.x + bw / 2 + o, y1 = down ? a.y + bh : a.y, y2 = down ? b.y : b.y + bh, my = (y1 + y2) / 2;
      path = `M${x1} ${y1}V${my}H${x2}V${y2 + (down ? -6 : 6)}`; hd = head(x2, y2, down ? "d" : "u");
      if (e.label) { const s = o < 0; lab = `<text class="s" x="${x2 + (s ? -8 : 8)}" y="${(down ? my + 15 : my - 6)}" text-anchor="${s ? "end" : "start"}">${esc(e.label)}</text>`; }
    }
    return `<g class="${e.tone ?? ""}"><path class="${cls}" d="${path}"/>${hd}${lab}</g>`;
  }).join("");
  return wrap(id, d, W, H, edges + boxes);
}

export const render = (id, d) => (d.type === "seq" ? seq : flow)(id, d);
