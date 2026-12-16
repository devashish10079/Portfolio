import { pullRequests } from "./data.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const hero = document.querySelector(".hero");
hero.addEventListener("pointermove", (event) => {
  if (reduced.matches || !fine.matches) return;
  const area = hero.getBoundingClientRect();
  hero.style.setProperty("--px", `${(area.width / 2 - event.clientX) / 55}px`);
  hero.style.setProperty("--py", `${(area.height / 2 - event.clientY + area.top) / 55}px`);
});
hero.addEventListener("pointerleave", () => {
  hero.style.removeProperty("--px");
  hero.style.removeProperty("--py");
});

const repositoryData = [
  ["apache/trafficserver", "Traffic Server", "#efa465", -2.62, -.82, .26, .42],
  ["reactpressjs/reactpress", "ReactPress", "#72cced", -.84, 1.48, -.6, .31],
  ["apache/airflow", "Airflow", "#e191c2", 1.58, 1.44, -.24, .35],
  ["OpenAPITools/openapi-generator", "OpenAPI Generator", "#a7d38b", 2.76, -.42, .13, .29],
  ["Joshtri/chordcraft", "Chordcraft", "#c5a1ec", 1.57, -1.55, -.3, .21],
  ["reillywalter/win-dev-doctor", "Win Dev Doctor", "#6ddbc8", -.32, -1.58, .32, .23],
  ["omarelshamy25x/shamy-arabic-nlp", "Shamy Arabic NLP", "#88a2e6", -2.8, .94, -.69, .24],
  ["Opening-Science/opentwin-synthea", "OpenTwin Synthea", "#e1bb73", .32, .05, .5, .27]
];

const map = document.querySelector("#space");
const canvas = document.querySelector("#orbit");
const ctx = canvas.getContext("2d");
const points = document.querySelector("#points");
const repositorySelect = document.querySelector("#repo");
const prSelect = document.querySelector("#pr");
const prLink = document.querySelector("#pr-link");
const repoCount = document.querySelector("#repo-count");
const meta = document.querySelector("#pr-meta");
const title = document.querySelector("#pr-title");
const summary = document.querySelector("#pr-summary");
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

function makeControl(label, className, activate) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "object-control " + className;
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", "false");
  const text = document.createElement("span");
  text.textContent = label;
  button.append(text);
  button.addEventListener("click", activate);
  return button;
}

const repositories = repositoryData.map(([repo, label, color, x, y, z, radius], index) => {
  const prs = pullRequests.filter((item) => item.repo === repo).sort((a, b) => b.id - a.id);
  const control = makeControl(label, "planet", () => chooseRepository(index));
  repositorySelect.add(new Option(repo, String(index)));
  return { repo, label, color, x, y, z, radius, prs, control };
});
if (ctx) points.append(...repositories.map((item) => item.control));

const initial = { yaw: -.06, pitch: -.13, zoom: 1 };
let camera = { ...initial };
let selectedRepo = 0;
let selectedPR = 0;
let moons = [];
let frame = 0;
let lastTime = 0;
let orbitalTime = 0;
let mapVisible = false;
let drag = null;
let hover = false;
let width = 0;
let height = 0;

function chooseRepository(index) {
  selectedRepo = index;
  repositorySelect.value = String(index);
  const repo = repositories[index];
  prSelect.replaceChildren(...repo.prs.map((item, i) => new Option(`#${item.id} · ${item.title}`, String(i))));
  for (const button of points.querySelectorAll(".moon")) button.remove();
  moons = repo.prs.map((item, i) => makeControl(`PR #${item.id}`, "moon", () => choosePR(i)));
  if (ctx) points.append(...moons);
  repoCount.textContent = `${repo.prs.length} merged`;
  for (const [position, item] of repositories.entries()) item.control.setAttribute("aria-pressed", String(position === index));
  choosePR(0);
}

function choosePR(index) {
  const item = repositories[selectedRepo].prs[index];
  selectedPR = index;
  prSelect.value = String(index);
  meta.textContent = `#${item.id} · Merged ${dateFormat.format(new Date(item.merged))}`;
  title.textContent = item.title;
  summary.textContent = item.summary;
  prLink.href = item.url;
  for (const [position, moon] of moons.entries()) moon.setAttribute("aria-pressed", String(position === index));
  render();
}

function project(x, y, z) {
  const cosine = Math.cos(camera.yaw), sine = Math.sin(camera.yaw);
  const px = x * cosine + z * sine;
  const rz = z * cosine - x * sine;
  const py = y * Math.cos(camera.pitch) - rz * Math.sin(camera.pitch);
  const depth = y * Math.sin(camera.pitch) + rz * Math.cos(camera.pitch);
  const scale = Math.min(width / 7.65, height / 5.1) * camera.zoom * 9 / (9 - depth);
  return { x: width / 2 + px * scale, y: height / 2 - py * scale, scale, depth };
}

