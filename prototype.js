import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const viewport = document.getElementById("model-viewport");
const loading = document.getElementById("model-loading");
const tooltip = document.getElementById("dimension-tooltip");
const title = document.getElementById("detail-title");
const description = document.getElementById("detail-description");
const dimensions = document.getElementById("dimension-list");
const resetButton = document.getElementById("reset-view");
const restoreEnclosureButton = document.getElementById("restore-enclosure");
const journeyButton = document.getElementById("play-sound-journey");
const soundStageTitle = document.getElementById("sound-stage-title");
const soundStageDescription = document.getElementById("sound-stage-description");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#fbf9f4");

const camera = new THREE.PerspectiveCamera(38, 1, 1, 2000);
const initialCameraPosition = new THREE.Vector3(340, 330, 390);
camera.position.copy(initialCameraPosition);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 53, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 200;
controls.maxDistance = 850;
controls.maxPolarAngle = Math.PI * 0.49;
controls.update();

scene.add(new THREE.HemisphereLight("#ffffff", "#b8c2b9", 2.2));

const keyLight = new THREE.DirectionalLight("#fff5df", 3.1);
keyLight.position.set(-180, 300, 240);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight("#dce9f2", 1.3);
fillLight.position.set(200, 150, -220);
scene.add(fillLight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1000),
  new THREE.ShadowMaterial({ opacity: 0.13 }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -4;
floor.receiveShadow = true;
scene.add(floor);

const materials = {
  outer: new THREE.MeshStandardMaterial({ color: "#b77942", roughness: 0.78 }),
  inner: new THREE.MeshStandardMaterial({ color: "#dfb46e", roughness: 0.72 }),
  denim: new THREE.MeshStandardMaterial({
    color: "#6085a0",
    roughness: 0.95,
    transparent: true,
    opacity: 0.82,
  }),
  mat: new THREE.MeshStandardMaterial({ color: "#353a3a", roughness: 0.96 }),
  machine: new THREE.MeshStandardMaterial({ color: "#76817c", roughness: 0.62 }),
  machineDark: new THREE.MeshStandardMaterial({ color: "#35413c", roughness: 0.72 }),
  metal: new THREE.MeshStandardMaterial({ color: "#b6c0bb", metalness: 0.55, roughness: 0.35 }),
  airflow: new THREE.MeshBasicMaterial({ color: "#d4a83a" }),
};

const layers = {
  outer: new THREE.Group(),
  denim: new THREE.Group(),
  inner: new THREE.Group(),
  machine: new THREE.Group(),
  ventilation: new THREE.Group(),
};
Object.values(layers).forEach((layer) => scene.add(layer));

const pickable = [];
const animationCutawayPanels = [];
const airflowPaths = [];
let cutawayPanelVisibility = null;

function createSoundWave(color) {
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    depthTest: false,
  });
  const wave = new THREE.Mesh(new THREE.TorusGeometry(24, 0.9, 8, 96), material);
  wave.position.y = 56;
  wave.visible = false;
  wave.renderOrder = 10;
  scene.add(wave);
  return wave;
}

const soundWaves = {
  incident: createSoundWave("#d4a83a"),
  reflected: createSoundWave("#d4a83a"),
  denim: createSoundWave("#4d91a2"),
  outer: createSoundWave("#4d91a2"),
  transmitted: createSoundWave("#1c4058"),
};
let journeyStartedAt = null;

function addPanel(layer, material, size, position, label, panelDimensions, details) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { label, panelDimensions, details };
  layer.add(mesh);
  pickable.push(mesh);
  return mesh;
}

function addLayerPanels(layer, material, panelList, details) {
  panelList.forEach((panel) => {
    const mesh = addPanel(layer, material, panel.size, panel.position, panel.label, panel.dimensions, details);
    if (panel.cutaway) animationCutawayPanels.push(mesh);
  });
}

function setAnimationCutaway(enabled) {
  if (enabled && cutawayPanelVisibility === null) {
    cutawayPanelVisibility = animationCutawayPanels.map((panel) => panel.visible);
    animationCutawayPanels.forEach((panel) => {
      panel.visible = false;
    });
  } else if (!enabled && cutawayPanelVisibility !== null) {
    animationCutawayPanels.forEach((panel, index) => {
      panel.visible = cutawayPanelVisibility[index];
    });
    cutawayPanelVisibility = null;
  }
}

