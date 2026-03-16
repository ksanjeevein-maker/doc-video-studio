const defaultState = {
  projectTitle: "Inside the Last Mile",
  coreThesis:
    "Explain how modern logistics hides enormous coordination complexity behind the promise of next-day delivery.",
  duration: "90",
  aspectRatio: "16:9",
  stylePreset: "Signal Desk",
  motionProfile: "Measured",
  renderPreset: "720p-performance",
  createdAt: null,
  previewDirty: false,
  generationStatus: "idle",
  generationStep: -1,
  generationProgress: 0,
  generationNote: "",
  narration:
    "Every package on your doorstep has already survived a gauntlet of routing choices, labor constraints, and split-second timing windows.\n\nThis piece should feel investigative but clear, moving from the invisible system to the human and economic pressure underneath it.",
  keyFacts:
    "Use restrained lower thirds, quote cards, route maps, and timeline callouts.\nAvoid hype language.\nPrioritize calm pacing over flashy transitions.",
  scenes: [
    {
      id: crypto.randomUUID(),
      label: "Cold open",
      duration: 12,
      purpose:
        "Open on the final handoff and frame the central tension: instant convenience depends on hidden complexity.",
      visual:
        "Slow push on parcel labels, layered text reveal, thin grid lines, ambient map dots, and a firm documentary title card.",
    },
    {
      id: crypto.randomUUID(),
      label: "System map",
      duration: 28,
      purpose:
        "Zoom out to show warehouses, routes, and decision points, then explain where delays or cost spikes enter the system.",
      visual:
        "Animated map connections, route highlights, callout cards, and a measured camera glide with no bounce.",
    },
    {
      id: crypto.randomUUID(),
      label: "Human cost",
      duration: 20,
      purpose:
        "Pivot from the system view into labor, schedule pressure, and the final-mile tradeoff that most viewers never see.",
      visual:
        "Quote card, timeline bar, subdued kinetic typography, archival texture, and a warm accent for emphasis.",
    },
  ],
};

const machineSpecs = {
  cpu: "12th Gen Intel(R) Core(TM) i3-1215U",
  cores: "6 cores / 8 threads",
  ram: "8 GB",
  gpu: "Intel(R) UHD Graphics",
  node: "v24.13.0",
  ffmpeg: "Installed",
  storage: "C: 39.6 GB free, D: 145.4 GB free",
};

const CREATION_STEPS = [
  {
    title: "Validate brief",
    note: "Checking duration, aspect ratio, and story structure before packaging.",
    progress: 20,
  },
  {
    title: "Assemble storyboard",
    note: "Turning your scenes into a visible documentary sequence.",
    progress: 48,
  },
  {
    title: "Build render package",
    note: "Preparing the prompt, props.json, and output command.",
    progress: 76,
  },
  {
    title: "Preview ready",
    note: "Blueprint created. The final MP4 will be rendered in your Remotion project.",
    progress: 100,
  },
];

const PROJECT_FILE_FORMAT = "doc-video-studio/project";
const PROJECT_FILE_VERSION = 1;
const STORAGE_KEY = "doc-video-studio-state";
const WORKSPACE_TAB_KEY = "doc-video-studio-workspace-tab";
const PREVIEW_SCENE_MS_PER_SECOND = 180;
const PREVIEW_MIN_SCENE_MS = 1100;
const PREVIEW_MAX_SCENE_MS = 3600;
const appState = loadState();
let activeWorkspaceTab = loadWorkspaceTab();
let generationTimer = null;
let transferStatusTimer = null;
let previewFrameId = null;
const previewPlayer = {
  isPlaying: false,
  sceneIndex: 0,
  sceneElapsedMs: 0,
  sceneStartedAt: 0,
};

const elements = {
  form: document.getElementById("brief-form"),
  sceneList: document.getElementById("scene-list"),
  promptOutput: document.getElementById("prompt-output"),
  propsOutput: document.getElementById("props-output"),
  workflowOutput: document.getElementById("workflow-output"),
  apiOutput: document.getElementById("api-output"),
  specsGrid: document.getElementById("specs-grid"),
  specsVerdict: document.getElementById("specs-verdict"),
  readinessBadge: document.getElementById("readiness-badge"),
  addScene: document.getElementById("add-scene"),
  resetDemo: document.getElementById("reset-demo"),
  createBlueprint: document.getElementById("create-blueprint"),
  applyLaptopPreset: document.getElementById("apply-laptop-preset"),
  downloadProps: document.getElementById("download-props"),
  exportProject: document.getElementById("export-project"),
  importProject: document.getElementById("import-project"),
  importProjectFile: document.getElementById("import-project-file"),
  projectTransferStatus: document.getElementById("project-transfer-status"),
  creationState: document.getElementById("creation-state"),
  creationTime: document.getElementById("creation-time"),
  framePreset: document.getElementById("frame-preset"),
  frameRuntime: document.getElementById("frame-runtime"),
  frameTitle: document.getElementById("frame-title"),
  frameThesis: document.getElementById("frame-thesis"),
  frameFacts: document.getElementById("frame-facts"),
  frameOpening: document.getElementById("frame-opening"),
  frameLanguage: document.getElementById("frame-language"),
  storyboardCount: document.getElementById("storyboard-count"),
  storyboardTarget: document.getElementById("storyboard-target"),
  storyboardMotion: document.getElementById("storyboard-motion"),
  storyboardList: document.getElementById("storyboard-list"),
  progressTitle: document.getElementById("progress-title"),
  progressPercent: document.getElementById("progress-percent"),
  progressFill: document.getElementById("progress-fill"),
  progressNote: document.getElementById("progress-note"),
  progressSteps: document.getElementById("progress-steps"),
  previewDestination: document.getElementById("preview-destination"),
  videoOutputPath: document.getElementById("video-output-path"),
  videoOutputCommand: document.getElementById("video-output-command"),
  videoOutputState: document.getElementById("video-output-state"),
  workspaceTabs: [...document.querySelectorAll(".workspace-tab")],
  workspacePanels: [...document.querySelectorAll(".workspace-panel")],
  previewPrevScene: document.getElementById("preview-prev-scene"),
  previewPlayToggle: document.getElementById("preview-play-toggle"),
  previewNextScene: document.getElementById("preview-next-scene"),
  videoPreviewPreset: document.getElementById("video-preview-preset"),
  videoPreviewSceneCount: document.getElementById("video-preview-scene-count"),
  videoPreviewKicker: document.getElementById("video-preview-kicker"),
  videoPreviewTitle: document.getElementById("video-preview-title"),
  videoPreviewPurpose: document.getElementById("video-preview-purpose"),
  videoPreviewVisual: document.getElementById("video-preview-visual"),
  videoPreviewRuntime: document.getElementById("video-preview-runtime"),
  videoPreviewProgressFill: document.getElementById("video-preview-progress-fill"),
  videoPreviewProgressLabel: document.getElementById("video-preview-progress-label"),
  videoPreviewMarkers: document.getElementById("video-preview-markers"),
  videoPreviewStatus: document.getElementById("video-preview-status"),
  videoPreviewNote: document.getElementById("video-preview-note"),
  tabs: [...document.querySelectorAll(".tab")],
  panels: [...document.querySelectorAll(".tab-panel")],
};