function circle(x, y, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function place(button, at, diameter) {
  const size = Math.max(30, diameter);
  button.style.width = `${size}px`;
  button.style.height = `${size}px`;
  button.style.transform = `translate(${at.x - size / 2}px,${at.y - size / 2}px)`;
  button.style.zIndex = String(Math.round(30 + at.depth * 5));
  button.hidden = at.x < 12 || at.x > width - 12 || at.y < 12 || at.y > height - 43;
}

const stars = Array.from({ length: 146 }, (_, i) => [(i * .703684 + .19) % 1, (i * .382765 + .04) % 1, i % 7]);
function drawPlanet(at, body, active) {
  const radius = body.radius * at.scale;
  const halo = ctx.createRadialGradient(at.x, at.y, radius * .8, at.x, at.y, radius * 1.8);
  halo.addColorStop(0, body.color + "5e");
  halo.addColorStop(1, body.color + "00");
  circle(at.x, at.y, radius * 1.8, halo);
  const material = ctx.createRadialGradient(at.x - radius * .46, at.y - radius * .49, radius * .04, at.x + radius * .16, at.y + radius * .32, radius * 1.31);
  material.addColorStop(0, "#f5e9df");
  material.addColorStop(.42, body.color);
  material.addColorStop(.92, "#121829");
  material.addColorStop(1, "#0a0e18");
  circle(at.x, at.y, radius, material);

  ctx.save();
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#ffffff1e";
  for (let i = -5; i < 6; i++) {
    const line = at.y + i * radius / 5.6;
    ctx.beginPath();
    ctx.moveTo(at.x - radius, line - radius * .36);
    ctx.quadraticCurveTo(at.x, line + radius * .24, at.x + radius, line + radius * .15);
    ctx.stroke();
  }
  ctx.restore();

  if (active) {
    ctx.strokeStyle = "#f5c69075";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(at.x, at.y, radius * 1.55, radius * .31, -.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  place(body.control, at, radius * 2 + 4);
}

function render() {
  if (!ctx || !width || !height) return;
  ctx.clearRect(0, 0, width, height);
  for (const [x, y, opacity] of stars) {
    circle(x * width, y * height, opacity === 6 ? 1.15 : .55, `rgba(220,225,249,${.2 + opacity * .065})`);
  }
  const selected = repositories[selectedRepo];
  const moonRadius = selected.radius + (selected.prs.length > 3 ? .55 : .37);
  function orbit(angle) {
    return project(selected.x + Math.cos(angle) * moonRadius, selected.y + Math.sin(angle) * moonRadius * .78, selected.z + Math.sin(angle) * .53);
  }
  ctx.strokeStyle = "#eabf8278";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const at = orbit(i / 64 * Math.PI * 2);
    if (i === 0) ctx.moveTo(at.x, at.y);
    else ctx.lineTo(at.x, at.y);
  }
  ctx.stroke();

  const bodies = repositories.map((body, index) => ({
    at: project(body.x, body.y, body.z), draw: (at) => drawPlanet(at, body, index === selectedRepo)
  }));
  for (const [index, moon] of moons.entries()) {
    const at = orbit(orbitalTime + index / moons.length * Math.PI * 2 + .3);
    bodies.push({ at, draw: (position) => {
      circle(position.x, position.y, index === selectedPR ? 7 : 4, index === selectedPR ? "#ffe0a7" : "#d8bb91");
      place(moon, position, 29);
      moon.style.zIndex = String(60 + index);
    } });
  }
  bodies.sort((a, b) => a.at.depth - b.at.depth);
  for (const { at, draw } of bodies) draw(at);
}

function schedule() {
  if (!frame && ctx && mapVisible && !document.hidden && !reduced.matches && !drag && !hover && !map.contains(document.activeElement)) {
    frame = requestAnimationFrame(animate);
  }
}

function animate(now) {
  frame = 0;
  if (lastTime) orbitalTime += Math.min(now - lastTime, 33) * .00014;
  lastTime = now;
  render();
  schedule();
}

function pause() {
  cancelAnimationFrame(frame);
  frame = 0;
  lastTime = 0;
}

function rotate(x, y) {
  camera.yaw = Math.min(1.04, Math.max(-1.04, camera.yaw + x));
  camera.pitch = Math.min(.56, Math.max(-.59, camera.pitch + y));
  render();
}

function zoom(amount) {
  camera.zoom = Math.min(1.43, Math.max(.78, camera.zoom + amount));
  document.querySelector("#zoom-in").disabled = camera.zoom === 1.43;
  document.querySelector("#zoom-out").disabled = camera.zoom === .78;
  render();
}

repositorySelect.addEventListener("change", () => chooseRepository(Number(repositorySelect.value)));
prSelect.addEventListener("change", () => choosePR(Number(prSelect.value)));
chooseRepository(0);

if (ctx) {
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  }).observe(map);

  new IntersectionObserver(([entry]) => {
    mapVisible = entry.isIntersecting;
    if (mapVisible) schedule();
    else pause();
  }).observe(map);

  map.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      hover = true;
      pause();
    }
  });
  map.addEventListener("pointerleave", () => { hover = false; schedule(); });
  map.addEventListener("focusin", pause);
  map.addEventListener("focusout", (event) => {
    if (!map.contains(event.relatedTarget)) requestAnimationFrame(schedule);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else schedule(); });
  reduced.addEventListener("change", () => { if (reduced.matches) pause(); else schedule(); });

  canvas.addEventListener("pointerdown", (event) => {
    if (drag || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    pause();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return;
    rotate((event.clientX - drag.x) * .005, (event.clientY - drag.y) * .005);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  canvas.addEventListener("lostpointercapture", (event) => {
    if (event.pointerId !== drag?.id) return;
    drag = null;
    schedule();
  });
  canvas.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.09], ArrowDown: [0, .09] };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    rotate(...steps[event.key]);
  });
  document.querySelector("#zoom-out").addEventListener("click", () => zoom(-.15));
  document.querySelector("#zoom-in").addEventListener("click", () => zoom(.15));
  document.querySelector("#reset").addEventListener("click", () => {
    camera = { ...initial };
    orbitalTime = 0;
    zoom(0);
  });
} else {
  canvas.hidden = true;
  document.querySelector(".space-controls").hidden = true;
  document.querySelector("#map-help").textContent = "Use the repository and pull request menus to explore.";
}

