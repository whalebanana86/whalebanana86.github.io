// data/*.js → 정적 HTML. 실행: node scripts/build.mjs   (검사만: node scripts/build.mjs --check)
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { profile } from "../data/profile.js";
import { experience } from "../data/experience.js";
import { projects } from "../data/projects.js";
import { achievements } from "../data/achievements.js";
import { engineeringDecisions } from "../data/engineering-decisions.js";
import { aiEngineering } from "../data/ai-engineering.js";
import { contact } from "../data/contact.js";
import { diagrams } from "../data/diagrams.js";
import { render, DIAGRAM_CSS, warnings } from "./diagram.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://whalebanana86.github.io/";
const CHECK = process.argv.includes("--check");
const errors = [], out = new Map();

const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const when = (v, f) => (Array.isArray(v) ? v.length : v) ? f(v) : "";
const map = (a, f) => a.map(f).join("");
const CAT = { featured: "대표 프로젝트", ai: "AI 개발 · 검증", products: "제품 · 오픈소스", labs: "기술 연구" };
const BASIS = { recorded: "당시 기록에 남아 있는 대안입니다.", retrospective: "대안은 지금 다시 비교한 것입니다." };
const ordered = Object.keys(CAT).flatMap(c => projects.filter(p => p.category === c).sort((a, b) => a.priority - b.priority));
const byId = Object.fromEntries(projects.map(p => [p.id, p]));
const svgs = Object.fromEntries(Object.entries(diagrams).map(([k, d]) => [k, render(k, d)]));

/* ── 데이터 검사 ── */
if (projects.length !== 19) errors.push(`프로젝트 수 ${projects.length} (19여야 함)`);
if (new Set(projects.map(p => p.id)).size !== projects.length) errors.push("프로젝트 id 중복");
for (const p of projects) {
  if (!CAT[p.category]) errors.push(`${p.id}: category`);
  for (const k of ["title", "kind", "summary", "solved"]) if (!p[k]) errors.push(`${p.id}: ${k} 없음`);
  if (!p.evidence?.note) errors.push(`${p.id}: 근거 없음`);
  if (!p.links?.length) errors.push(`${p.id}: 링크 없음`);
  for (const d of p.diagrams ?? []) if (!diagrams[d]) errors.push(`${p.id}: 다이어그램 ${d} 없음`);
  if (p.image && !existsSync(join(ROOT, webp(p.image)))) errors.push(`${p.id}: 이미지 ${webp(p.image)} 없음`);
  for (const d of p.decisions ?? []) if (d.options.filter(o => o.chosen).length !== 1) errors.push(`${p.id}: "${d.title}" 선택안이 하나가 아님`);
}
for (const d of engineeringDecisions) if (!byId[d.projectId]) errors.push(`결정 ${d.id}: projectId`);
for (const m of aiEngineering.matrix) if (!byId[m.projectId]) errors.push(`AI 표 ${m.name}: projectId`);
for (const r of experience) if (!r.period || !r.organization) errors.push("경력: period와 organization은 필수");
errors.push(...warnings.map(w => "다이어그램 글자 넘침: " + w));