bindForm();
bindTabs();
bindWorkspaceTabs();
bindVideoPreviewControls();
setActiveWorkspaceTab(activeWorkspaceTab, { persist: false });
renderScenes();
renderOutputs();
renderSpecs();
renderCreationPreview();
renderProgressPanel();
renderVideoPreview();

function loadState() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return structuredClone(defaultState);
    }

    return normalizeAppState(JSON.parse(stored));
  } catch (error) {
    return structuredClone(defaultState);
  }
}

function saveState() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function loadWorkspaceTab() {
  try {
    const stored = window.localStorage.getItem(WORKSPACE_TAB_KEY);
    return isValidWorkspaceTab(stored) ? stored : "plan";
  } catch (error) {
    return "plan";
  }
}

function saveWorkspaceTab(value) {
  window.localStorage.setItem(WORKSPACE_TAB_KEY, value);
}

function normalizeAppState(value) {
  const source = value && typeof value === "object" ? value : {};
  const normalized = {
    ...structuredClone(defaultState),
    ...source,
    duration: String(source.duration ?? defaultState.duration),
    scenes:
      Array.isArray(source.scenes) && source.scenes.length > 0
        ? source.scenes.map((scene, index) => normalizeScene(scene, index))
        : structuredClone(defaultState.scenes),
  };

  if (normalized.generationStatus === "running") {
    normalized.generationStatus = normalized.createdAt ? "ready" : "idle";
    normalized.generationStep = normalized.createdAt ? CREATION_STEPS.length - 1 : -1;
    normalized.generationProgress = normalized.createdAt ? 100 : 0;
    normalized.generationNote = normalized.createdAt
      ? CREATION_STEPS[CREATION_STEPS.length - 1].note
      : "";
  }

  return normalized;
}

function normalizeScene(scene, index) {
  const source = scene && typeof scene === "object" ? scene : {};
  const fallback = createSceneTemplate(index + 1);
  const durationValue = Number(source.duration ?? source.durationSeconds ?? fallback.duration);

  return {
    ...fallback,
    ...source,
    id: source.id || crypto.randomUUID(),
    label: String(source.label || fallback.label),
    duration: Number.isFinite(durationValue) ? durationValue : fallback.duration,
    purpose: String(source.purpose || fallback.purpose),
    visual: String(source.visual || fallback.visual),
  };
}

function createSceneTemplate(index = 1) {
  return {
    id: crypto.randomUUID(),
    label: `Beat ${index}`,
    duration: 12,
    purpose: "Describe the editorial purpose of this beat.",
    visual: "Describe the motion treatment, layout, and typography.",
  };
}

function replaceAppState(nextState) {
  stopCreationSequence();
  resetVideoPreview();
  Object.assign(appState, normalizeAppState(nextState));
  saveState();
  bindFormValues();
  renderScenes();
  renderOutputs();
  renderSpecs();
  renderCreationPreview();
  renderProgressPanel();
  renderVideoPreview();
}

function stopCreationSequence() {
  if (generationTimer) {
    clearTimeout(generationTimer);
    generationTimer = null;
  }
}

function setTransferStatus(message, tone = "success") {
  if (!elements.projectTransferStatus) {
    return;
  }

  if (transferStatusTimer) {
    clearTimeout(transferStatusTimer);
  }

  elements.projectTransferStatus.textContent = message;
  elements.projectTransferStatus.className = `transfer-status${tone ? ` is-${tone}` : ""}`;

  if (message) {
    transferStatusTimer = window.setTimeout(() => {
      elements.projectTransferStatus.textContent = "";
      elements.projectTransferStatus.className = "transfer-status";
      transferStatusTimer = null;
    }, 2800);
  }
}

function bindWorkspaceTabs() {
  elements.workspaceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveWorkspaceTab(tab.dataset.workspaceTab);
    });
  });
}

