// 내용은 모두 HTML에 있다. 여기서는 편의 기능만 더한다.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// 주소의 #id가 접힌 항목을 가리키면 펼친다
const openTarget = () => {
  const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el instanceof HTMLDetailsElement && !el.open) { el.open = true; el.scrollIntoView(); }
};
addEventListener("hashchange", openTarget);
openTarget();

// 현재 섹션을 메뉴에 표시
const navLinks = $$(".bar nav a[href^='#']");
if (navLinks.length) {
  const secs = navLinks.map(a => document.getElementById(a.hash.slice(1)));
  let cur = -1, queued = false;
  const update = () => {
    queued = false;
    let i = secs.findLastIndex(s => s && s.getBoundingClientRect().top <= 130);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
    i = Math.max(i, 0);
    if (i === cur) return;
    cur = i;
    navLinks.forEach((a, n) => n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    const ul = navLinks[i].closest("ul");
    if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: navLinks[i].offsetLeft - ul.clientWidth / 2 });
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// 전체 목록 필터. 상태는 ?c= 에 남겨 공유와 뒤로 가기가 된다
const filters = $$(".filters button");
if (filters.length) {
  const apply = () => {
    const want = new URLSearchParams(location.search).get("c");
    const c = filters.some(b => b.dataset.c === want) ? want : "all";
    filters.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.c === c)));
    let n = 0;
    $$(".log li").forEach(li => { li.hidden = c !== "all" && li.dataset.c !== c; if (!li.hidden) n++; });
    document.getElementById("count").textContent = `${n}개`;
  };
  filters.forEach(b => b.addEventListener("click", () => {
    history.pushState(null, "", b.dataset.c === "all" ? location.pathname : `?c=${b.dataset.c}`);
    apply();
  }));
  addEventListener("popstate", apply);
  document.querySelector(".filters").hidden = false;
  apply();
}

// 인쇄할 때는 접힌 내용도 모두 펼친다
let closed = [];
addEventListener("beforeprint", () => { closed = $$("details:not([open])"); closed.forEach(d => (d.open = true)); });
addEventListener("afterprint", () => closed.forEach(d => (d.open = false)));