addLayerPanels(
  layers.outer,
  materials.outer,
  [
    { size: [275, 2, 137.5], position: [0, 111.5, 0], label: "Outer roof", dimensions: "275 × 137.5 × 2 mm", cutaway: true },
    { size: [275, 112.5, 2], position: [0, 56.25, 67.75], label: "Outer long wall", dimensions: "275 × 112.5 × 2 mm", cutaway: true },
    { size: [275, 112.5, 2], position: [0, 56.25, -67.75], label: "Outer long wall", dimensions: "275 × 112.5 × 2 mm" },
    { size: [2, 112.5, 137.5], position: [136.5, 56.25, 0], label: "Outer short wall", dimensions: "137.5 × 112.5 × 2 mm" },
    { size: [2, 112.5, 137.5], position: [-136.5, 56.25, 0], label: "Outer short wall", dimensions: "137.5 × 112.5 × 2 mm" },
  ],
  "The outer wood shell forms the main barrier around the machine.",
);

addLayerPanels(
  layers.denim,
  materials.denim,
  [
    { size: [12, 87.5, 112.5], position: [131, 56.25, 0], label: "Denim side layer", dimensions: "12 mm insulation gap" },
    { size: [12, 87.5, 112.5], position: [-131, 56.25, 0], label: "Denim side layer", dimensions: "12 mm insulation gap" },
    { size: [250, 87.5, 12], position: [0, 56.25, 60.25], label: "Denim front layer", dimensions: "12 mm insulation gap", cutaway: true },
    { size: [250, 87.5, 12], position: [0, 56.25, -60.25], label: "Denim back layer", dimensions: "12 mm insulation gap" },
    { size: [250, 12, 112.5], position: [0, 105.5, 0], label: "Denim roof layer", dimensions: "12 mm insulation gap", cutaway: true },
  ],
  "The denim-fiber layer sits in the cavity between the solid enclosure leaves.",
);

addLayerPanels(
  layers.inner,
  materials.inner,
  [
    { size: [250, 6, 112.5], position: [0, 97, 0], label: "Inner roof", dimensions: "250 × 112.5 × 6 mm", cutaway: true },
    { size: [250, 87.5, 6], position: [0, 56.25, 53.25], label: "Inner long wall", dimensions: "250 × 87.5 × 6 mm", cutaway: true },
    { size: [250, 87.5, 6], position: [0, 56.25, -53.25], label: "Inner long wall", dimensions: "250 × 87.5 × 6 mm" },
    { size: [6, 87.5, 112.5], position: [122, 56.25, 0], label: "Inner short wall", dimensions: "112.5 × 87.5 × 6 mm" },
    { size: [6, 87.5, 112.5], position: [-122, 56.25, 0], label: "Inner short wall", dimensions: "112.5 × 87.5 × 6 mm" },
  ],
  "The inner shell is the first solid wall around the machine.",
);

function addBaffleBox(centerX, centerY, centerZ, label) {
  const frameDetails = `${label}: an illustrative ventilation enclosure attached to the outer side wall.`;
  const baffleDetails = `${label}: staggered denim-lined baffles create an indirect airflow path.`;

  [
    { size: [50, 2, 30], position: [centerX, centerY + 14, centerZ], label: `${label} top panel`, dimensions: "50 × 30 × 2 mm" },
    { size: [50, 2, 30], position: [centerX, centerY - 14, centerZ], label: `${label} bottom panel`, dimensions: "50 × 30 × 2 mm" },
    { size: [2, 28, 30], position: [centerX - 24, centerY, centerZ], label: `${label} side panel`, dimensions: "30 × 30 × 2 mm" },
    { size: [2, 28, 30], position: [centerX + 24, centerY, centerZ], label: `${label} side panel`, dimensions: "30 × 30 × 2 mm" },
  ].forEach((panel) => {
    addPanel(layers.ventilation, materials.outer, panel.size, panel.position, panel.label, panel.dimensions, frameDetails);
  });

  [-9, 0, 9].forEach((offset, index) => {
    const baffleY = index % 2 === 0 ? centerY + 5 : centerY - 5;
    addPanel(
      layers.ventilation,
      materials.denim,
      [46, 18, 2],
      [centerX, baffleY, centerZ + offset],
      `${label} denim baffle ${index + 1}`,
      "Illustrative internal baffle",
      baffleDetails,
    );
  });

  [-16, 16].forEach((offset, index) => {
    const portZ = centerZ + offset;
    const port = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 8, 24, 1, true), materials.machineDark);
    port.rotation.x = Math.PI / 2;
    port.position.set(centerX, centerY, portZ);
    port.castShadow = true;
    port.userData = {
      label: `${label} ${index === 0 ? "inlet" : "outlet"} port`,
      panelDimensions: "7 mm radius",
      details: `${label} ${index === 0 ? "inlet" : "outlet"} port for airflow.`,
    };
    layers.ventilation.add(port);
    pickable.push(port);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(8, 1.4, 8, 24), materials.metal);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(centerX, centerY, portZ + (index === 0 ? -4 : 4));
    layers.ventilation.add(rim);
  });

  const route = [
    new THREE.Vector3(centerX, centerY, centerZ - 14),
    new THREE.Vector3(centerX, centerY + 7, centerZ - 8),
    new THREE.Vector3(centerX, centerY + 7, centerZ - 2),
    new THREE.Vector3(centerX, centerY - 7, centerZ + 4),
    new THREE.Vector3(centerX, centerY - 7, centerZ + 10),
    new THREE.Vector3(centerX, centerY, centerZ + 14),
  ];
  [-0.35, 0.15, 0.65].forEach((offset) => {
    const particle = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), materials.airflow);
    layers.ventilation.add(particle);
    airflowPaths.push({ particle, route, offset });
  });
}

