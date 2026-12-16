import * as THREE from "three";

const palette = { black: 0x171e2c, slate: 0x303e58, trim: 0x52627b, mint: 0xc8f991, gold: 0xffbd73, lilac: 0xb49aff };
const stations = {
  galaxy: new THREE.Vector3(-4.55, 0, -1.8),
  room: new THREE.Vector3(3.65, 0, -2.25),
  desk: new THREE.Vector3(.35, 0, 3.9)
};
const materialCache = new Map();

function finish(color, glow = 0) {
  const key = `${color}:${glow}`;
  if (!materialCache.has(key)) {
    materialCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: .62, emissive: color, emissiveIntensity: glow }));
  }
  return materialCache.get(key);
}

function block(parent, width, height, depth, x, y, z, surface, cast = true) {
  const item = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), surface);
  item.position.set(x, y, z);
  item.castShadow = cast;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function cylinder(parent, top, bottom, height, x, y, z, surface, sides = 32) {
  const item = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, sides), surface);
  item.position.set(x, y, z);
  item.castShadow = true;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function sphere(parent, radius, x, y, z, surface) {
  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 18), surface);
  body.position.set(x, y, z);
  parent.add(body);
  return body;
}

function ring(parent, radius, x, y, z, color, offset = 0) {
  const points = Array.from({ length: 80 }, (_, index) => {
    const angle = index / 80 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
  const orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({
    color, transparent: true, opacity: .58
  }));
  orbit.position.set(x, y, z);
  orbit.rotation.z = offset;
  parent.add(orbit);
  return orbit;
}

function screenSurface(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finish(0x445566);
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: texture });
}

function platform(parent, width, depth, color, round = false) {
  if (round) {
    cylinder(parent, width / 2, width / 2, .31, 0, .08, 0, finish(0x131a29), 72);
    cylinder(parent, width / 2 - .03, width / 2 - .03, .05, 0, .258, 0, finish(color, .44), 72);
    cylinder(parent, width / 2 - .11, width / 2 - .11, .052, 0, .302, 0, finish(0x293653), 72);
    return;
  }
  block(parent, width, .31, depth, 0, .08, 0, finish(0x131a29));
  block(parent, width - .025, .045, depth - .025, 0, .25, 0, finish(color, .25));
  block(parent, width - .19, .052, depth - .19, 0, .291, 0, finish(0x293653));
  for (const direction of [-1, 1]) {
    for (const end of [-1, 1]) {
      block(parent, .22, .035, .08, direction * (width / 2 - .24), .336, end * (depth / 2 - .21), finish(color, .56));
    }
  }
}

function makeGalaxy(group, repositories, register) {
  platform(group, 6.1, 6.1, palette.lilac, true);
  const gold = finish(0xffc68e, .61);
  const star = sphere(group, .47, 0, 1.55, 0, gold);
  star.scale.y = 1.09;
  ring(group, .72, 0, 1.55, 0, 0xffcfad, .53);
  const light = new THREE.PointLight(0xffa96c, 11, 5, 1.8);
  light.position.set(0, 1.65, 0);
  group.add(light);
  for (const radius of [1.19, 1.8, 2.36, 2.83]) ring(group, radius, 0, .337, 0, 0x8a77c2);

  const positions = [[-1.65, .60], [1.2, 1.3], [-.35, -2.1], [2.14, -.90], [-1.95, -1.46], [2.45, .66], [-.1, 2.37], [.93, -1.2]];
  const visuals = repositories.map((repository, index) => {
    const [x, z] = positions[index];
    const y = index === 0 ? 1.51 : 1.13 + (index % 3) * .19;
    const radius = index === 0 ? .49 : .25 + (index % 3) * .045;
    const node = new THREE.Group();
    node.position.set(x, y, z);
    group.add(node);
    const surface = new THREE.MeshStandardMaterial({ color: repository.color, roughness: .53, emissive: repository.color, emissiveIntensity: .1 });
    const planet = sphere(node, radius, 0, 0, 0, surface);
    register(planet, { zone: "galaxy", kind: "repo", index });
    const orbit = ring(node, radius + .25, 0, 0, 0, repository.color, .30);
    const halo = ring(node, radius + .10, 0, .02, 0, 0xe5d6ff, .74);
    const anchor = new THREE.Object3D();
    anchor.position.set(0, radius + .30, 0);
    node.add(anchor);
    const moons = repository.prs.map((pr, prIndex) => {
      const moon = sphere(node, .068, 0, 0, 0, new THREE.MeshStandardMaterial({
        color: 0xffd5a3, emissive: 0xffc586, emissiveIntensity: .2, roughness: .55
      }));
      register(moon, { zone: "galaxy", kind: "pr", index: prIndex, repo: index });
      return moon;
    });
    const pedestal = cylinder(group, .105, .105, y - .37, x, (y + .34) / 2, z, finish(0x44486c), 8);
    pedestal.castShadow = false;
    cylinder(group, .18, .21, .05, x, .355, z, finish(repository.color, .2), 20);
    return { anchor, planet, orbit, halo, radius, moons, surface, node, repository };
  });

  return {
    labels: visuals.map((item, index) => ({ id: index, text: item.repository.short, anchor: item.anchor })),
    tick(time, repo, selectedPR) {
      for (const [index, visual] of visuals.entries()) {
        const active = repo === index;
        visual.surface.emissiveIntensity = active ? .36 : .08;
        visual.halo.visible = active;
        visual.orbit.material.opacity = active ? .8 : .28;
        for (const [prIndex, moon] of visual.moons.entries()) {
          const angle = prIndex / visual.moons.length * Math.PI * 2 + time * .18 + index * .7;
          const distance = visual.radius + .25;
          moon.position.set(Math.cos(angle) * distance * .955, Math.cos(angle) * distance * .296, Math.sin(angle) * distance);
          const selected = active && selectedPR === prIndex;
          moon.scale.setScalar(selected ? 1.65 : 1);
          moon.material.emissiveIntensity = selected ? .85 : active ? .42 : .18;
        }
      }
    }
  };
}