function setActiveWorkspaceTab(target, options = {}) {
  const nextTab = isValidWorkspaceTab(target) ? target : "plan";
  activeWorkspaceTab = nextTab;

  elements.workspaceTabs.forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.workspaceTab === nextTab);
  });

  elements.workspacePanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.workspacePanel === nextTab);
  });

  if (options.persist !== false) {
    saveWorkspaceTab(nextTab);
  }
}

function bindVideoPreviewControls() {
  elements.previewPlayToggle.addEventListener("click", () => {
    toggleVideoPreview();
  });

  elements.previewPrevScene.addEventListener("click", () => {
    nudgePreviewScene(-1);
  });

  elements.previewNextScene.addEventListener("click", () => {
    nudgePreviewScene(1);
  });
}

function toggleVideoPreview() {
  if (previewPlayer.isPlaying) {
    pauseVideoPreview();
    return;
  }

  playVideoPreview();
}

function playVideoPreview() {
  if (appState.scenes.length === 0) {
    renderVideoPreview();
    return;
  }

  if (isVideoPreviewComplete()) {
    previewPlayer.sceneIndex = 0;
    previewPlayer.sceneElapsedMs = 0;
  }

  if (previewFrameId) {
    window.cancelAnimationFrame(previewFrameId);
  }

  previewPlayer.isPlaying = true;
  previewPlayer.sceneStartedAt = window.performance.now() - previewPlayer.sceneElapsedMs;
  setActiveWorkspaceTab("preview");
  renderVideoPreview();
  previewFrameId = window.requestAnimationFrame(stepVideoPreview);
}

function pauseVideoPreview() {
  previewPlayer.isPlaying = false;
  if (previewFrameId) {
    window.cancelAnimationFrame(previewFrameId);
    previewFrameId = null;
  }
  renderVideoPreview();
}

function resetVideoPreview() {
  pauseVideoPreview();
  previewPlayer.sceneIndex = 0;
  previewPlayer.sceneElapsedMs = 0;
}

function stepVideoPreview(timestamp) {
  ensureVideoPreviewState();
  if (!previewPlayer.isPlaying) {
    return;
  }

  const currentScene = appState.scenes[previewPlayer.sceneIndex];
  if (!currentScene) {
    pauseVideoPreview();
    return;
  }

  const sceneDurationMs = getVideoPreviewSceneDurationMs(currentScene);
  previewPlayer.sceneElapsedMs = Math.max(0, timestamp - previewPlayer.sceneStartedAt);

  if (previewPlayer.sceneElapsedMs >= sceneDurationMs) {
    if (previewPlayer.sceneIndex >= appState.scenes.length - 1) {
      previewPlayer.sceneElapsedMs = sceneDurationMs;
      previewPlayer.isPlaying = false;
      previewFrameId = null;
      renderVideoPreview();
      return;
    }

    previewPlayer.sceneIndex += 1;
    previewPlayer.sceneElapsedMs = 0;
    previewPlayer.sceneStartedAt = timestamp;
  }

  renderVideoPreview();
  previewFrameId = window.requestAnimationFrame(stepVideoPreview);
}

function nudgePreviewScene(direction) {
  if (appState.scenes.length === 0) {
    return;
  }

  const nextIndex = clamp(previewPlayer.sceneIndex + direction, 0, appState.scenes.length - 1);
  jumpToPreviewScene(nextIndex);
}

function jumpToPreviewScene(index) {
  if (appState.scenes.length === 0) {
    return;
  }

  previewPlayer.sceneIndex = clamp(index, 0, appState.scenes.length - 1);
  previewPlayer.sceneElapsedMs = 0;

  if (previewPlayer.isPlaying) {
    previewPlayer.sceneStartedAt = window.performance.now();
  }

  renderVideoPreview();
}

function bindForm() {
  const fields = [
    "projectTitle",
    "coreThesis",
    "duration",
    "aspectRatio",
    "stylePreset",
    "motionProfile",
    "renderPreset",
    "narration",
    "keyFacts",
  ];

  fields.forEach((field) => {
    const input = elements.form.elements[field];
    input.value = appState[field];
    input.addEventListener("input", () => {
      appState[field] = input.value;
      markPreviewDirty();
      sync();
    });
  });

  elements.addScene.addEventListener("click", () => {
    appState.scenes.push(createSceneTemplate(appState.scenes.length + 1));
    markPreviewDirty();
    sync();
  });

  elements.resetDemo.addEventListener("click", () => {
    replaceAppState(structuredClone(defaultState));
    setTransferStatus("Demo reset to the default documentary brief.");
  });

  elements.createBlueprint.addEventListener("click", () => {
    startCreationSequence();
  });

  elements.applyLaptopPreset.addEventListener("click", () => {
    appState.renderPreset = "720p-performance";
    appState.motionProfile = "Measured";
    markPreviewDirty();
    bindFormValues();
    sync({ rerenderScenes: false });
  });

  elements.downloadProps.addEventListener("click", () => {
    downloadJsonFile("props.json", buildPropsJson());
    setTransferStatus("props.json downloaded.");
  });

  elements.exportProject.addEventListener("click", () => {
    const filename = `${safeSlug(appState.projectTitle)}-project.json`;
    downloadJsonFile(filename, buildProjectExport());
    setTransferStatus(`Project exported as ${filename}.`);
  });

  elements.importProject.addEventListener("click", () => {
    elements.importProjectFile.click();
  });

  elements.importProjectFile.addEventListener("change", async (event) => {
    const [file] = event.target.files || [];
    event.target.value = "";

    if (!file) {
      return;
    }

    try {
      const parsed = JSON.parse(await file.text());
      replaceAppState(parseImportedProject(parsed));
      setTransferStatus(`Imported ${file.name}.`);
    } catch (error) {
      setTransferStatus(error.message || "Project import failed.", "error");
    }
  });

  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-copy-target");
      const node = document.getElementById(targetId);
      if (!node) {
        return;
      }

      const originalLabel = button.textContent;

      try {
        await navigator.clipboard.writeText(node.textContent);
        button.textContent = "Copied";
      } catch (error) {
        button.textContent = "Use localhost to copy";
      }

      window.setTimeout(() => {
        button.textContent = originalLabel;
      }, 1400);
    });
  });
}