/* ── 조각 ── */
function webp(i) { return i.src.replace("assets/shots/", "assets/img/").replace(".png", ".webp"); }
const ext = l => `<a href="${e(l.href)}">${e(l.label)}</a>`;
const url = (p, b) => `${b}projects/${p.id}/`;
const bul = a => `<ul class="bul">${map(a, x => `<li>${e(x)}</li>`)}</ul>`;
const facts = rows => `<dl class="facts">${map(rows.filter(r => r[1]), ([k, v]) => `<dt>${k}</dt><dd>${e(v)}</dd>`)}</dl>`;
const kv = rows => `<dl class="kv">${map(rows, ([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`)}</dl>`;
const opts = (o, basis) => `<ul class="opts">${map(o, x => `<li><span class="${x.chosen ? "on" : ""}">${e(x.name)}</span><span>${e(x.why)}</span><span class="pick">${x.chosen ? "선택" : ""}</span></li>`)}</ul><p class="basis">${BASIS[basis]}</p>`;
const img = (i, b, eager) => `<img src="${b}${webp(i)}" width="${i.w}" height="${i.h}" alt="${e(i.alt)}"${eager ? "" : ' loading="lazy"'} decoding="async">`;
const kind = p => `<span class="kind${p.kind.startsWith("실무") ? " real" : ""}">${e(p.kind)}</span>`;

function layout({ title, desc, path, base, nav, body, jsonld, noindex }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d0e10">
<meta name="color-scheme" content="dark">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='5' fill='%230d0e10' stroke='%23f0a93b' stroke-width='3'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}css/site.css">
<link rel="stylesheet" href="${base}css/diagram.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n` : ""}</head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="bar"><div class="wrap"><a class="who" href="${base || "./"}">${profile.handle}</a><nav aria-label="주 메뉴"><ul>${map(nav, ([h, t]) => `<li><a href="${h}">${t}</a></li>`)}</ul></nav></div></header>
<main id="main" class="wrap">
${body}
</main>
<footer><div class="wrap">${profile.handle} · 프로젝트마다 근거 수준과 남은 한계를 함께 적었습니다.</div></footer>
<script type="module" src="${base}js/site.js"></script>
</body>
</html>
`;
}

/* ── 홈 ── */
function home() {
  const secs = [];
  const add = (id, label, title, cls, html, intro) => secs.push({ id, label, title, cls, html, intro });

  if (experience.length) add("experience", "경력", "경력", "", map(experience, r => `<article class="lab"><div><h3>${e(r.organization)}</h3><p>${e(r.period)}</p></div><div>${facts([["직무", r.title], ["서비스", r.service], ["팀", r.teamSize], ["담당", r.ownership]])}${when(r.duties, bul)}</div><div>${when(r.decisions, bul)}${when(r.results, bul)}${when(r.collaboration, bul)}</div></article>`));

  const homeDia = { waenji: "waenji-concurrency", rfid: "rfid-ghost-after", vending: "vending-dispense" };
  add("featured", "대표 프로젝트", "대표 프로젝트", "", map(ordered.filter(p => p.category === "featured"), p => `<article class="feat"><div>${kind(p)}<h3><a href="${url(p, "")}">${e(p.title)}</a></h3><p class="sum">${e(p.summary)}</p><p class="solved">${e(p.solved)}</p>${facts([["상태", p.status], ["맡은 일", p.role], ["기술", p.tech.join(", ")], ["근거", p.evidence.note]])}<a class="go" href="${url(p, "")}">문제와 설계 과정 읽기</a></div><figure class="dg-home"><a href="${url(p, "")}" tabindex="-1" aria-hidden="true"><img src="assets/diagrams/${homeDia[p.id]}.svg" alt="" loading="lazy" width="${svgs[homeDia[p.id]].w}" height="${svgs[homeDia[p.id]].h}"></a><figcaption>${e(diagrams[homeDia[p.id]].title)}</figcaption></figure></article>`));

  add("decisions", "기술적 결정", "기술적 결정", "", map(engineeringDecisions, d => `<details class="dec" id="${d.id}"><summary><div><h3>${e(d.title)}</h3><p>${e(d.situation)}</p></div><span class="mark"></span></summary><div class="dec-b"><div><h4>기존 구조</h4><p>${e(d.before)}</p></div><div><h4>선택 기준</h4><p>${e(d.criteria)}</p></div><div class="full"><h4>대안</h4>${opts(d.alternatives, d.basis)}</div><div class="full"><h4>결정</h4><p class="strong">${e(d.decision)}</p></div><div><h4>치른 비용</h4><p>${e(d.tradeoff)}</p></div><div><h4>검증</h4><p>${e(d.validation)}</p></div><div><h4>남은 한계</h4><p>${e(d.limits)}</p></div><div><h4>관련 프로젝트</h4><p><a href="${url(byId[d.projectId], "")}">${e(byId[d.projectId].title)}</a></p></div></div></details>`), "무엇을 골랐고, 그 대신 무엇을 감수했는지 적었습니다.");

  const h = byId["subagent-harness"];
  add("ai", "AI 엔지니어링", "AI 엔지니어링", "c-ai", `<div class="audit"><div>${kind(h)}<h3><a href="${url(h, "")}">${e(h.solved)}</a></h3><p>${e(h.summary)}. 핵심 서비스 3개에 단위 테스트 85개를 추가했습니다.</p></div><figure class="dg-home"><a href="${url(h, "")}" tabindex="-1" aria-hidden="true"><img src="assets/diagrams/harness-pipeline.svg" alt="" loading="lazy" width="${svgs["harness-pipeline"].w}" height="${svgs["harness-pipeline"].h}"></a><figcaption>${e(diagrams["harness-pipeline"].title)}</figcaption></figure></div><table class="tbl"><thead><tr><th scope="col">도구</th><th scope="col">사람이 정한 것</th><th scope="col">AI가 한 것</th><th scope="col">자동 검증</th></tr></thead><tbody>${map(aiEngineering.matrix, m => `<tr><th scope="row"><a href="${url(byId[m.projectId], "")}">${e(m.name)}</a></th><td data-l="사람">${e(m.human)}</td><td data-l="AI">${e(m.ai)}</td><td data-l="검증">${e(m.check)}</td></tr>`)}</tbody></table><p class="note">${e(aiEngineering.disclosure)}</p>`, aiEngineering.principle);

  add("products", "제품", "제품 · 오픈소스", "c-products", map(ordered.filter(p => p.category === "products"), p => `<details class="row"><summary><b>${e(p.title)}</b><span>${e(p.summary)}</span><span class="st">${e(p.status)}</span><span class="mark"></span></summary><div class="row-b"><div><p>${e(p.solved)}</p>${facts([["기술", p.tech.join(", ")], ["한계", p.limitations?.[0]]])}<div class="links"><a href="${url(p, "")}">자세히</a>${map(p.links, ext)}</div></div>${when(p.image, i => `<figure>${img(i, "")}</figure>`)}</div></details>`), "직접 기획해 만든 개인 제품입니다. 왠지는 대표 프로젝트에 있습니다.");

  add("labs", "기술 연구", "기술 연구", "c-labs", map(ordered.filter(p => p.category === "labs"), p => `<article class="lab"><div><h3><a href="${url(p, "")}">${e(p.title)}</a></h3><p>${e(p.tech.join(", "))}</p></div><div><h4>질문</h4><p>${e(p.experiment.question)}</p></div><div><h4>알게 된 것</h4><p>${e(p.experiment.findings[0])}</p></div></article>`), "로컬에서 돌린 학습용 실험입니다. 운영 경험이 아닙니다.");

  add("contact", "연락처", "연락처", "contact", `<div class="links">${ext({ label: "GitHub에서 보기", href: contact.github })}${when(contact.email, m => ext({ label: m, href: "mailto:" + m }))}${when(contact.resume, r => ext({ label: "이력서 내려받기", href: r }))}<a href="projects/">프로젝트 19개 전체 목록</a></div>`);

  const hero = `<section class="hero" id="overview"><p class="prompt" aria-hidden="true">$ git log --graph --author=${profile.handle}</p><div class="hero-top"><div><h1>${e(profile.headline)}</h1><p class="lede">${e(profile.lede)}</p><div class="actions"><a href="#featured">대표 프로젝트 보기</a>${ext({ label: "GitHub", href: contact.github })}${when(contact.resume, r => ext({ label: "이력서", href: r }))}${when(contact.email, m => ext({ label: "이메일", href: "mailto:" + m }))}</div></div>${facts([["직무", profile.role], ["경력", profile.years], ...profile.stack, ["다룬 분야", profile.domains.join(", ")]])}</div><ul class="proof">${map(achievements, a => `<li><a href="${a.href}"><span class="k">${a.type}</span><b>${e(a.title)}</b><p>${e(a.detail)}</p></a></li>`)}</ul></section>`;
  const body = hero + map(secs, (s) => {
    const i = secs.indexOf(s);
    return `\n<section class="sec ${s.cls}${i === 0 ? " first" : ""}${i === secs.length - 1 ? " last" : ""}" id="${s.id}" aria-labelledby="h-${s.id}">${/c-/.test(s.cls) ? '<span class="branch"></span>' : ""}<span class="node"></span><div class="sec-h"><h2 id="h-${s.id}">${s.title}</h2>${when(s.intro, t => `<p>${e(t)}</p>`)}</div>${s.html}</section>`;
  });
  return layout({
    title: `${profile.handle} · ${profile.role}`, desc: profile.headline + ". 대표 프로젝트의 문제, 설계 결정, 남은 한계를 정리했습니다.", path: "", base: "",
    nav: [["#overview", "소개"], ...secs.map(s => ["#" + s.id, s.label])], body,
    jsonld: { "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@type": "Person", name: profile.handle, jobTitle: profile.role, url: SITE, sameAs: [contact.github] } },
  });
}

const subNav = b => [[b + "#featured", "대표 프로젝트"], [b + "#decisions", "기술적 결정"], [b + "#ai", "AI 엔지니어링"], [b + "projects/", "전체 19개"]];

/* ── 상세 ── */
function detail(p) {
  const b = "../../", S = [];
  const add = (id, t, html) => html && S.push([id, t, html]);
  const dia = id => `<figure class="dia"><div class="dia-s" tabindex="0" role="group" aria-label="${e(diagrams[id].title)}">${svgs[id].inline}</div><figcaption><span class="swipe">그림을 옆으로 밀어 볼 수 있습니다</span><b>${e(diagrams[id].title)}</b>${e(diagrams[id].desc)}<br>근거: ${e(diagrams[id].source)}. <a class="zoom" href="${b}assets/diagrams/${id}.svg">그림만 크게 보기</a></figcaption></figure>`;
  if (p.image) add("screen", "화면", `<figure class="shot">${img(p.image, b, !p.problem)}<figcaption>${e(p.image.caption)}</figcaption></figure>`);
  add("problem", "문제", when(p.problem, bul));
  add("constraints", "제약 조건", when(p.constraints, bul));
  if (p.experiment) { const x = p.experiment;
    add("question", "질문", `<p>${e(x.question)}</p>`); add("setup", "환경과 방법", kv([["환경", x.setup], ["방법", x.method]]));
    add("findings", "알게 된 것", bul(x.findings)); add("use", "실무에 쓴다면", `<p>${e(x.use)}</p>`); }
  add("design", "구조", when(p.diagrams, d => map(d, dia)) + when(p.code, c => `<figure class="codeb"><pre tabindex="0"><code>${e(c.body)}</code></pre><figcaption>${e(c.title)} · ${e(c.source)}</figcaption></figure>`));
  add("decisions", "기술적 결정", when(p.decisions, ds => map(ds, d => `<div class="sub"><h3>${e(d.title)}</h3>${opts(d.options, d.basis)}<div class="after">${kv([["치른 비용", d.tradeoff], ["결과", d.result]])}</div></div>`)));
  add("implementation", "구현", when(p.implementation, kv));
  add("failures", "장애와 예외", when(p.failures, f => `<ul class="fail">${map(f, x => `<li><b>${e(x.what)}${x.actual ? ` <span class="real">${x.actual}</span>` : ""}</b><p>${e(x.response)}</p><span class="s s-${x.state}">${x.state}</span></li>`)}</ul>`));
  add("validation", "검증", when(p.validation, kv));
  add("results", "결과", when(p.results, bul));
  add("limits", "남은 한계", when(p.limitations, bul));
  add("ai", "사람과 AI의 역할", when(p.aiContribution, a => `<div class="split"><div><h3>사람</h3>${bul(a.human)}</div><div><h3>AI</h3>${bul(a.ai)}</div><div><h3>자동 검증</h3>${bul(a.checks)}</div></div>${when(a.owner, o => `<p class="after">${e(o)}</p>`)}`));
  const i = ordered.indexOf(p), prev = ordered[i - 1], next = ordered[i + 1];
  const body = `<article class="page c-${p.category}"><p class="crumb"><a href="${b}projects/?c=${p.category}">${CAT[p.category]}</a> · ${e(p.kind)}</p><h1>${e(p.title)}</h1><p class="solved">${e(p.solved)}</p><p class="sum">${e(p.summary)}</p><div class="cols"><div class="doc">${map(S, ([id, t, h]) => `<section id="${id}"><h2>${t}</h2>${h}</section>`)}<nav class="pn" aria-label="다른 프로젝트"><span>${prev ? `이전: <a href="../${prev.id}/">${e(prev.title)}</a>` : ""}</span><span>${next ? `다음: <a href="../${next.id}/">${e(next.title)}</a>` : ""}</span></nav></div><aside class="side" aria-label="프로젝트 정보">${facts([["상태", p.status], ["기간", p.period], ["맡은 일", p.role], ["팀", p.teamSize], ["범위", p.ownership], ["기술", p.tech.join(", ")], ["근거", p.evidence.note]])}<div class="links" style="margin:0">${map(p.links, ext)}</div>${S.length > 4 ? `<nav class="toc" aria-label="이 페이지 목차">${map(S, ([id, t]) => `<a href="#${id}">${t}</a>`)}</nav>` : ""}</aside></div></article>`;
  return layout({ title: `${p.title} · ${profile.handle}`, desc: `${p.summary}. ${p.solved}`, path: `projects/${p.id}/`, base: b, nav: subNav(b), body });
}

function index() {
  const btn = (c, t, n) => `<button type="button" data-c="${c}" aria-pressed="${c === "all"}" class="c-${c}">${c === "all" ? "" : "<i></i>"}${t} ${n}</button>`;
  const body = `<div class="page"><h1>전체 프로젝트 <span id="count">${projects.length}개</span></h1><div class="filters" role="group" aria-label="분류" hidden>${btn("all", "전체", projects.length)}${map(Object.keys(CAT), c => btn(c, CAT[c], projects.filter(p => p.category === c).length))}</div><ul class="log">${map(ordered, p => `<li data-c="${p.category}" class="c-${p.category}"><i></i><a href="${p.id}/">${e(p.title)}</a><span>${e(p.summary)}</span><span class="kind">${e(p.kind)}</span></li>`)}</ul></div>`;
  return layout({ title: `전체 프로젝트 · ${profile.handle}`, desc: "대표 프로젝트, AI 개발과 검증, 개인 제품, 기술 연구 19개 목록.", path: "projects/", base: "../", nav: subNav("../"), body });
}

/* ── 출력 ── */
for (const [k, s] of Object.entries(svgs)) out.set(`assets/diagrams/${k}.svg`, s.file);
out.set("css/diagram.css", `/* scripts/diagram.mjs에서 생성 */${DIAGRAM_CSS}\n`);
out.set("index.html", home());
out.set("projects/index.html", index());
for (const p of projects) out.set(`projects/${p.id}/index.html`, detail(p));
out.set("404.html", layout({ title: "페이지를 찾을 수 없습니다", desc: "없는 주소입니다.", path: "", base: "/", noindex: true, nav: subNav("/"), body: `<div class="page"><h1>페이지를 찾을 수 없습니다</h1><p class="links"><a href="/">처음으로</a><a href="/projects/">전체 프로젝트</a></p></div>` }));
out.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${map(["", "projects/", ...projects.map(p => `projects/${p.id}/`)], u => `<url><loc>${SITE}${u}</loc></url>`)}</urlset>\n`);
out.set(".nojekyll", "");

