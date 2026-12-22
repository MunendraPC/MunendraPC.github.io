// Cinematic opening: a curved wall of projects you can drag, scroll and click.
(() => {
  const stage = document.querySelector(".stage");
  const ring = document.getElementById("ring");
  const copy = stage.querySelector(".stage-copy");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLUMNS = PROJECTS.length;
  const STEP = 360 / COLUMNS;
  const panels = [];

  // Two rows, the lower one offset so neighbours are never the same project.
  [0, 1].forEach(row => PROJECTS.forEach((_, column) => {
    const index = (column + row * Math.floor(COLUMNS / 2)) % COLUMNS;
    const project = PROJECTS[index];
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.style.setProperty("--hue", (index * 47 + 220) % 360);
    if (project.img) {
      const img = document.createElement("img");
      img.src = project.img;
      img.alt = "";
      img.draggable = false;
      img.onerror = () => img.remove();
      panel.append(img);
    }
    const label = document.createElement("span");
    label.textContent = project.title;
    panel.append(label);
    panel.dataset.index = index;
    ring.append(panel);
    panels.push({ node: panel, row, angle: column * STEP + row * STEP / 2 });
  }));

  let radius = 900, width = 320, height = 200;
  function layout() {
    radius = Math.max(520, Math.min(1000, innerWidth * 0.8));
    width = 2 * radius * Math.tan(Math.PI / COLUMNS) * 0.93;
    height = width * 0.64;
    panels.forEach(p => {
      p.node.style.width = width + "px";
      p.node.style.height = height + "px";
      p.node.style.margin = -height / 2 + "px 0 0 " + -width / 2 + "px";
      p.node.style.transform =
        `rotateY(${p.angle}deg) translate3d(0, ${(p.row - 0.5) * (height + 18)}px, ${-radius}px)`;
    });
  }

  let spin = calm ? 0 : -140;          // starts wound back for the opening sweep
  let target = 0;
  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;
  let dragging = false, lastX = 0, travelled = 0, velocity = 0;

  const progress = () => calm ? 0 :
    Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / (stage.offsetHeight - innerHeight || 1)));

  function frame() {
    requestAnimationFrame(frame);
    if (stage.getBoundingClientRect().bottom < 0) return;

    const p = progress();
    if (!dragging) {
      target += velocity + (calm ? 0 : 0.035);
      velocity *= 0.94;
    }
    spin += (target - spin) * (calm ? 1 : 0.06);
    tiltX += (aimX - tiltX) * 0.05;
    tiltY += (aimY - tiltY) * 0.05;

    const view = spin + p * 150;
    const depth = 420 + p * 260;       // the camera pushes in as you scroll
    ring.style.transform = `translateZ(${depth}px) rotateX(${tiltX}deg) rotateY(${view + tiltY}deg)`;

    panels.forEach(panel => {
      const off = Math.abs(((panel.angle + view) % 360 + 540) % 360 - 180);
      const light = Math.max(0, Math.min(1, (95 - off) / 35));
      panel.node.style.opacity = light;
      panel.node.style.visibility = light ? "visible" : "hidden";
    });

    stage.style.setProperty("--veil", Math.max(0.25, 1 - p * 2));
    copy.style.opacity = Math.max(0, 1 - p * 2.2);
    copy.style.transform = `translateY(${p * -90}px)`;
    copy.style.visibility = p > 0.46 ? "hidden" : "visible";
  }

  stage.addEventListener("pointerdown", e => {
    if (e.target.closest("a, button")) return;
    dragging = true;
    lastX = e.clientX;
    travelled = 0;
    velocity = 0;
  });
  addEventListener("pointermove", e => {
    if (!calm) {
      aimY = (e.clientX / innerWidth - 0.5) * 7;
      aimX = (0.5 - e.clientY / innerHeight) * 5;
    }
    if (!dragging) return;
    const moved = e.clientX - lastX;
    lastX = e.clientX;
    travelled += Math.abs(moved);
    velocity = moved * 0.12;
    target += moved * 0.12;
  });
  addEventListener("pointerup", e => {
    if (!dragging) return;
    dragging = false;
    const panel = e.target.closest?.(".panel");
    if (panel && travelled < 6) openCard(Number(panel.dataset.index));
  });
  addEventListener("pointercancel", () => { dragging = false; });
  addEventListener("keydown", e => {
    if (progress() > 0.5 || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    target += e.key === "ArrowLeft" ? STEP : -STEP;
  });

  function openCard(index) {
    document.querySelector('[data-filter="all"]').click();
    setTimeout(() => {
      const card = document.querySelectorAll("#projects .project")[index];
      card.classList.add("in", "spotlit");
      card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      setTimeout(() => card.classList.remove("spotlit"), 2600);
    }, 60);
  }

  addEventListener("resize", layout);
  layout();
  frame();
})();

(() => {
  const viewer = document.querySelector(".viewer");
  const stage = document.querySelector(".stage");
  const photo = new Image();
  photo.alt = "";
  photo.onload = () => viewer.replaceChildren(photo);   // images/me.png: transparent cut-out
  photo.src = "images/me.png";
  // The cartoon glances toward the pointer.
  addEventListener("pointermove", e => {
    viewer.style.setProperty("--look", (e.clientX / innerWidth - 0.5).toFixed(3));
  }, { passive: true });
  addEventListener("scroll", () => {
    const p = Math.min(1, Math.max(0, scrollY / (stage.offsetHeight - innerHeight || 1)));
    viewer.style.scale = 1 - p * 0.35;
    viewer.style.opacity = 1 - Math.max(0, p - 0.6) * 2.5;
  }, { passive: true });
})();
