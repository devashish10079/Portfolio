import { pullRequests } from "./data.js";

const repositoryDetails = [
  ["apache/trafficserver", "Traffic Server", 0xffad8b],
  ["reactpressjs/reactpress", "ReactPress", 0x89e9ff],
  ["apache/airflow", "Airflow", 0xffa9ed],
  ["OpenAPITools/openapi-generator", "OpenAPI", 0xb9ee88],
  ["Joshtri/chordcraft", "Chordcraft", 0xcfb2ff],
  ["reillywalter/win-dev-doctor", "Win Dev Doctor", 0x83f1df],
  ["omarelshamy25x/shamy-arabic-nlp", "Shamy Arabic NLP", 0x8ea1ff],
  ["Opening-Science/opentwin-synthea", "OpenTwin", 0xf9d187]
];

const repositories = repositoryDetails.map(([repo, short, color]) => ({
  repo, short, color,
  prs: pullRequests.filter((item) => item.repo === repo).sort((a, b) => b.merged.localeCompare(a.merged) || b.id - a.id)
}));

const projects = [
  {
    name: "Pulse", tag: "Full-stack · GitHub analytics",
    description: "Compare up to three GitHub repositories by commit activity, issue-response time, and time to resolution. Inspect dependency graphs and the source excerpts behind Pulse AI’s explanations.",
    detail: "Next.js · React · TypeScript · GitHub REST API",
    links: [["Source on GitHub", "https://github.com/m25devashishmirai/Open-Source"], ["Live demo", "https://open-source-wheat.vercel.app/"]]
  },
  {
    name: "ScanSift", tag: "Applied AI · Document retrieval",
    description: "An OCR pipeline indexes scanned PDFs and links the retrieved passages to their original pages. In a 12-question benchmark, vector retrieval placed the correct page in the top three for nine questions.",
    detail: "Python · PyMuPDF · Tesseract OCR",
    links: [["Source on GitHub", "https://github.com/devashish10079/scansift"]]
  },
  {
    name: "ShopSphere", tag: "Open-source contribution · Cart persistence",
    description: "I implemented authenticated cart endpoints and merged guest and saved carts at sign-in. When a product appears in both carts, the merge keeps the larger quantity.",
    detail: "React · Node.js · Express · MongoDB",
    links: [["Merged pull request #247", "https://github.com/vikas0799/shopsphere/pull/247"]]
  }
];

const deskPages = [
  {
    label: "Laptop", title: "Technical stack",
    paragraphs: ["Languages · C++, TypeScript, JavaScript, Python", "Web and data · React, Next.js, Node.js, Express, Tailwind CSS, MongoDB", "Testing and delivery · GitHub Actions, Playwright, Vitest, CTest"],
    links: [["GitHub · Personal", "https://github.com/devashish10079"], ["GitHub · Mirai", "https://github.com/m25devashishmirai"]]
  },
  {
    label: "Phone", title: "Competitive programming",
    paragraphs: ["From my December 2026 résumé: 122 problems solved on LeetCode, 25 on Codeforces, and 36 on CodeChef."],
    links: [["LeetCode", "https://leetcode.com/u/devashish0711/"], ["Codeforces", "https://codeforces.com/profile/devashish0711"], ["CodeChef", "https://www.codechef.com/users/deep_hogs_92"]]
  },
  {
    label: "Bookshelf", title: "Education",
    paragraphs: ["B.Tech in Artificial Intelligence and Machine Learning, Mirai School of Technology, Ghaziabad.", "Expected graduation in 2029 · First-year CGPA 8.5/10"],
    links: []
  }
];

const zoneNames = { overview: "Workspace overview", galaxy: "PR Galaxy", room: "Server Room", desk: "Dev Desk" };
const zoneKickers = { galaxy: "21 merged PRs · 8 repositories", room: "Selected projects", desk: "Skills · Education · Algorithms" };
const state = { repo: 0, pr: 0, project: 0, desk: 0 };
const overview = document.querySelector("#overview-copy");
const detail = document.querySelector("#detail");
const detailTitle = document.querySelector("#detail-title");
const detailKicker = document.querySelector("#detail-kicker");
const content = document.querySelector("#detail-content");
const viewLabel = document.querySelector("#view-label");
const reset = document.querySelector("#reset-view");
const canvas = document.querySelector("#scene");
const overlay = document.querySelector("#scene-labels");
const controls = document.querySelector("#controls");
const fallback = document.querySelector("#scene-unavailable");
const navLinks = [...document.querySelectorAll("[data-zone]")];
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
let current = "overview";
let world = null;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function linkList(links, className, linkClass) {
  const list = element("div", "", className);
  for (const [label, url] of links) {
    const link = element("a", label, linkClass);
    link.href = url;
    list.append(link);
  }
  return list;
}