addBaffleBox(162, 85, 0, "Upper baffle box");
addBaffleBox(162, 39, 0, "Lower baffle box");

const mat = addPanel(
  layers.machine,
  materials.mat,
  [190, 5, 90],
  [0, 17.5, 0],
  "Rubber mat",
  "Machine isolation",
  "A rubber mat beneath the machine helps limit vibration transfer to the enclosure.",
);

const machineBase = addPanel(
  layers.machine,
  materials.machine,
  [138, 40, 62],
  [0, 41, 0],
  "Illustrative machine",
  "Illustrative model",
  "An illustrative stone-cutting machine is shown inside the enclosure.",
);
machineBase.castShadow = true;
mat.receiveShadow = true;

const machineTop = new THREE.Mesh(new THREE.BoxGeometry(94, 12, 52), materials.machineDark);
machineTop.position.set(0, 67, 0);
machineTop.castShadow = true;
machineTop.userData = {
  label: "Illustrative machine top",
  panelDimensions: "Illustrative model",
  details: "An illustrative detail of the machine inside the enclosure.",
};
layers.machine.add(machineTop);
pickable.push(machineTop);

const blade = new THREE.Mesh(
  new THREE.CylinderGeometry(23, 23, 2, 32),
  materials.metal,
);
blade.rotation.x = Math.PI / 2;
blade.position.set(0, 68, 32);
blade.castShadow = true;
blade.userData = {
  label: "Illustrative cutter detail",
  panelDimensions: "Illustrative model",
  details: "An illustrative cutter detail inside the enclosure.",
};
layers.machine.add(blade);
pickable.push(blade);

const defaultDetails = {
  title: "Layered enclosure",
  description: "Hover over any model component to learn how it contributes to the enclosure.",
  dimensions: [
    ["Outer barrier", "Wood shell"],
    ["Absorbing layer", "Denim fiber"],
    ["Air exchange", "Stacked baffles"],
  ],
};

function showDetails(component) {
  title.textContent = component.label;
  description.textContent = component.details;
  dimensions.replaceChildren();
  const row = document.createElement("li");
  const label = document.createElement("span");
  const value = document.createElement("strong");
  label.textContent = "Component";
  value.textContent = component.label;
  row.append(label, value);
  dimensions.appendChild(row);
}

function restoreDefaultDetails() {
  title.textContent = defaultDetails.title;
  description.textContent = defaultDetails.description;
  dimensions.replaceChildren();
  defaultDetails.dimensions.forEach(([labelText, valueText]) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    const value = document.createElement("strong");
    label.textContent = labelText;
    value.textContent = valueText;
    row.append(label, value);
    dimensions.appendChild(row);
  });
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;

function onPointerMove(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const visibleObjects = pickable.filter((object) => object.visible && object.parent.visible);
  const next = raycaster.intersectObjects(visibleObjects, false)[0]?.object || null;

  if (next !== hovered) {
    hovered = next;
    if (hovered) {
      showDetails(hovered.userData);
      tooltip.hidden = false;
    } else {
      tooltip.hidden = true;
      restoreDefaultDetails();
    }
  }

  if (hovered) {
    const x = Math.min(event.clientX - rect.left + 14, rect.width - 245);
    const y = Math.max(event.clientY - rect.top - 14, 8);
    tooltip.style.left = `${Math.max(8, x)}px`;
    tooltip.style.top = `${Math.min(y, rect.height - 70)}px`;
    tooltip.textContent = hovered.userData.label;
  }
}