function bindFormValues() {
  Object.entries(appState).forEach(([key, value]) => {
    if (!elements.form.elements[key]) {
      return;
    }
    elements.form.elements[key].value = value;
  });
}

function bindTabs() {
  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      elements.tabs.forEach((item) => item.classList.toggle("is-active", item === tab));
      elements.panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.dataset.panel === target);
      });
    });
  });
}

function renderScenes() {
  const template = document.getElementById("scene-template");
  elements.sceneList.innerHTML = "";

  appState.scenes.forEach((scene, index) => {
    const fragment = template.content.cloneNode(true);
    fragment.querySelector(".scene-title").textContent = `Scene ${index + 1}`;

    const labelInput = fragment.querySelector(".scene-label");
    const durationInput = fragment.querySelector(".scene-duration");
    const purposeInput = fragment.querySelector(".scene-purpose");
    const visualInput = fragment.querySelector(".scene-visual");
    const duplicateButton = fragment.querySelector(".duplicate-scene");
    const removeButton = fragment.querySelector(".remove-scene");

    labelInput.value = scene.label;
    durationInput.value = scene.duration;
    purposeInput.value = scene.purpose;
    visualInput.value = scene.visual;

    labelInput.addEventListener("input", (event) => updateScene(scene.id, "label", event.target.value));
    durationInput.addEventListener("input", (event) =>
      updateScene(scene.id, "duration", Number(event.target.value || 0))
    );
    purposeInput.addEventListener("input", (event) =>
      updateScene(scene.id, "purpose", event.target.value)
    );
    visualInput.addEventListener("input", (event) =>
      updateScene(scene.id, "visual", event.target.value)
    );

    duplicateButton.addEventListener("click", () => {
      duplicateScene(scene.id);
    });

    removeButton.addEventListener("click", () => {
      if (appState.scenes.length === 1) {
        return;
      }
      appState.scenes = appState.scenes.filter((item) => item.id !== scene.id);
      markPreviewDirty();
      sync();
    });

    elements.sceneList.appendChild(fragment);
  });
}

function duplicateScene(id) {
  const sceneIndex = appState.scenes.findIndex((item) => item.id === id);
  if (sceneIndex === -1) {
    return;
  }

  const source = appState.scenes[sceneIndex];
  const duplicate = normalizeScene(
    {
      ...source,
      id: crypto.randomUUID(),
      label: `${source.label} copy`,
    },
    sceneIndex + 1
  );

  appState.scenes.splice(sceneIndex + 1, 0, duplicate);
  markPreviewDirty();
  sync();
}

function updateScene(id, field, value) {
  const scene = appState.scenes.find((item) => item.id === id);
  if (!scene) {
    return;
  }
  scene[field] = value;
  markPreviewDirty();
  sync({ rerenderScenes: false });
}

function sync(options = {}) {
  saveState();
  if (options.rerenderScenes !== false) {
    renderScenes();
  }
  renderOutputs();
  renderSpecs();
  renderCreationPreview();
  renderProgressPanel();
  renderVideoPreview();
}

function renderOutputs() {
  elements.promptOutput.textContent = buildAgentPrompt();
  elements.propsOutput.textContent = buildPropsJson();
  elements.workflowOutput.textContent = buildWorkflow();
  elements.apiOutput.textContent = buildApiNotes();
}

function buildAgentPrompt() {
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  const sceneLines = appState.scenes
    .map(
      (scene, index) =>
        `${index + 1}. ${scene.label} (${scene.duration}s)\n- Purpose: ${scene.purpose}\n- Visual: ${scene.visual}`
    )
    .join("\n\n");

  return [
    `Create a Remotion composition called "${safeSlug(appState.projectTitle)}".`,
    `This should be a ${appState.duration}-second ${appState.aspectRatio} documentary-style explainer at ${renderConfig.width}x${renderConfig.height}.`,
    `Use the "${appState.stylePreset}" visual direction with ${withIndefiniteArticle(
      `"${appState.motionProfile}" motion profile`
    )}.`,
    `Use the "${renderConfig.label}" render preset at ${renderConfig.fps} fps.`,
    "",
    "Editorial brief:",
    appState.coreThesis,
    "",
    "Narration or script notes:",
    appState.narration,
    "",
    "Key facts and rules:",
    appState.keyFacts,
    "",
    "Scene plan:",
    sceneLines,
    "",
    "Design constraints:",
    "- Documentary tone, not hype.",
    "- Prefer serif display headlines and clean sans-serif supporting text.",
    "- Use quote cards, route maps, timelines, lower thirds, and measured transitions when appropriate.",
    "- Avoid bouncing motion and avoid cluttered layouts.",
    "- Keep it performant enough for a mid-range Windows laptop.",
    `- ${renderConfig.guidance}`,
    "",
    "Implementation requirements:",
    "- Build reusable Remotion components for title card, lower third, quote card, timeline, and map callout.",
    "- Put scene sequencing in the main composition and keep styles centralized.",
    "- Finish with a render command example for local output.",
  ].join("\n");
}

