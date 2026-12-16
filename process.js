const scenes = [
  {
    id: "design",
    kicker: "01 · PLAN THE ENCLOSURE",
    chapter: "Design",
    title: "Start with a clear layout",
    caption: "A model helps plan the enclosure layers and identify where the machine and ventilation route will sit.",
    detailTitle: "Plan the enclosure",
    detail: "Begin by mapping the machine, layered walls, and airflow path so openings do not conflict with the acoustic barriers.",
    noteLabel: "Design checks",
    notes: [
      "Keep the machine accessible for operation and maintenance.",
      "Allow room for the wall layers and isolation beneath the machine.",
      "Reserve a route for intake and exhaust air.",
    ],
  },
  {
    id: "materials",
    kicker: "02 · PREPARE THE MATERIALS",
    chapter: "Materials",
    title: "Choose materials for each role",
    caption: "The enclosure combines a solid shell, a denim-fiber absorber, and vibration isolation.",
    detailTitle: "Match each material to its purpose",
    detail: "Solid panels form the barrier, porous denim is used in the cavity, and an isolation mat helps reduce vibration transfer.",
    noteLabel: "Before assembly",
    notes: [
      "Check panels for damage and prepare matching pieces.",
      "Keep the denim layer dry and evenly distributed.",
      "Make sure the isolation mat sits securely under the machine.",
    ],
  },
  {
    id: "cut",
    kicker: "03 · PREPARE THE PANELS",
    chapter: "Panel preparation",
    title: "Prepare the inner and outer leaves",
    caption: "Cut or shape the wall pieces and check their fit before joining the enclosure.",
    detailTitle: "Dry-fit the panels",
    detail: "A dry fit helps reveal gaps, misaligned edges, or places where the ventilation assembly needs clearance before the walls are joined.",
    noteLabel: "Fit checks",
    notes: [
      "Confirm that mating edges align cleanly.",
      "Mark any openings needed for the planned air path.",
      "Keep the inner and outer leaves separate until the cavity is ready.",
    ],
  },
  {
    id: "assembly",
    kicker: "04 · ASSEMBLE THE SHELL",
    chapter: "Assembly",
    title: "Join and check the enclosure",
    caption: "Assemble the inner and outer leaves, then inspect their fit and the machine opening.",
    detailTitle: "Build a continuous barrier",
    detail: "Secure the panels using an appropriate assembly method, and check joints and access points for unintended gaps.",
    noteLabel: "Assembly sequence",
    notes: [
      "Join the panels into the inner and outer shells.",
      "Allow joints to set before placing the inner leaf.",
      "Check that service access does not leave a direct sound path.",
    ],
  },
  {
    id: "denim",
    kicker: "05 · ADD THE ABSORBING LAYER",
    chapter: "Denim layer",
    title: "Place denim in the wall cavity",
    caption: "The porous fiber layer sits between the solid leaves and helps absorb sound within the cavity.",
    detailTitle: "Distribute the fibers evenly",
    detail: "Place the denim without large gaps or compression that would block the intended cavity. Keep the ventilation route clear.",
    noteLabel: "Installation checks",
    notes: [
      "Spread the fibers evenly across the cavity.",
      "Keep the material away from moving parts and hot surfaces.",
      "Inspect the material for moisture before closing the shell.",
    ],
  },
  {
    id: "baffles",
    kicker: "06 · ADD VENTILATION",
    chapter: "Baffle boxes",
    title: "Create an indirect path for air",
    caption: "The upper and lower baffle boxes are stacked on one side of the enclosure to support airflow without a straight-through opening.",
    detailTitle: "Fit the baffles and check the route",
    detail: "Staggered internal barriers guide air around turns. The model illustrates the path; test the completed ventilation arrangement under operating conditions.",
    noteLabel: "Ventilation checks",
    notes: [
      "Keep the inlet and outlet clear.",
      "Confirm that the baffle boxes connect to the enclosure interior.",
      "Check airflow and acoustic performance with ventilation operating.",
    ],
  },
  {
    id: "test",
    kicker: "07 · RUN A CONTROLLED COMPARISON",
    chapter: "Test plan",
    title: "Compare baseline and enclosed readings",
    caption: "The animated scene shows a sound source, the enclosure, and a meter as a simplified test setup.",
    detailTitle: "Use a repeatable measurement method",
    detail: "Measure the same source with and without the enclosure. Keep the setup consistent, then repeat with the ventilation path open to understand its effect.",
    noteLabel: "Test sequence",
    notes: [
      "Record background sound, then measure the source without the enclosure.",
      "Keep source output, meter position, orientation, and settings consistent.",
      "Repeat with the enclosure closed and ventilation operating.",
      "Repeat readings and document conditions and uncertainty.",
    ],
  },
  {
    id: "results",
    kicker: "08 · REPORT THE RESULT",
    chapter: "Results",
    title: "Present the result with context",
    caption: "The updated project result reports a decrease from 120 dB to 68 dB, or 52 ± 0.5 dB.",
    detailTitle: "Keep measurement and interpretation distinct",
    detail: "State the reported level change alongside the test setup and limitations. A level difference alone is not a standardized transmission-loss measurement.",
    noteLabel: "Reporting checks",
    notes: [
      "Report the before and after levels and the stated uncertainty.",
      "Describe the meter placement and whether ventilation was open.",
      "Do not generalize one test result to every installation.",
    ],
  },
];