function makeRoom(group, register) {
  platform(group, 6.0, 4.65, palette.mint);
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 9; column++) {
      block(group, .60, .022, .62, -2.45 + column * .61, .327, -.94 + row * .63, finish((row + column) % 2 === 0 ? 0x36465d : 0x304057), false);
    }
  }
  block(group, 5.7, 2.95, .11, 0, 1.78, -2.03, finish(0x354157));
  block(group, 5.62, .05, .055, 0, 2.89, -1.95, finish(0x92caec, .52));
  for (let column = 0; column < 17; column++) {
    block(group, .024, 2.18, .045, -2.63 + column * .33, 1.52, -1.954, finish(0x4b5a73), false);
  }
  const rackNames = ["Pulse", "ScanSift", "ShopSphere"];
  const colors = [palette.mint, palette.lilac, palette.gold];
  const visuals = rackNames.map((name, index) => {
    const rack = new THREE.Group();
    rack.position.set((index - 1) * 1.71, 0, -.61);
    group.add(rack);
    const light = new THREE.MeshStandardMaterial({ color: colors[index], emissive: colors[index], emissiveIntensity: .56 });
    const body = block(rack, 1.34, 2.55, 1.44, 0, 1.65, 0, finish(0x121a29));
    register(body, { zone: "room", kind: "project", index });
    for (const side of [-1, 1]) {
      block(rack, .07, 2.56, .075, side * .615, 1.65, .745, finish(0x697c96));
      block(rack, .035, 2.43, .035, side * .55, 1.65, .763, light, false);
    }
    block(rack, 1.20, .13, .13, 0, 2.82, .74, finish(0x697c96));
    for (let row = 0; row < 8; row++) {
      const y = .57 + row * .28;
      block(rack, 1.02, .21, .08, 0, y, .75, finish(row % 2 ? 0x3a4a65 : 0x2c3951));
      block(rack, .37, .025, .015, -.19, y + .045, .80, finish(0x879ab4), false);
      block(rack, .025, .036, .02, .35, y + .018, .81, light, false);
    }
    const anchor = new THREE.Object3D();
    anchor.position.set(0, 3.29, .48);
    rack.add(anchor);
    return { id: index, text: name, anchor, light };
  });
  return { labels: visuals, tick(index) { for (const rack of visuals) rack.light.emissiveIntensity = rack.id === index ? 1.25 : .22; } };
}