function buildPropsJson() {
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  const payload = {
    projectTitle: appState.projectTitle,
    slug: safeSlug(appState.projectTitle),
    durationSeconds: Number(appState.duration),
    fps: renderConfig.fps,
    width: renderConfig.width,
    height: renderConfig.height,
    aspectRatio: appState.aspectRatio,
    stylePreset: appState.stylePreset,
    motionProfile: appState.motionProfile,
    renderPreset: appState.renderPreset,
    renderPresetLabel: renderConfig.label,
    performanceNotes: renderConfig.notes,
    thesis: appState.coreThesis,
    narration: appState.narration,
    keyFacts: splitLines(appState.keyFacts),
    scenes: appState.scenes.map((scene, index) => ({
      order: index + 1,
      label: scene.label,
      durationSeconds: Number(scene.duration),
      purpose: scene.purpose,
      visual: scene.visual,
    })),
  };

  return JSON.stringify(payload, null, 2);
}

function buildProjectExport() {
  return JSON.stringify(
    {
      format: PROJECT_FILE_FORMAT,
      version: PROJECT_FILE_VERSION,
      exportedAt: new Date().toISOString(),
      state: {
        ...appState,
        scenes: appState.scenes.map((scene) => ({ ...scene })),
      },
    },
    null,
    2
  );
}

function parseImportedProject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Import file must be a JSON object.");
  }

  if ("state" in value) {
    if (value.format && value.format !== PROJECT_FILE_FORMAT) {
      throw new Error("This file is not a Doc Video Studio project export.");
    }

    return value.state;
  }

  return value;
}

