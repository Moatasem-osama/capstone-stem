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
scene.background = new THREE.Color("#f5f7f3");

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
};

const layers = {
  outer: new THREE.Group(),
  denim: new THREE.Group(),
  inner: new THREE.Group(),
  machine: new THREE.Group(),
};
Object.values(layers).forEach((layer) => scene.add(layer));

const pickable = [];
const animationCutawayPanels = [];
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
  transmitted: createSoundWave("#1f6b4f"),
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
  "Five 2 mm plywood panels form the outer shell. The base is not dimensioned in the poster.",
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
  "The space between the plywood leaves is packed with 12 mm denim fiber, as specified in the poster.",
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
  "Five 6 mm plywood panels form the inner shell.",
);

const mat = addPanel(
  layers.machine,
  materials.mat,
  [190, 5, 90],
  [0, 17.5, 0],
  "Rubber mat",
  "5 mm thick",
  "The poster specifies a 5 mm rubber mat beneath the machine.",
);

const machineBase = addPanel(
  layers.machine,
  materials.machine,
  [138, 40, 62],
  [0, 41, 0],
  "Illustrative machine",
  "Size not specified",
  "Illustrative granite or marble cutter machine. Its dimensions are not specified in the poster.",
);
machineBase.castShadow = true;
mat.receiveShadow = true;

const machineTop = new THREE.Mesh(new THREE.BoxGeometry(94, 12, 52), materials.machineDark);
machineTop.position.set(0, 67, 0);
machineTop.castShadow = true;
machineTop.userData = {
  label: "Illustrative machine top",
  panelDimensions: "Size not specified",
  details: "Illustrative machine detail; the machine dimensions are not specified in the poster.",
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
  panelDimensions: "Size not specified",
  details: "Illustrative detail only; machine geometry is not dimensioned in the poster.",
};
layers.machine.add(blade);
pickable.push(blade);

const defaultDetails = {
  title: "Outer plywood shell",
  description: "Five 2 mm plywood panels form the outer enclosure. Hover over any model component to inspect its panel dimensions.",
  dimensions: [
    ["Roof", "275 × 137.5 × 2 mm"],
    ["Long walls (×2)", "275 × 112.5 × 2 mm"],
    ["Short walls (×2)", "137.5 × 112.5 × 2 mm"],
  ],
};

function showDetails(component) {
  title.textContent = component.label;
  description.textContent = component.details;
  dimensions.replaceChildren();
  const row = document.createElement("li");
  const label = document.createElement("span");
  const value = document.createElement("strong");
  label.textContent = component.label;
  value.textContent = component.panelDimensions;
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
    tooltip.textContent = `${hovered.userData.label}: ${hovered.userData.panelDimensions}`;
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
  soundStageDescription.textContent = "Play the animation to open the front and roof in a cutaway view and follow machine noise outward through the inner plywood, denim layer, and outer shell.";
  journeyButton.textContent = "Play mechanism animation";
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
    soundStageDescription.textContent = "The inner plywood reflects some sound. The remaining vibration crosses the 12 mm denim layer, where friction in the fibers dissipates part of its energy.";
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
  updateSoundJourney(performance.now() / 1000);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