// 내부 링크와 앵커 검사
const exists = f => out.has(f) || existsSync(join(ROOT, f));
for (const [f, html] of out) {
  if (!f.endsWith(".html") || f === "404.html") continue;
  for (const [, h] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(h)) continue;
    const u = new URL(h, SITE + f.replace(/index\.html$/, ""));
    let t = decodeURIComponent(u.pathname.slice(1)); if (t === "" || t.endsWith("/")) t += "index.html";
    if (!exists(t)) errors.push(`${f}: 깨진 링크 ${h}`);
    else if (u.hash && out.has(t) && !out.get(t).includes(`id="${u.hash.slice(1)}"`)) errors.push(`${f}: 없는 앵커 ${h}`);
  }
  for (const w of [/undefined|NaN|\[object/, /TODO|확인 필요합니다|추후 입력/, /[\w.]+@[\w-]+\.\w+/, /유실 0%|100% 보장|완벽/]) { const m = html.match(w); if (m) errors.push(`${f}: 금지 문구 "${m[0]}"`); }
}
if (errors.length) { console.error(errors.map(x => "✗ " + x).join("\n")); process.exit(1); }
let stale = 0;
for (const [f, c] of out) {
  const path = join(ROOT, f);
  if (existsSync(path) && readFileSync(path, "utf8") === c) continue;
  stale++;
  if (!CHECK) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, c); }
}
if (CHECK && stale) { console.error(`✗ 생성물 ${stale}개가 data와 다릅니다. node scripts/build.mjs를 실행하세요.`); process.exit(1); }
console.log(`✓ 프로젝트 ${projects.length}개, 파일 ${out.size}개 (${CHECK ? "일치" : `변경 ${stale}개`})`);