function downloadJsonFile(filename, content) {
  const blob = new Blob([content], { type: "application/json" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

function buildWorkflow() {
  const slug = safeSlug(appState.projectTitle);
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  return [
    `Current preset: ${renderConfig.label} (${renderConfig.width}x${renderConfig.height} at ${renderConfig.fps} fps)`,
    "",
    "1. Create the Remotion project",
    "npx create-video@latest",
    "",
    "2. Start local preview",
    "npm install",
    "npm run dev",
    "",
    "3. Open Codex in the Remotion project folder and paste the generated prompt from this app",
    "codex",
    "",
    "4. Save the exported JSON as props.json",
    "",
    "5. Render locally",
    `npx remotion render ${slug} out/video.mp4 --props=props.json`,
    "",
    "Local workflow tips:",
    `- ${renderConfig.notes[0]}`,
    `- ${renderConfig.notes[1]}`,
    "- Keep Chrome tabs light while rendering on this laptop.",
    "- Pre-render heavy background loops if a scene gets expensive.",
  ].join("\n");
}

function buildApiNotes() {
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  return [
    "You do not need an API to use this workflow locally.",
    "",
    "No API required:",
    "- Build the UI locally.",
    "- Run Remotion locally.",
    "- Render with local Node + FFmpeg.",
    "- Use Codex in the terminal as your coding agent.",
    "",
    "API becomes optional when you want extras:",
    "- LLM API for auto-writing scripts or scene briefs from one sentence.",
    "- TTS API for synthetic narration.",
    "- Asset APIs for stock footage, maps, or archival search.",
    "- Cloud rendering if local renders become too slow.",
    "",
    "Best recommendation for this machine:",
    `Start with "${renderConfig.label}" in a no-API local workflow. Only add APIs after the composition system is already working.`,
  ].join("\n");
}

function renderSpecs() {
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  const specEntries = [
    ["Target render", `${renderConfig.label} (${renderConfig.width}x${renderConfig.height})`],
    ["CPU", `${machineSpecs.cpu} (${machineSpecs.cores})`],
    ["RAM", machineSpecs.ram],
    ["GPU", machineSpecs.gpu],
    ["Node", machineSpecs.node],
    ["FFmpeg", machineSpecs.ffmpeg],
    ["Free storage", machineSpecs.storage],
  ];

  elements.specsGrid.innerHTML = "";
  specEntries.forEach(([label, value]) => {
    const item = document.createElement("article");
    item.className = "spec-item";
    item.innerHTML = `
      <p class="spec-label">${label}</p>
      <p class="spec-value">${value}</p>
    `;
    elements.specsGrid.appendChild(item);
  });

  const verdict = getReadinessVerdict();
  elements.readinessBadge.textContent = verdict.label;
  elements.readinessBadge.className = `badge ${verdict.tone}`;
  elements.specsVerdict.textContent = verdict.body;
}

function renderCreationPreview() {
  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  const facts = splitLines(appState.keyFacts).slice(0, 3);
  const firstScene = appState.scenes[0];

  elements.framePreset.textContent = renderConfig.label;
  elements.frameRuntime.textContent = `${appState.duration}s at ${renderConfig.fps} fps`;
  elements.frameTitle.textContent = appState.projectTitle || "Untitled documentary";
  elements.frameThesis.textContent =
    appState.coreThesis || "Add a thesis to shape the documentary angle.";
  elements.frameOpening.textContent =
    firstScene?.purpose || "Add a first scene to define the opening move.";
  elements.frameLanguage.textContent = `${appState.stylePreset} look with ${appState.motionProfile.toLowerCase()} motion.`;

  elements.frameFacts.innerHTML = "";
  if (facts.length === 0) {
    const chip = document.createElement("span");
    chip.className = "frame-fact";
    chip.textContent = "Add key facts to sharpen the preview.";
    elements.frameFacts.appendChild(chip);
  } else {
    facts.forEach((fact) => {
      const chip = document.createElement("span");
      chip.className = "frame-fact";
      chip.textContent = fact;
      elements.frameFacts.appendChild(chip);
    });
  }

  elements.storyboardCount.textContent = `${appState.scenes.length} ${pluralize(
    appState.scenes.length,
    "beat"
  )}`;
  elements.storyboardTarget.textContent = `${renderConfig.width}x${renderConfig.height}`;
  elements.storyboardMotion.textContent = appState.motionProfile;

  elements.storyboardList.innerHTML = "";
  appState.scenes.forEach((scene, index) => {
    const beat = document.createElement("article");
    beat.className = "storybeat";

    const title = escapeHtml(scene.label || `Scene ${index + 1}`);
    const purpose = escapeHtml(scene.purpose || "Add a purpose for this scene.");
    const visual = escapeHtml(scene.visual || "Add a visual treatment.");

    beat.innerHTML = `
      <div class="storybeat-top">
        <h4>${index + 1}. ${title}</h4>
        <span class="storybeat-time">${scene.duration || 0}s</span>
      </div>
      <p class="storybeat-purpose">${purpose}</p>
      <p class="storybeat-visual">${visual}</p>
    `;

    elements.storyboardList.appendChild(beat);
  });

  const status = getCreationStatus();
  elements.creationState.textContent = status.label;
  elements.creationState.className = `badge ${status.tone}`;
  elements.creationTime.textContent = status.time;
}

function renderVideoPreview() {
  ensureVideoPreviewState();

  const renderConfig = getRenderConfig(appState.renderPreset, appState.aspectRatio);
  const scenes = appState.scenes;
  const scene = scenes[previewPlayer.sceneIndex];
  const totalDurationMs = getVideoPreviewTotalDurationMs();
  const elapsedMs = getVideoPreviewElapsedMs();
  const progress = totalDurationMs > 0 ? Math.min(100, (elapsedMs / totalDurationMs) * 100) : 0;
  const isComplete = isVideoPreviewComplete();
  const hasScenes = Boolean(scene);

  elements.videoPreviewPreset.textContent = `${renderConfig.label} preview`;
  elements.videoPreviewProgressFill.style.width = `${progress}%`;
  elements.videoPreviewProgressLabel.textContent = hasScenes
    ? `${Math.round(progress)}% through the storyboard preview`
    : "Add a scene to enable preview playback";

  if (!hasScenes) {
    elements.videoPreviewSceneCount.textContent = "No scenes yet";
    elements.videoPreviewKicker.textContent = "Storyboard preview";
    elements.videoPreviewTitle.textContent = "Add scene beats to preview the flow";
    elements.videoPreviewPurpose.textContent =
      "This stage plays a compressed version of your sequence so you can test the narrative order before rendering.";
    elements.videoPreviewVisual.textContent = "Scene visuals will appear here.";
    elements.videoPreviewRuntime.textContent = "No preview timing available";
    elements.videoPreviewStatus.textContent = "Waiting for scenes";
    elements.videoPreviewStatus.className = "badge caution";
    elements.videoPreviewNote.textContent =
      "Once you add scenes, this player will step through them like a rough editorial preview.";
    elements.previewPlayToggle.textContent = "Play preview";
    elements.previewPrevScene.disabled = true;
    elements.previewNextScene.disabled = true;
    renderVideoPreviewMarkers();
    return;
  }

  const sceneDurationMs = getVideoPreviewSceneDurationMs(scene);
  elements.videoPreviewSceneCount.textContent = `Scene ${previewPlayer.sceneIndex + 1} of ${scenes.length}`;
  elements.videoPreviewKicker.textContent = `${appState.projectTitle || "Documentary"} storyboard preview`;
  elements.videoPreviewTitle.textContent = scene.label || `Scene ${previewPlayer.sceneIndex + 1}`;
  elements.videoPreviewPurpose.textContent =
    scene.purpose || "Add a purpose to make this beat clearer.";
  elements.videoPreviewVisual.textContent =
    scene.visual || "Add a visual treatment to sharpen the stage direction.";
  elements.videoPreviewRuntime.textContent = `${scene.duration || 0}s beat compressed to ${formatPreviewDuration(
    sceneDurationMs
  )}`;
  elements.previewPrevScene.disabled = previewPlayer.sceneIndex === 0;
  elements.previewNextScene.disabled = previewPlayer.sceneIndex === scenes.length - 1;
  elements.previewPlayToggle.textContent = previewPlayer.isPlaying
    ? "Pause preview"
    : isComplete
      ? "Replay preview"
      : "Play preview";

  const statusTone = previewPlayer.isPlaying ? "ready" : isComplete ? "ready" : "caution";
  const statusLabel = previewPlayer.isPlaying ? "Playing" : isComplete ? "Preview complete" : "Paused";
  elements.videoPreviewStatus.textContent = statusLabel;
  elements.videoPreviewStatus.className = `badge ${statusTone}`;
  elements.videoPreviewNote.textContent = previewPlayer.isPlaying
    ? "This is a compressed scene-flow preview so you can sanity-check pacing without rendering a full MP4."
    : isComplete
      ? "Preview finished. Press replay to run the sequence again or jump to a beat below."
      : "Use this stage to check the order, rhythm, and emphasis of your scenes before rendering.";

  renderVideoPreviewMarkers();
}

function renderVideoPreviewMarkers() {
  elements.videoPreviewMarkers.innerHTML = "";

  appState.scenes.forEach((scene, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `video-marker${index === previewPlayer.sceneIndex ? " is-active" : ""}${
      index < previewPlayer.sceneIndex || (isVideoPreviewComplete() && index !== previewPlayer.sceneIndex)
        ? " is-complete"
        : ""
    }`;
    button.textContent = `${index + 1}. ${scene.label || `Scene ${index + 1}`}`;
    button.title = `${scene.label || `Scene ${index + 1}`} (${scene.duration || 0}s)`;
    button.addEventListener("click", () => {
      jumpToPreviewScene(index);
    });
    elements.videoPreviewMarkers.appendChild(button);
  });
}

function renderProgressPanel() {
  const slug = safeSlug(appState.projectTitle);
  const outputPath = `out/${slug}.mp4`;
  const outputCommand = `npx remotion render ${slug} ${outputPath} --props=props.json`;
  const progressState = getProgressState();
  const currentStep = progressState.stepIndex >= 0 ? CREATION_STEPS[progressState.stepIndex] : null;

  elements.progressTitle.textContent = currentStep?.title || "Waiting to create";
  elements.progressPercent.textContent = `${progressState.progress}%`;
  elements.progressFill.style.width = `${progressState.progress}%`;
  elements.progressNote.textContent = progressState.note;

  elements.progressSteps.innerHTML = "";
  CREATION_STEPS.forEach((step, index) => {
    const item = document.createElement("article");
    const isDone = index < progressState.stepIndex || progressState.status === "ready";
    const isActive = index === progressState.stepIndex && progressState.status === "running";
    item.className = `progress-step${isDone ? " is-done" : ""}${isActive ? " is-active" : ""}`;
    item.innerHTML = `
      <p class="progress-step-title">${step.title}</p>
      <p class="progress-step-note">${step.note}</p>
    `;
    elements.progressSteps.appendChild(item);
  });

  elements.previewDestination.textContent = appState.createdAt
    ? "Visible in the Creation panel above."
    : "Will appear in the Creation panel after you press Create video.";
  elements.videoOutputPath.textContent = outputPath;
  elements.videoOutputCommand.textContent = outputCommand;
  elements.videoOutputState.textContent = getOutputStateMessage();

  if (appState.generationStatus === "running") {
    elements.createBlueprint.disabled = true;
    elements.createBlueprint.textContent = "Creating...";
  } else if (appState.createdAt) {
    elements.createBlueprint.disabled = false;
    elements.createBlueprint.textContent = "Create again";
  } else {
    elements.createBlueprint.disabled = false;
    elements.createBlueprint.textContent = "Create video";
  }
}

function getCreationStatus() {
  if (!appState.createdAt) {
    return {
      label: "Draft mode",
      tone: "caution",
      time: "Press Create video to lock this preview.",
    };
  }

  if (appState.previewDirty) {
    return {
      label: "Needs refresh",
      tone: "caution",
      time: `Edited after ${formatCreatedAt(appState.createdAt)}`,
    };
  }

  return {
    label: "Creation ready",
    tone: "ready",
    time: `Created ${formatCreatedAt(appState.createdAt)}`,
  };
}

function getOutputStateMessage() {
  if (appState.generationStatus === "running") {
    return "Blueprint generation is in progress. This static app is not rendering the MP4 yet.";
  }

  if (appState.previewDirty) {
    return "Inputs changed after creation. Press Create video again, then run the render command.";
  }

  if (appState.createdAt) {
    return "Blueprint ready. Run the render command in your Remotion project to create the MP4.";
  }

  return "No output package created yet. Press Create video to prepare the preview and render path.";
}

function getProgressState() {
  if (appState.generationStatus === "running") {
    return {
      status: "running",
      stepIndex: appState.generationStep,
      progress: appState.generationProgress || 0,
      note:
        appState.generationNote ||
        "Generating the documentary package now.",
    };
  }

  if (appState.previewDirty) {
    return {
      status: "stale",
      stepIndex: CREATION_STEPS.length - 1,
      progress: 100,
      note: "Inputs changed. Press Create video again to refresh the preview and output package.",
    };
  }

  if (appState.createdAt) {
    return {
      status: "ready",
      stepIndex: CREATION_STEPS.length - 1,
      progress: 100,
      note: CREATION_STEPS[CREATION_STEPS.length - 1].note,
    };
  }

  return {
    status: "idle",
    stepIndex: -1,
    progress: 0,
    note: "Press Create video to generate the blueprint and prepare the output package.",
  };
}

function getReadinessVerdict() {
  if (appState.renderPreset === "720p-performance") {
    return {
      label: "Comfortable at 720p",
      tone: "ready",
      body:
        "This is the best preset for your current laptop. It keeps previews and local renders noticeably lighter while still being good enough for documentary explainers, narration tests, and polished draft exports.",
    };
  }

  if (appState.renderPreset === "1080p-final") {
    return {
      label: "Usable but slower",
      tone: "limit",
      body:
        "You can attempt 1080p final renders on this laptop, but expect slower previews, heavier RAM pressure, and longer exports. Keep scenes lean and avoid stacking too many blur, glow, or layered background effects.",
    };
  }

  return {
    label: "Ready with guardrails",
    tone: "caution",
    body:
      "This laptop is a workable fit for 1080p documentary explainers, talking-point videos, and short motion systems. It is not the ideal box for 4K output, dense particle effects, or many layered blur-heavy scenes. Keep renders focused, close extra apps, and prefer measured animation over visually expensive effects.",
  };
}

function ensureVideoPreviewState() {
  if (appState.scenes.length === 0) {
    previewPlayer.sceneIndex = 0;
    previewPlayer.sceneElapsedMs = 0;
    previewPlayer.isPlaying = false;
    if (previewFrameId) {
      window.cancelAnimationFrame(previewFrameId);
      previewFrameId = null;
    }
    return;
  }

  previewPlayer.sceneIndex = clamp(previewPlayer.sceneIndex, 0, appState.scenes.length - 1);
  const currentScene = appState.scenes[previewPlayer.sceneIndex];
  const maxElapsed = getVideoPreviewSceneDurationMs(currentScene);
  previewPlayer.sceneElapsedMs = clamp(previewPlayer.sceneElapsedMs, 0, maxElapsed);
}

function getVideoPreviewSceneDurationMs(scene) {
  return clamp(
    Number(scene?.duration || 0) * PREVIEW_SCENE_MS_PER_SECOND,
    PREVIEW_MIN_SCENE_MS,
    PREVIEW_MAX_SCENE_MS
  );
}

function getVideoPreviewTotalDurationMs() {
  return appState.scenes.reduce((total, scene) => total + getVideoPreviewSceneDurationMs(scene), 0);
}

function getVideoPreviewElapsedMs() {
  return appState.scenes.reduce((total, scene, index) => {
    if (index < previewPlayer.sceneIndex) {
      return total + getVideoPreviewSceneDurationMs(scene);
    }

    if (index === previewPlayer.sceneIndex) {
      return total + Math.min(previewPlayer.sceneElapsedMs, getVideoPreviewSceneDurationMs(scene));
    }

    return total;
  }, 0);
}

function isVideoPreviewComplete() {
  if (appState.scenes.length === 0) {
    return false;
  }

  if (previewPlayer.isPlaying) {
    return false;
  }

  const lastIndex = appState.scenes.length - 1;
  return (
    previewPlayer.sceneIndex === lastIndex &&
    previewPlayer.sceneElapsedMs >= getVideoPreviewSceneDurationMs(appState.scenes[lastIndex])
  );
}

function formatPreviewDuration(durationMs) {
  return `${(durationMs / 1000).toFixed(1)}s preview`;
}

function getRenderConfig(renderPreset, aspectRatio) {
  const presetMap = {
    "720p-performance": {
      label: "720p Performance",
      baseWidth: 1280,
      baseHeight: 720,
      fps: 30,
      guidance: "Favor lighter shadows, lighter blur, fewer simultaneous layers, and faster iteration cycles.",
      notes: [
        "Use this preset for fast drafts, narration timing, and everyday iteration.",
        "Upgrade to 1080p later only if the composition remains reasonably lightweight.",
      ],
    },
    "1080p-standard": {
      label: "1080p Standard",
      baseWidth: 1920,
      baseHeight: 1080,
      fps: 30,
      guidance: "Keep effect counts moderate and avoid blur-heavy or particle-heavy scenes.",
      notes: [
        "Use this for cleaner client-facing exports when the timeline is still moderate.",
        "Close extra apps before rendering to reduce RAM pressure.",
      ],
    },
    "1080p-final": {
      label: "1080p Final",
      baseWidth: 1920,
      baseHeight: 1080,
      fps: 30,
      guidance: "Treat this as a final-export mode and optimize scenes aggressively before rendering.",
      notes: [
        "Use this only when the edit is already locked and most experimentation is done.",
        "Avoid long dense scenes with stacked blur, shadows, and animated background systems.",
      ],
    },
  };

  const preset = presetMap[renderPreset] || presetMap["720p-performance"];
  let width = preset.baseWidth;
  let height = preset.baseHeight;

  if (aspectRatio === "9:16") {
    width = preset.baseHeight;
    height = preset.baseWidth;
  } else if (aspectRatio === "1:1") {
    width = Math.min(preset.baseWidth, preset.baseHeight);
    height = width;
  }

  return {
    ...preset,
    width,
    height,
  };
}

function isValidWorkspaceTab(value) {
  return ["plan", "preview", "outputs", "machine"].includes(value);
}

function safeSlug(value) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "doc-story"
  );
}

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

function withIndefiniteArticle(phrase) {
  const normalized = phrase.trim().replace(/^[^a-z]+/i, "");
  return /^[aeiou]/i.test(normalized) ? `an ${phrase}` : `a ${phrase}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function splitLines(value) {
  return value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function markPreviewDirty() {
  if (appState.createdAt) {
    appState.previewDirty = true;
    appState.generationStatus = "stale";
    appState.generationStep = CREATION_STEPS.length - 1;
    appState.generationProgress = 100;
    appState.generationNote = "Inputs changed. Press Create video again to refresh the preview and output package.";
  }
}

function formatCreatedAt(value) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch (error) {
    return "just now";
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function startCreationSequence() {
  if (generationTimer) {
    clearTimeout(generationTimer);
  }

  setActiveWorkspaceTab("preview");
  appState.generationStatus = "running";
  appState.generationStep = -1;
  appState.generationProgress = 0;
  appState.generationNote = "Starting the documentary package build.";
  appState.previewDirty = false;

  elements.createBlueprint.disabled = true;
  elements.createBlueprint.textContent = "Creating...";
  renderProgressPanel();
  saveState();

  advanceCreationStep(0);
}

function advanceCreationStep(index) {
  const step = CREATION_STEPS[index];
  if (!step) {
    appState.createdAt = new Date().toISOString();
    appState.previewDirty = false;
    appState.generationStatus = "ready";
    appState.generationStep = CREATION_STEPS.length - 1;
    appState.generationProgress = 100;
    appState.generationNote = CREATION_STEPS[CREATION_STEPS.length - 1].note;

    saveState();
    setActiveWorkspaceTab("preview");
    renderCreationPreview();
    renderProgressPanel();
    elements.createBlueprint.disabled = false;
    elements.createBlueprint.textContent = "Create again";
    document.querySelector(".preview-panel")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    generationTimer = null;
    return;
  }

  appState.generationStatus = "running";
  appState.generationStep = index;
  appState.generationProgress = step.progress;
  appState.generationNote = step.note;

  saveState();
  renderProgressPanel();

  generationTimer = window.setTimeout(() => {
    advanceCreationStep(index + 1);
  }, 420);
}
