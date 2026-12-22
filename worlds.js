// Swipe between projects; the whole scene changes with each one.
(() => {
  const root = document.getElementById("worlds");
  const worlds = [
    ["RuneBound Escape", "#ff7a2f", "ember"],
    ["Stella Astrum", "#a678ff", "star"],
    ["Parkour Rush", "#ff5d73", "petal"],
    ["Kingdom of Influence", "#8fc7ff", "cloud"],
    ["Hell of a Kitchen", "#7fe0a0", "bubble"],
    ["Knight's Adventure", "#ffd34d", "coin"],
  ].map(([title, color, mote]) => ({ ...PROJECTS.find(p => p.title === title), color, mote }));

  const q = s => root.querySelector(s);
  const motes = q(".motes"), dots = q(".dots"), image = q(".world-shot img"), link = q(".world-text a"), more = q(".world-text .more");
  let current = 0, startX = null;

  worlds.forEach((world, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", world.title);
    dot.addEventListener("click", () => show(i, i > current ? 1 : -1));
    dots.append(dot);
  });

  function show(index, direction) {
    current = (index + worlds.length) % worlds.length;
    const world = worlds[current];
    root.style.setProperty("--world", world.color);
    root.style.setProperty("--from", direction * 80 + "px");
    q(".world-bg").style.backgroundImage = `url("${world.img}")`;
    image.src = world.img;
    image.alt = world.title + " screenshot";
    q("h2").textContent = world.title;
    q(".world-desc").textContent = world.text;
    q(".world-tech").textContent = world.tech.join(" · ");
    more.href = "project.html?p=" + slug(world.title);
    link.hidden = !world.links;
    if (world.links) {
      link.textContent = world.links[0][0];
      link.href = world.links[0][1];
    }
    [...dots.children].forEach((d, i) => d.setAttribute("aria-current", String(i === current)));

    motes.className = "motes " + world.mote;
    motes.replaceChildren(...Array.from({ length: 26 }, () => {
      const m = document.createElement("i");
      m.style.cssText = `left:${Math.random() * 100}%;--size:${6 + Math.random() * 16}px;` +
        `--time:${7 + Math.random() * 9}s;--wait:${-Math.random() * 14}s;--drift:${Math.random() * 160 - 80}px`;
      return m;
    }));

    // Restart the entrance animation.
    root.classList.remove("enter");
    void root.offsetWidth;
    root.classList.add("enter");
  }

  q(".prev").addEventListener("click", () => show(current - 1, -1));
  q(".next").addEventListener("click", () => show(current + 1, 1));
  root.addEventListener("pointerdown", e => { startX = e.target.closest("a, button") ? null : e.clientX; });
  addEventListener("pointerup", e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 60) {
      const direction = e.clientX < startX ? 1 : -1;
      show(current + direction, direction);
    }
    startX = null;
  });
  addEventListener("keydown", e => {
    const box = root.getBoundingClientRect();
    if (box.top > innerHeight / 2 || box.bottom < innerHeight / 2) return;
    if (e.key === "ArrowLeft") show(current - 1, -1);
    if (e.key === "ArrowRight") show(current + 1, 1);
  });

  show(0, 1);
})();