const filmScreen = document.getElementById("film-screen");
const sceneCount = document.getElementById("scene-count");
const sceneKicker = document.getElementById("scene-kicker");
const sceneTitle = document.getElementById("scene-title");
const sceneCaption = document.getElementById("scene-caption");
const detailTitle = document.getElementById("scene-detail-title");
const detailCopy = document.getElementById("scene-detail-copy");
const noteLabel = document.getElementById("scene-note-label");
const detailList = document.getElementById("scene-detail-list");
const chapterStrip = document.getElementById("chapter-strip");
const progressFill = document.getElementById("film-progress-fill");
const progressBar = document.querySelector(".film-progress");
const progressLabel = document.getElementById("scene-progress-label");
const previousButton = document.getElementById("previous-scene");
const nextButton = document.getElementById("next-scene");
const playButton = document.getElementById("play-walkthrough");
const restartButton = document.getElementById("restart-walkthrough");

let currentScene = 0;
let playbackTimer = null;
let isPlaying = false;
const sceneDuration = 7500;

const chapterButtons = scenes.map((scene, index) => {
  const button = document.createElement("button");
  button.className = "chapter-button";
  button.type = "button";
  button.setAttribute("aria-label", `Scene ${index + 1}: ${scene.chapter}`);

  const number = document.createElement("span");
  number.className = "chapter-number";
  number.textContent = String(index + 1).padStart(2, "0");

  const label = document.createElement("span");
  label.textContent = scene.chapter;

  button.append(number, label);
  button.addEventListener("click", () => showScene(index));
  chapterStrip.appendChild(button);
  return button;
});

function renderScene(index) {
  const scene = scenes[index];
  currentScene = index;
  filmScreen.dataset.scene = scene.id;
  filmScreen.setAttribute("aria-label", `Walkthrough scene: ${scene.title}`);
  sceneCount.textContent = `SCENE ${String(index + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
  sceneKicker.textContent = scene.kicker;
  sceneTitle.textContent = scene.title;
  sceneCaption.textContent = scene.caption;
  detailTitle.textContent = scene.detailTitle;
  detailCopy.textContent = scene.detail;
  noteLabel.textContent = scene.noteLabel;
  detailList.replaceChildren();

  scene.notes.forEach((note) => {
    const item = document.createElement("li");
    item.textContent = note;
    detailList.appendChild(item);
  });

  chapterButtons.forEach((button, buttonIndex) => {
    if (buttonIndex === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });

  const progress = ((index + 1) / scenes.length) * 100;
  progressFill.style.width = `${progress}%`;
  progressBar.setAttribute("aria-valuemax", String(scenes.length));
  progressBar.setAttribute("aria-valuenow", String(index + 1));
  progressLabel.textContent = `Chapter ${index + 1} of ${scenes.length}`;
  previousButton.disabled = index === 0;
  nextButton.disabled = index === scenes.length - 1;
}

function stopPlayback() {
  window.clearTimeout(playbackTimer);
  playbackTimer = null;
  isPlaying = false;
  playButton.textContent = "Play walkthrough";
  playButton.setAttribute("aria-pressed", "false");
}

function scheduleNextScene() {
  window.clearTimeout(playbackTimer);
  if (!isPlaying) return;

  playbackTimer = window.setTimeout(() => {
    if (currentScene === scenes.length - 1) {
      stopPlayback();
      return;
    }
    renderScene(currentScene + 1);
    if (currentScene === scenes.length - 1) {
      stopPlayback();
      return;
    }
    scheduleNextScene();
  }, sceneDuration);
}

function showScene(index) {
  renderScene(Math.max(0, Math.min(index, scenes.length - 1)));
  if (isPlaying) scheduleNextScene();
}

previousButton.addEventListener("click", () => showScene(currentScene - 1));
nextButton.addEventListener("click", () => showScene(currentScene + 1));

playButton.addEventListener("click", () => {
  if (isPlaying) {
    stopPlayback();
    return;
  }
  if (currentScene === scenes.length - 1) renderScene(0);
  isPlaying = true;
  playButton.textContent = "Pause walkthrough";
  playButton.setAttribute("aria-pressed", "true");
  scheduleNextScene();
});

restartButton.addEventListener("click", () => {
  stopPlayback();
  renderScene(0);
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && isPlaying) stopPlayback();
});

renderScene(0);
