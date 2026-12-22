const grid = document.getElementById("projects");

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};

PROJECTS.forEach((p, i) => {
  const card = el("article", "project" + (p.featured ? " featured" : ""));
  card.dataset.cat = p.cat;

  // Generated artwork sits behind every image, so a missing picture still looks intentional.
  const art = el("div", "art");
  art.style.setProperty("--hue", (i * 47 + 220) % 360);
  art.append(el("span", "initial", p.title[0]));
  if (p.img) {
    const img = el("img");
    img.src = p.img;
    img.alt = p.title + " cover art";
    img.loading = "lazy";
    img.onerror = () => img.remove();
    art.append(img);
  }

  const body = el("div", "body");
  body.append(el("h3", "", p.title), el("p", "", p.text));
  const tags = el("ul", "tags");
  p.tech.forEach(t => tags.append(el("li", "", t)));
  body.append(tags);
  (p.links || []).forEach(([label, url]) => {
    const a = el("a", "link", label + " ↗");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    body.append(a);
  });

  const page = "project.html?p=" + slug(p.title);
  const more = el("a", "link more", "Read more →");
  more.href = page;
  body.append(more);
  art.addEventListener("click", () => location.assign(page));

  card.append(art, body);
  grid.append(card);
});

const buttons = document.querySelectorAll("[data-filter]");
buttons.forEach(button => button.addEventListener("click", () => {
  const filter = button.dataset.filter;
  buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  grid.classList.toggle("filtered", filter !== "all");
  grid.querySelectorAll(".project").forEach(card => {
    card.hidden = filter !== "all" && !card.dataset.cat.split(" ").includes(filter);
  });
}));

// Quiet star field behind the page.
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let stars = [];

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  stars = Array.from({ length: Math.floor(innerWidth * innerHeight / 9000) }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.1 + 0.2,
    phase: Math.random() * 6.28,
  }));
  draw(0);
}

function draw(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const s of stars) {
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(s.phase + time / 1800));
    ctx.fillStyle = "#e9e6ff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.28);
    ctx.fill();
  }
}

addEventListener("resize", resize);
resize();
if (!still) requestAnimationFrame(function loop(t) { draw(t); requestAnimationFrame(loop); });

// Fade sections in as they scroll into view.
if (!still && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    reveal.unobserve(entry.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("main h2, .project, .timeline li, .cards article, .skills, .contact p, .contact .actions")
    .forEach((node, i) => {
      node.style.setProperty("--delay", (i % 3) * 0.08 + "s");
      node.classList.add("reveal");
      reveal.observe(node);
    });
}

// Soft light that follows the pointer across a card.
grid.addEventListener("pointermove", event => {
  const card = event.target.closest(".project");
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", event.clientX - box.left + "px");
  card.style.setProperty("--y", event.clientY - box.top + "px");
});

// Underline the section currently on screen.
const navLinks = document.querySelectorAll('.nav a[href^="#"]:not(.logo)');
const spy = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  navLinks.forEach(a => a.classList.toggle("active", a.hash === "#" + entry.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main > section").forEach(section => spy.observe(section));

// Let cards glide to their new places when filtering.
if (!still && document.startViewTransition) {
  document.querySelectorAll(".project").forEach((card, i) => card.style.viewTransitionName = "project-" + i);
  let replaying = false;
  document.querySelector(".filters").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || replaying) return;
    event.stopPropagation();
    document.startViewTransition(() => {
      grid.querySelectorAll(".project").forEach(c => c.classList.add("in"));
      replaying = true;
      button.click();
      replaying = false;
    });
  }, true);
}