function selectField(label, values, selected, controlId, change) {
  const field = element("label", label, "field");
  const select = document.createElement("select");
  select.id = controlId;
  select.replaceChildren(...values.map((value, index) => new Option(value, String(index), false, index === selected)));
  select.addEventListener("change", () => {
    change(Number(select.value));
    document.getElementById(controlId)?.focus({ preventScroll: true });
  });
  field.append(select);
  return field;
}

function tabs(values, selected, type) {
  const group = element("div", "", "secondary-tabs");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", type === "project" ? "Projects" : "Desk objects");
  for (const [index, name] of values.entries()) {
    const button = element("button", name);
    button.type = "button";
    button.id = `${type}-tab-${index}`;
    button.setAttribute("aria-pressed", String(index === selected));
    button.addEventListener("click", () => {
      state[type] = index;
      update();
      document.getElementById(button.id)?.focus({ preventScroll: true });
    });
    group.append(button);
  }
  return group;
}

function contributionPanel() {
  const repository = repositories[state.repo];
  const pr = repository.prs[state.pr];
  content.append(
    selectField("Repository", repositories.map((item) => item.repo), state.repo, "repository-select", (value) => {
      state.repo = value;
      state.pr = 0;
      update();
    }),
    selectField("Merged pull request", repository.prs.map((item) => `#${item.id} · ${item.title}`), state.pr, "pull-request-select", (value) => {
      state.pr = value;
      update();
    }),
    element("p", `#${pr.id} · Merged ${date.format(new Date(pr.merged))}`, "eyebrow"),
    element("h3", pr.title),
    element("p", pr.summary),
    linkList([["View on GitHub", pr.url]], "detail-actions", "button primary")
  );
}

function projectPanel() {
  const project = projects[state.project];
  content.append(
    tabs(projects.map((value) => value.name), state.project, "project"),
    element("p", project.tag, "eyebrow"),
    element("h3", project.name),
    element("p", project.description),
    element("p", project.detail, "eyebrow"),
    linkList(project.links, "detail-actions", "button")
  );
}

function deskPanel() {
  const page = deskPages[state.desk];
  content.append(tabs(deskPages.map((value) => value.label), state.desk, "desk"), element("h3", page.title));
  for (const line of page.paragraphs) {
    const paragraph = element("p", line);
    paragraph.style.marginBottom = "8px";
    content.append(paragraph);
  }
  if (page.links.length) content.append(linkList(page.links, "resource-list"));
}

function update() {
  const onHome = current === "overview";
  viewLabel.textContent = zoneNames[current];
  overview.hidden = !onHome;
  detail.hidden = onHome;
  content.replaceChildren();
  for (const link of navLinks) {
    if (link.dataset.zone === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (!onHome) {
    detailTitle.textContent = zoneNames[current];
    detailKicker.textContent = zoneKickers[current];
    if (current === "galaxy") contributionPanel();
    else if (current === "room") projectPanel();
    else deskPanel();
  }
  world?.set(current, state);
}

function pick(action) {
  if (action.kind === "repo") {
    if (state.repo !== action.index) state.pr = 0;
    state.repo = action.index;
  } else if (action.kind === "pr") {
    state.repo = action.repo;
    state.pr = action.index;
  } else if (action.kind) {
    state[action.kind] = action.index;
  }
  if (current === action.zone) update();
  else location.hash = action.zone;
}

function withoutWebGL() {
  reset.hidden = true;
  canvas.hidden = true;
  overlay.hidden = true;
  controls.hidden = true;
  fallback.hidden = false;
}

function navigate() {
  const hash = location.hash.slice(1);
  current = Object.hasOwn(zoneNames, hash) ? hash : "overview";
  update();
}

window.addEventListener("hashchange", (event) => {
  navigate();
  if (new URL(event.newURL).hash === "#" + current && current !== "overview") detailTitle.focus({ preventScroll: true });
});
navigate();

try {
  const { createWorld } = await import("./world.js");
  world = createWorld({
    canvas,
    container: document.querySelector("#world"),
    overlay,
    repositories,
    onPick: pick,
    onFailure: withoutWebGL,
    motion: matchMedia("(prefers-reduced-motion: reduce)")
  });
  reset.hidden = false;
  reset.addEventListener("click", world.reset);
  world.set(current, state);
} catch {
  withoutWebGL();
}

