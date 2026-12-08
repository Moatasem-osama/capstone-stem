const scenes = [
  {
    id: "design",
    kicker: "01 · PLAN THE ENCLOSURE",
    chapter: "Design",
    title: "Start with the design",
    caption: "The team began with a 3D design model in Blender to plan the compact double-leaf enclosure.",
    detailTitle: "Plan the double-leaf design",
    detail: "The model established the layout before material was cut and helped the team visualize a nested inner and outer shell.",
    noteLabel: "Design targets from the poster",
    notes: [
      "At least 90% recycled materials.",
      "Keep mass below 3 kg and volume below 6 L.",
      "Target at least 40 dB sound reduction at 3000 Hz.",
    ],
  },
  {
    id: "materials",
    kicker: "02 · PREPARE THE MATERIALS",
    chapter: "Materials",
    title: "Choose reused, accessible materials",
    caption: "The build combined recycled plywood, shredded plant-fiber denim, adhesive, and a rubber vibration mat.",
    detailTitle: "Gather and inspect the materials",
    detail: "The poster lists low-cost/recycled plywood, shredded denim made from jute and cotton, MDF glue, and a recycled rubber mat.",
    noteLabel: "Materials listed",
    notes: [
      "22 plywood sheets, listed with an area of 0.2 m².",
      "0.5 kg of shredded denim fibers (jute and cotton).",
      "MDF glue and one recycled rubber mat.",
    ],
  },
  {
    id: "cut",
    kicker: "03 · CUT THE PANELS",
    chapter: "Laser cutting",
    title: "Cut two matching sets of walls",
    caption: "A laser cutter produced five panels for each leaf of the enclosure, including each roof.",
    detailTitle: "Make the outer and inner shells",
    detail: "The outer panels are 2 mm plywood; the inner panels are 6 mm plywood. Each set has one roof and four walls.",
    noteLabel: "Panel sizes · width × height × thickness",
    notes: [
      "Outer roof: 275 × 137.5 × 2 mm; long walls: 275 × 112.5 × 2 mm (×2).",
      "Outer short walls: 137.5 × 112.5 × 2 mm (×2).",
      "Inner roof: 250 × 112.5 × 6 mm; long walls: 250 × 87.5 × 6 mm (×2).",
      "Inner short walls: 112.5 × 87.5 × 6 mm (×2).",
    ],
  },
  {
    id: "assembly",
    kicker: "04 · JOIN THE LEAVES",
    chapter: "Assembly",
    title: "Assemble, coat, and nest the shells",
    caption: "MDF glue joined the panels. The poster then describes coating both shells with acoustic varnish before nesting them.",
    detailTitle: "Build the double-leaf structure",
    detail: "The five outer panels form one box; the five inner panels form another. The inner box is placed inside the outer box.",
    noteLabel: "Build sequence",
    notes: [
      "Join each set of plywood panels with MDF glue.",
      "Apply acoustic varnish to the inner and outer plywood for water resistance.",
      "Fit the inner shell into the outer shell, leaving space for the denim layer.",
    ],
  },
  {
    id: "denim",
    kicker: "05 · FILL THE CAVITY",
    chapter: "Denim layer",
    title: "Pack the 12 mm fiber layer",
    caption: "Denim fibers were placed between the shells with a thin stick to distribute the layer.",
    detailTitle: "Add porous absorption between the leaves",
    detail: "The poster specifies 12 mm of shredded denim fiber between the plywood shells. The fibers help dissipate sound energy as air moves through them.",
    noteLabel: "Keep in mind",
    notes: [
      "Use an even layer without leaving obvious gaps.",
      "The poster reports that moisture caused the fibers to rot and grow mold after three days.",
      "The team reports treating the fibers with borax; follow school-approved safety instructions for any material treatment.",
    ],
  },
  {
    id: "baffles",
    kicker: "06 · ADD VENTILATION",
    chapter: "Baffle boxes",
    title: "Build a quieter path for airflow",
    caption: "Two baffle boxes add a longer, indirect route for air while the design aims to limit sound leakage.",
    detailTitle: "Make and position the baffle boxes",
    detail: "Each box uses six 2 mm outer sheets, three inner barriers with denim fiber, and a 7 mm-radius inlet and outlet on opposite walls.",
    noteLabel: "Baffle details from the poster",
    notes: [
      "Four sheets per box: 50 × 30 × 2 mm; two sheets: 30 × 30 × 2 mm.",
      "Three internal barriers per box: 30 × 20 mm, with denim fiber attached.",
      "The inlet and outlet face opposite directions; the outlet is high and the inlet low on the opposite wall.",
      "The poster reports a 1.5% effect on insulation performance after adding ventilation.",
    ],
  },
  {
    id: "test",
    kicker: "07 · RUN THE COMPARISON",
    chapter: "Test plan",
    title: "Measure before and after",
    caption: "The reported setup used a sound source, a decibel meter, and a DIY impedance tube filled with denim fibers.",
    detailTitle: "Compare the source, denim tube, and enclosure",
    detail: "The team measured the sound source, compared readings with the source in the denim-filled tube, then repeated the comparison with the source inside the prototype.",
    noteLabel: "For a fair repeat",
    notes: [
      "Record the source-alone baseline, then measure with the denim tube and with the full enclosure.",
      "Keep the source level, meter position, orientation, and meter settings consistent; these controls are recommended, not specified in the poster.",
      "The poster prints “3000–15000 dB” for the sweep. This walkthrough interprets that as 3000–15000 Hz; verify against the original measurement log.",
    ],
  },
  {
    id: "results",
    kicker: "08 · CHECK THE EVIDENCE",
    chapter: "Results",
    title: "Report the result—and its limits",
    caption: "The poster reports a large reduction at 3150 Hz, alongside important measurement limits and build lessons.",
    detailTitle: "Separate measured results from estimates",
    detail: "At 3150 Hz, the poster reports a decrease from 127 to 60 dB(A), a 67 dB reduction—27 dB beyond the 40 dB target.",
    noteLabel: "What the poster reports",
    notes: [
      "The prototype contained 99% recycled material.",
      "Below 40 dB at 15 kHz was an estimate using scale-model similarity, not a reliable direct measurement.",
      "The meter limit was 35 dB and wind noise reached 41 dB, so very low readings were not accurate.",
      "White glue was replaced with MDF glue; humidity and mold led to fiber treatment and adding ventilation.",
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
  filmScreen.setAttribute("aria-label", `Storyboard illustration: ${scene.title}`);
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