function clearHover() {
  hovered = null;
  tooltip.hidden = true;
  restoreDefaultDetails();
}

renderer.domElement.addEventListener("pointermove", onPointerMove);
renderer.domElement.addEventListener("pointerleave", clearHover);
renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") onPointerMove(event);
});

document.querySelectorAll(".layer-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const layer = layers[button.dataset.layer];
    layer.visible = !layer.visible;
    button.classList.toggle("is-active", layer.visible);
    button.setAttribute("aria-pressed", String(layer.visible));
    clearHover();
  });
});

resetButton.addEventListener("click", () => {
  camera.position.copy(initialCameraPosition);
  controls.target.set(0, 53, 0);
  controls.update();
});

journeyButton.addEventListener("click", () => {
  setAnimationCutaway(true);
  restoreEnclosureButton.hidden = true;
  journeyStartedAt = performance.now() / 1000;
  journeyButton.textContent = "Replay mechanism animation";
});

restoreEnclosureButton.addEventListener("click", () => {
  setAnimationCutaway(false);
  restoreEnclosureButton.hidden = true;
  Object.values(soundWaves).forEach((wave) => {
    wave.visible = false;
  });
  soundStageTitle.textContent = "Mechanism · Ready";
  soundStageDescription.textContent = "Play the animation to open a cutaway view and follow sound through the enclosure layers.";
  journeyButton.textContent = "Play sound journey";
});

function updateSoundJourney(now) {
  if (journeyStartedAt === null) return;

  const elapsed = now - journeyStartedAt;
  const animateWave = (wave, start, end, fromZ, toZ, opacity) => {
    const progress = THREE.MathUtils.clamp((elapsed - start) / (end - start), 0, 1);
    wave.visible = elapsed >= start && elapsed <= end;
    wave.position.z = THREE.MathUtils.lerp(fromZ, toZ, progress);
    wave.material.opacity = opacity * (1 - progress);
  };

  animateWave(soundWaves.incident, 0, 1.6, 18, 52, 0.95);
  animateWave(soundWaves.reflected, 1.45, 3.4, 52, 25, 0.7);
  animateWave(soundWaves.denim, 1.5, 3.6, 53, 64, 0.55);
  animateWave(soundWaves.outer, 3.45, 4.9, 64, 70, 0.38);
  animateWave(soundWaves.transmitted, 4.8, 6.5, 70, 104, 0.2);

  if (elapsed < 1.6) {
    soundStageTitle.textContent = "1 · Noise from the machine reaches the inner shell";
    soundStageDescription.textContent = "The machine is inside the enclosure, so sound travels outward and first meets the inner plywood leaf.";
  } else if (elapsed < 3.6) {
    soundStageTitle.textContent = "2 · Reflection and absorption";
    soundStageDescription.textContent = "The inner shell reflects some sound. Energy that enters the denim layer is reduced as motion within the fibers is damped.";
  } else if (elapsed < 4.9) {
    soundStageTitle.textContent = "3 · The outer plywood adds another barrier";
    soundStageDescription.textContent = "A weaker pulse reaches the outer leaf; some energy is reflected while the rest continues outward.";
  } else if (elapsed < 6.5) {
    soundStageTitle.textContent = "4 · Less sound is transmitted outside";
    soundStageDescription.textContent = "The small, fading pulse outside illustrates reduced sound transmission through the layered enclosure.";
  } else {
    journeyStartedAt = null;
    restoreEnclosureButton.hidden = false;
    Object.values(soundWaves).forEach((wave) => {
      wave.visible = false;
    });
    soundStageTitle.textContent = "Mechanism animation · Complete";
    soundStageDescription.textContent = "The cutaway stays open so you can inspect the model. Select Show full enclosure to restore it, or replay the animation to follow the path again. This is a qualitative illustration, not a measured result.";
  }
}

function updateAirflow(now) {
  airflowPaths.forEach(({ particle, route, offset }) => {
    const progress = (now * 0.22 + offset + 1) % 1;
    const segmentPosition = progress * (route.length - 1);
    const segment = Math.floor(segmentPosition);
    particle.position.lerpVectors(route[segment], route[Math.min(segment + 1, route.length - 1)], segmentPosition - segment);
  });
}

function resize() {
  const { width, height } = viewport.getBoundingClientRect();
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(viewport);
resize();
loading.hidden = true;

function animate() {
  controls.update();
  const now = performance.now() / 1000;
  updateSoundJourney(now);
  updateAirflow(now);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