function makeDesk(group, register) {
  platform(group, 6.4, 4.35, palette.gold);
  const wood = finish(0x8e593f);
  const edge = finish(0xc5885d);
  block(group, 3.66, .16, 1.34, -.76, 1.56, -.12, wood);
  block(group, 3.71, .065, 1.38, -.76, 1.663, -.12, edge);
  for (const x of [-2.38, .83]) {
    for (const z of [-.62, .37]) block(group, .12, 1.15, .12, x, .92, z, finish(0x313b55));
  }
  block(group, 2.56, .021, .80, -.84, 1.704, .06, finish(0x354361));
  const laptop = new THREE.Group();
  laptop.position.set(-.82, 1.73, -.05);
  group.add(laptop);
  const keyboard = block(laptop, 1.24, .065, .82, 0, .02, 0, finish(0x7889a2));
  register(keyboard, { zone: "desk", kind: "desk", index: 0 });
  for (let row = 0; row < 4; row++) for (let col = 0; col < 11; col++) {
    block(laptop, .071, .015, .047, -.47 + col * .093, .061, -.25 + row * .075, finish(0x253147), false);
  }
  block(laptop, .38, .008, .23, 0, .055, .25, finish(0x586b87), false);
  const screen = new THREE.Group();
  screen.position.set(0, .09, -.39);
  screen.rotation.x = -.21;
  laptop.add(screen);
  const displayFrame = block(screen, 1.26, .80, .067, 0, .38, 0, finish(0x53657e));
  register(displayFrame, { zone: "desk", kind: "desk", index: 0 });
  const pixelDisplay = screenSurface((ctx) => {
    ctx.fillStyle = "#101b33";
    ctx.fillRect(0, 0, 384, 256);
    ctx.fillStyle = "#263b60";
    ctx.fillRect(0, 0, 384, 35);
    ctx.fillStyle = "#d3f397";
    ctx.font = "bold 18px monospace";
    ctx.fillText("devashish / stack", 22, 25);
    const colors = ["#bd9aff", "#80cce5", "#d3f397", "#f5b978"];
    for (let line = 0; line < 8; line++) {
      const left = 24 + line % 3 * 13;
      ctx.fillStyle = colors[line % colors.length];
      ctx.fillRect(left, 57 + line * 22, 62 + line % 4 * 35, 5);
      ctx.fillStyle = "#627da3";
      ctx.fillRect(left + 76 + line % 4 * 35, 57 + line * 22, 68, 5);
    }
  });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.14, .68), pixelDisplay);
  screenPlane.position.set(0, .38, .035);
  screen.add(screenPlane);
  register(screenPlane, { zone: "desk", kind: "desk", index: 0 });

  const phone = new THREE.Group();
  phone.position.set(-1.92, 1.90, .27);
  phone.rotation.x = -.39;
  phone.rotation.y = .22;
  group.add(phone);
  const phoneCase = block(phone, .29, .48, .07, 0, 0, 0, finish(0x1b2947));
  register(phoneCase, { zone: "desk", kind: "desk", index: 1 });
  const phonePanel = block(phone, .24, .404, .010, 0, .006, .04, finish(0x519fb1, .29), false);
  register(phonePanel, { zone: "desk", kind: "desk", index: 1 });
  for (let row = 0; row < 3; row++) {
    block(phone, .155, .031, .008, 0, .10 - row * .11, .049, finish(row === 1 ? palette.lilac : palette.mint, .4), false);
  }

  const bookshelf = new THREE.Group();
  bookshelf.position.set(2.0, 0, -.26);
  group.add(bookshelf);
  const bookBack = block(bookshelf, 1.61, 2.53, .13, 0, 1.59, -.26, wood);
  register(bookBack, { zone: "desk", kind: "desk", index: 2 });
  for (const side of [-1, 1]) block(bookshelf, .11, 2.52, .63, side * .78, 1.60, 0, edge);
  const spines = [0xe3bd85, 0xb196e0, 0x689392, 0xc47f6b, 0x92a3ce, 0x6682a0];
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = .36 + shelf * .81;
    block(bookshelf, 1.68, .10, .65, 0, y, 0, edge);
    if (shelf === 3) break;
    for (let index = 0; index < 6; index++) {
      const tall = .40 + ((shelf + index * 2) % 5) * .053;
      const book = block(bookshelf, .17, tall, .33, -.59 + index * .223, y + .05 + tall * .5, .095, finish(spines[(index + shelf) % spines.length]));
      register(book, { zone: "desk", kind: "desk", index: 2 });
      block(bookshelf, .103, .022, .012, book.position.x, y + .19, .266, finish(0xe8cbb2), false);
    }
  }

  cylinder(group, .15, .19, .016, .52, 1.71, -.32, finish(0x203047));
  cylinder(group, .028, .035, .65, .52, 2.03, -.32, finish(0x7188a5));
  const shade = cylinder(group, .09, .22, .22, .52, 2.37, -.32, finish(0xd3a16b, .12));
  shade.rotation.z = -.19;
  const deskLight = new THREE.PointLight(0xffc989, 7, 2.45, 2);
  deskLight.position.set(.52, 2.29, -.25);
  group.add(deskLight);

  const chair = new THREE.Group();
  chair.position.set(-.72, 0, 1.14);
  group.add(chair);
  const seat = finish(0x537281);
  cylinder(chair, .06, .085, .48, 0, .57, 0, finish(0x58677b), 12);
  block(chair, .82, .14, .77, 0, .86, 0, seat);
  block(chair, .78, .63, .12, 0, 1.22, .34, seat);
  for (const x of [-.27, .27]) block(chair, .13, .075, .61, x, .34, 0, finish(0x334054));

  const anchors = [[-.84, 2.84, -.48], [-2.10, 2.35, .29], [2.04, 3.15, -.20]];
  return anchors.map(([x, y, z], id) => {
    const anchor = new THREE.Object3D();
    anchor.position.set(x, y, z);
    group.add(anchor);
    return { id, text: ["Laptop", "Phone", "Bookshelf"][id], anchor };
  });
}