const projectData = [
  {
    name: "Pulse", label: "Full-stack · GitHub analytics",
    text: "Compare up to three GitHub repositories by commit activity, issue response and resolution times. Explore how files connect, then inspect the source excerpts behind Pulse AI’s explanations.",
    points: ["Combines duplicate API requests and reuses responses with HTTP ETags.", "Builds dependency graphs from imports and project manifests."],
    stack: "Next.js · React · TypeScript · Gemini", source: "https://github.com/m25devashishmirai/Open-Source", demo: "https://open-source-wheat.vercel.app/"
  },
  {
    name: "ScanSift", label: "Applied AI · Search over scanned PDFs",
    text: "An OCR and retrieval pipeline that turns scanned PDFs into searchable passages and links results to their source pages.",
    points: ["Indexed 420 passages across 26 scanned pages.", "Vector retrieval found the correct page in the top three for 9 of 12 answerable benchmark questions. Both retrieval modes abstained on all three out-of-scope questions."],
    stack: "Python · PyMuPDF · Tesseract OCR", source: "https://github.com/devashish10079/scansift"
  },
  {
    name: "ShopSphere", label: "Open-source contribution · Cart persistence",
    text: "Implemented authenticated cart endpoints and the merge between guest and saved carts when a shopper signs in.",
    points: ["Retains the larger quantity when the same product is present in both carts.", "The merged pull request documents the backend and frontend changes."],
    stack: "React · Node.js · Express · MongoDB", source: "https://github.com/vikas0799/shopsphere/pull/247", sourceText: "View merged PR"
  }
];
const rackButtons = [...document.querySelectorAll("[data-rack]")];
const rackScene = document.querySelector("#room-scene");
const rackName = document.querySelector("#rack-name");
const rackLabel = document.querySelector("#rack-label");
const rackDescription = document.querySelector("#rack-copy");
const rackPoints = document.querySelector("#rack-points");
const rackStack = document.querySelector("#rack-stack");
const rackSource = document.querySelector("#rack-source");
const rackDemo = document.querySelector("#rack-demo");
let manualRack = false;
let activeRack = 0;
let roomFrame = 0;

function showRack(index) {
  const project = projectData[index];
  activeRack = index;
  rackScene.dataset.active = String(index);
  rackButtons.forEach((button, position) => button.setAttribute("aria-pressed", String(position === index)));
  rackName.textContent = project.name;
  rackLabel.textContent = project.label;
  rackDescription.textContent = project.text;
  rackPoints.replaceChildren(...project.points.map((point) => {
    const item = document.createElement("li");
    item.textContent = point;
    return item;
  }));
  rackStack.textContent = project.stack;
  rackSource.href = project.source;
  rackSource.firstChild.textContent = (project.sourceText ?? "View source") + " ";
  rackDemo.hidden = !project.demo;
  if (project.demo) rackDemo.href = project.demo;
}

rackButtons.forEach((button, index) => button.addEventListener("click", () => {
  manualRack = true;
  showRack(index);
}));

window.addEventListener("scroll", () => {
  if (roomFrame || manualRack || reduced.matches) return;
  roomFrame = requestAnimationFrame(() => {
    roomFrame = 0;
    const bounds = rackScene.getBoundingClientRect();
    const progress = (innerHeight * .81 - bounds.top) / Math.min(bounds.height, innerHeight * .62);
    if (progress < 0 || progress > 1) return;
    const index = Math.min(projectData.length - 1, Math.floor(progress * projectData.length));
    if (index !== activeRack) showRack(index);
  });
}, { passive: true });

const deskButtons = [...document.querySelectorAll("[data-desk]")];
const deskPanels = [...document.querySelectorAll("[data-pane]")];
for (const button of deskButtons) {
  button.addEventListener("click", () => {
    for (const option of deskButtons) option.setAttribute("aria-pressed", String(option === button));
    for (const panel of deskPanels) panel.hidden = panel.dataset.pane !== button.dataset.desk;
  });
}
