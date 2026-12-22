(() => {
  const page = document.getElementById("page");
  const wanted = new URLSearchParams(location.search).get("p");
  const found = PROJECTS.findIndex(p => slug(p.title) === wanted);
  const index = Math.max(found, 0);
  const project = PROJECTS[index];
  const extra = DETAILS[slug(project.title)] || {};

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const picture = (src, cls, alt) => {
    const img = make("img", cls);
    img.src = src;
    img.alt = alt;
    img.onerror = () => img.remove();
    return img;
  };

  document.title = project.title + " | Munendra Choudhary";
  document.documentElement.style.setProperty("--hue", (index * 47 + 220) % 360);
  if (project.img) document.querySelector(".backdrop").style.backgroundImage = `url("${project.img}")`;

  page.append(make("h1", "", project.title), make("p", "summary", project.text));
  const tags = make("ul", "tags");
  project.tech.forEach(t => tags.append(make("li", "", t)));
  page.append(tags);

  const actions = make("div", "actions");
  (project.links || []).forEach(([label, url]) => {
    const a = make("a", "btn", label + " ↗");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    actions.append(a);
  });
  page.append(actions);

  if (project.img) page.append(picture(project.img, "hero-shot", project.title + " screenshot"));
  if (extra.role) page.append(make("h2", "", "My role"), make("p", "", extra.role));
  if (extra.overview) page.append(make("h2", "", "Overview"), make("p", "", extra.overview));
  if (extra.points) {
    const list = make("ul", "points");
    extra.points.forEach(point => list.append(make("li", "", point)));
    page.append(make("h2", "", "What went into it"), list);
  }
  if (extra.challenge) page.append(make("h2", "", "The hard part"), make("p", "", extra.challenge));
  if (extra.takeaway) page.append(make("h2", "", "What I took from it"), make("p", "", extra.takeaway));
  (extra.shots || []).forEach(src => page.append(picture(src, "shot", project.title + " screenshot")));

  const pager = make("nav", "pager");
  [[-1, "← "], [1, ""]].forEach(([step, arrow]) => {
    const other = PROJECTS[(index + step + PROJECTS.length) % PROJECTS.length];
    const a = make("a", "btn ghost", arrow + other.title + (step > 0 ? " →" : ""));
    a.href = "project.html?p=" + slug(other.title);
    pager.append(a);
  });
  page.append(pager);
})();