export function createWorld({ canvas, container, overlay, repositories, onPick, onFailure, motion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: Math.min(devicePixelRatio || 1, 2) < 1.8, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.31;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b2132);
  scene.fog = new THREE.FogExp2(0x1b2132, .029);
  const camera = new THREE.PerspectiveCamera(39, 1, .1, 88);
  const target = new THREE.Vector3(.1, .7, .4);
  const goal = target.clone();
  const desired = new THREE.Spherical(22.6, .98, .30);
  const view = desired.clone();

  scene.add(new THREE.HemisphereLight(0xd9e4ff, 0x555068, 2.01));
  const sun = new THREE.DirectionalLight(0xfbf3de, 2.8);
  sun.position.set(-8, 12, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.normalBias = .045;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x8cafff, 1.26);
  rim.position.set(8, 4, -10);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), finish(0x202a40));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.13;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(130, 130, 0x445478, 0x495473);
  grid.position.y = -.12;
  grid.material.transparent = true;
  grid.material.opacity = .27;
  scene.add(grid);

  const hitTargets = [];
  const root = new THREE.Group();
  scene.add(root);
  const junction = new THREE.Vector3(.2, -.105, -.04);
  for (const [name, location] of Object.entries(stations)) {
    const color = name === "galaxy" ? palette.lilac : name === "room" ? palette.mint : palette.gold;
    const delta = location.clone().sub(junction);
    const midpoint = junction.clone().addScaledVector(delta, .5);
    const conduit = block(root, .052, .012, Math.hypot(delta.x, delta.z), midpoint.x, -.095, midpoint.z, finish(color, .67), false);
    conduit.rotation.y = Math.atan2(delta.x, delta.z);
  }
  cylinder(root, .13, .13, .026, junction.x, -.085, junction.z, finish(0xf1f0db, .72), 12);
  const groups = Object.fromEntries(Object.entries(stations).map(([key, point]) => {
    const group = new THREE.Group();
    group.position.copy(point);
    root.add(group);
    return [key, group];
  }));
  function register(object, action) {
    object.userData.pick = action;
    hitTargets.push(object);
  }
  const galaxy = makeGalaxy(groups.galaxy, repositories, register);
  const room = makeRoom(groups.room, register);
  const desk = makeDesk(groups.desk, register);
  const overhead = Object.entries(groups).map(([key, group]) => {
    const anchor = new THREE.Object3D();
    anchor.position.set(0, key === "galaxy" ? 2.81 : 3.60, 0);
    group.add(anchor);
    return { id: key, text: { galaxy: "PR Galaxy", room: "Server Room", desk: "Dev Desk" }[key], anchor };
  });

  let zone = "overview";
  let selection = { repo: 0, pr: 0, project: 0, desk: 0 };
  let labels = [];
  let animation = 0;
  let time = 0;
  let last = 0;
  let pointer = null;
  let onScreen = true;
  let lost = false;
  const offset = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const mouse = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  function showLabels(next) {
    overlay.replaceChildren();
    labels = next.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "object-label";
      button.textContent = item.text;
      button.addEventListener("click", () => onPick(zone === "overview" ? { zone: item.id } : {
        zone, kind: zone === "galaxy" ? "repo" : zone === "room" ? "project" : "desk", index: item.id
      }));
      overlay.append(button);
      return { ...item, button };
    });
  }

  function paintLabels() {
    for (const label of labels) {
      label.anchor.getWorldPosition(projected).project(camera);
      const x = (projected.x + 1) * container.clientWidth / 2;
      const y = (1 - projected.y) * container.clientHeight / 2;
      label.button.hidden = x < 30 || x > container.clientWidth - 30 || y < 45 || y > container.clientHeight - 31;
      label.button.style.left = `${x}px`;
      label.button.style.top = `${y}px`;
      if (zone !== "overview") {
        const selected = zone === "galaxy" ? selection.repo : zone === "room" ? selection.project : selection.desk;
        label.button.setAttribute("aria-pressed", String(label.id === selected));
      }
    }
  }

  function schedule() {
    if (!animation && onScreen && !document.hidden && !lost) animation = requestAnimationFrame(render);
  }

  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
    last = 0;
  }

  function render(now) {
    animation = 0;
    const reduced = motion.matches;
    if (!last) last = now;
    if (!reduced && !pointer) time += Math.min(.05, (now - last) / 1000);
    last = now;
    const decay = reduced ? 1 : .105;
    target.lerp(goal, decay);
    view.theta += (desired.theta - view.theta) * decay;
    view.phi += (desired.phi - view.phi) * decay;
    view.radius += (desired.radius - view.radius) * decay;
    camera.position.copy(target).add(offset.setFromSpherical(view));
    camera.lookAt(target);
    galaxy.tick(time, selection.repo, selection.pr);
    room.tick(selection.project);
    renderer.render(scene, camera);
    paintLabels();
    const moving = target.distanceToSquared(goal) > .0001 || Math.abs(view.theta - desired.theta) > .001
      || Math.abs(view.phi - desired.phi) > .001 || Math.abs(view.radius - desired.radius) > .01;
    if (moving || (!reduced && zone === "galaxy")) schedule();
  }

  function reset() {
    const point = stations[zone];
    goal.copy(point ?? new THREE.Vector3(0, .63, .38));
    if (point) goal.y = zone === "galaxy" ? 1.05 : 1.35;
    const ratio = container.clientWidth / Math.max(1, container.clientHeight);
    const baseRadius = zone === "overview" ? 20.2 : zone === "galaxy" ? 9.7 : 9.0;
    desired.set(baseRadius * Math.max(1, (zone === "overview" ? 1.26 : .96) / ratio), zone === "overview" ? .80 : .99, zone === "overview" ? .22 : zone === "room" ? .39 : .23);
    schedule();
  }

  function set(nextZone, nextSelection) {
    selection = { ...nextSelection };
    if (zone !== nextZone) {
      zone = nextZone;
      showLabels(zone === "overview" ? overhead : zone === "galaxy" ? galaxy.labels : zone === "room" ? room.labels : desk);
      reset();
    }
    schedule();
  }

  function turn(x, y) {
    desired.theta = THREE.MathUtils.clamp(desired.theta + x, -.82, 1.08);
    desired.phi = THREE.MathUtils.clamp(desired.phi + y, .49, 1.24);
    schedule();
  }

  function clicked(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(hitTargets, false).find(({ object }) => zone === "overview" || object.userData.pick.zone === zone);
    if (hit) onPick(hit.object.userData.pick);
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (pointer || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (pointer?.id !== event.pointerId) return;
    const x = event.clientX - pointer.x;
    const y = event.clientY - pointer.y;
    pointer.distance += Math.hypot(x, y);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (pointer.distance > 5) turn(-x * .008, -y * .007);
  });
  canvas.addEventListener("pointerup", (event) => {
    if (pointer?.id !== event.pointerId) return;
    if (pointer.distance <= 5) clicked(event);
    pointer = null;
    schedule();
  });
  canvas.addEventListener("pointercancel", () => { pointer = null; schedule(); });
  canvas.addEventListener("lostpointercapture", () => { pointer = null; });
  canvas.addEventListener("keydown", (event) => {
    const direction = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] };
    if (!Object.hasOwn(direction, event.key)) return;
    event.preventDefault();
    turn(...direction[event.key]);
  });
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    stop();
    onFailure();
  });

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    reset();
  }).observe(container);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
    else stop();
  }).observe(container);
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : schedule());
  motion.addEventListener("change", schedule);

  showLabels(overhead);
  return { set, reset };
}
