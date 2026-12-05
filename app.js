'use strict';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

// Native controls stay available even without JavaScript; the poster button is an enhancement.
const overviewVideo = $('#overview-video');
const overviewPlay = $('#overview-play');
overviewVideo.controls = false;
overviewVideo.tabIndex = -1;
overviewPlay.hidden = false;
overviewPlay.addEventListener('click', async () => {
  overviewVideo.controls = true;
  overviewVideo.tabIndex = 0;
  try {
    await overviewVideo.play();
    overviewVideo.focus({preventScroll: true});
  } catch {
    overviewPlay.hidden = false;
    // The native player and direct video link remain available if playback is blocked.
  }
});
overviewVideo.addEventListener('play', () => { overviewPlay.hidden = true; });
overviewVideo.addEventListener('ended', () => {
  $('#overview-play-label').textContent = 'Replay overview';
  overviewPlay.hidden = false;
});

const sceneData = {
  bedroom: {
    name: 'sunlit bedroom', input: 'bedroom-input',
    edits: [
      ['reconstruction','Reconstruction','RECONSTRUCTED SCENE','Explicit geometry, materials, and lighting. Ready to edit.'],
      ['clay','White model','WHITE MODEL','Inspect the recovered scene geometry without the original materials.'],
      ['blinds','Half-close the blinds','GEOMETRY EDIT','Rotate the blinds and observe the resulting pattern of light and shadow.'],
      ['painting','Insert a painting','OBJECT INSERTION','Add a painting to the wall of the reconstructed scene.'],
      ['neon','Cyberpunk lighting','RELIGHTING','Change the illumination to cyan and magenta in the same reconstructed space.']
    ]
  },
  winter: {
    name: 'winter still life', input: 'winter-input',
    edits: [
      ['reconstruction','Reconstruction','RECONSTRUCTED SCENE','An executable tabletop scene with explicit objects, materials, and light.'],
      ['clay','White model','WHITE MODEL','Inspect the geometry behind the winter tabletop composition.'],
      ['glass','Make the desk glass','MATERIAL EDIT','Change the desktop material and render its reflection and transmission.'],
      ['globe','Add a crystal ball','OBJECT INSERTION','Insert a crystal ball with colored illumination into the reconstructed scene.'],
      ['textures','Vivid textures','TEXTURE EDIT','Replace surface textures while preserving an editable scene.']
    ]
  }
};
let currentScene = 'bedroom';
function setEdit(editKey) {
  const scene = sceneData[currentScene];
  const edit = scene.edits.find((item) => item[0] === editKey);
  $('#scene-output').src = `assets/${currentScene}-${editKey}.webp`;
  $('#scene-output').alt = `${scene.name}: ${edit[1]}, as shown in Figure 1 of the paper`;
  $('#output-label').textContent = edit[2];
  $('#scene-caption').textContent = edit[3];
  $$('#edit-buttons button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.edit === editKey)));
}
$$('.segmented button[data-scene]').forEach((button) => button.addEventListener('click', () => {
  currentScene = button.dataset.scene;
  const scene = sceneData[currentScene];
  $$('.segmented button[data-scene]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  $('#scene-input').src = `assets/${scene.input}.webp`;
  $('#scene-input').alt = `Input image of the ${scene.name}`;
  $('#edit-buttons').replaceChildren(...scene.edits.map(([key, label]) => {
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.dataset.edit = key;
    editButton.textContent = label;
    return editButton;
  }));
  setEdit('reconstruction');
}));
$('#edit-buttons').addEventListener('click', (event) => {
  const button = event.target.closest('[data-edit]');
  if (button) setEdit(button.dataset.edit);
});
const comparisons = [
  ['Recovering backlit structure','Recovering foreground structure against a bright window.','backlit scene'],
  ['Local lights, global structure','Warm local lighting and bedside lamp placement.','bedside lamps'],
  ['A large interior, coherently lit','Window light, ceiling illumination, and the hall layout.','large interior'],
  ['Multiple lighting cues','Balancing local and background illumination.','mixed-lighting room'],
  ['Reconstructing striped shadows','Structured shadows across the wall and bedding.','bedroom with striped shadows'],
  ['Beyond indoor scenes','Foreground animals within the outdoor scene.','outdoor animal scene']
];
comparisons.hard = ['Reason beyond what is visible.','A diagonal shadow constrains structure and illumination.','building with a diagonal cast shadow'];
let comparisonIndex = '0';
const comparisonRatios = ['4 / 3', '3 / 2', '4 / 3', '4 / 3', '4 / 3', '3 / 2'];
const comparisonLabels = {input: 'Input image', ours: 'LightHarness', viga: 'VIGA', '3dcodeverse': '3DCodeVerse', gpt6: 'GPT-6-Sol', scenerig: 'SceneRig'};
function updateComparison() {
  const [title, description, name] = comparisons[comparisonIndex];
  const isHard = comparisonIndex === 'hard';
  $('#reconstruction-grid').setAttribute('aria-label', title);
  $('#reconstruction-grid').dataset.scene = comparisonIndex;
  $('#compare-description').textContent = description;
  $('#reconstruction-grid').style.setProperty('--scene-ratio', isHard ? '2 / 3' : comparisonRatios[comparisonIndex]);
  $('#reconstruction-grid').classList.toggle('portrait-scene', isHard);
  $$('[data-method]').forEach((button) => {
    const method = button.dataset.method;
    const src = isHard ? `assets/hard-${method}.webp` : `assets/comparison-${comparisonIndex}-${method}.webp`;
    button.querySelector('img').src = src;
    button.querySelector('img').alt = `${comparisonLabels[method]}: ${name}`;
    button.dataset.zoom = src;
    button.dataset.caption = `${comparisonLabels[method]} · ${name}`;
    button.setAttribute('aria-label', `Enlarge ${comparisonLabels[method]}: ${name}`);
  });
  const figure = $('#compare-figure');
  figure.href = figure.dataset.zoom = `assets/${isHard ? 'hard-case' : 'qualitative'}.webp`;
  figure.dataset.caption = isHard ? 'Figure 5 · Challenging diagonal shadows' : 'Figure 4 · Complete qualitative comparison';
  $('#comparison-note').textContent = `Figure ${isHard ? '5' : '4'} · Select an image to enlarge.`;
}
$$('[data-compare-scene]').forEach((button) => button.addEventListener('click', () => {
  comparisonIndex = button.dataset.compareScene;
  $$('[data-compare-scene]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  updateComparison();
}));
function updateWipe(slider) {
  slider.closest('.wipe-canvas').style.setProperty('--position', `${slider.value}%`);
  slider.setAttribute('aria-valuetext', `${slider.value}% direct image edit revealed`);
}
$$('.wipe-slider').forEach((slider) => slider.addEventListener('input', () => updateWipe(slider)));
$$('[data-reset-wipe]').forEach((button) => button.addEventListener('click', () => {
  const slider = document.getElementById(button.dataset.resetWipe);
  slider.value = 50;
  updateWipe(slider);
}));
const ablationData = {
  evidence: {label: 'enriched evidence', observation: 'wrong layout and a missing light', caption: 'Wrong layout; missing light'},
  geometry: {label: 'geometric rubric', observation: 'a missing light', caption: 'Missing light'},
  lighting: {label: 'lighting rubric', observation: 'the wrong light shape and a missing light', caption: 'Wrong light shape; missing light'},
  memory: {label: 'lighting memory', observation: 'a missing light', caption: 'Missing light'}
};
$$('[data-ablation]').forEach((button) => button.addEventListener('click', () => {
  const key = button.dataset.ablation;
  const {label, observation, caption} = ablationData[key];
  $$('[data-ablation]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  $('#ablation-variant').src = `assets/ablation-${key}.webp`;
  $('#ablation-variant').alt = `Reconstruction without ${label}; yellow annotations identify ${observation}`;
  $('#ablation-variant-label').textContent = `Without ${label}`;
  $('#ablation-zoom').dataset.zoom = `assets/ablation-${key}.webp`;
  $('#ablation-zoom').dataset.annotation = key;
  $('#ablation-zoom').dataset.caption = `Figure 6 · Without ${label} · ${caption}`;
  $('#ablation-zoom').setAttribute('aria-label', `Enlarge ablation without ${label}`);
  $('#ablation-callouts').setAttribute('href', `assets/ablation-callouts.svg#${key}`);
  $('#ablation-observation').textContent = `Without ${label}: ${observation}. Yellow annotations follow Figure 6.`;
}));
const applicationData = {
  texture: {figure:7, file:'texture-figure', title:'Texture editing', input:'winter-input', ratio:'16 / 9', description:'Replace the tabletop, book cover, and mug textures.'},
  reflection: {figure:8, file:'reflection-figure', title:'Relighting with realistic reflections', input:'winter-input', ratio:'16 / 9', description:'Relight the scene with cyan and magenta illumination.'},
  shadow: {figure:9, file:'shadow-figure', title:'Relighting with realistic shadows', input:'shadow-input', ratio:'3 / 2', description:'Add a light source and recompute the chair’s cast shadow.'},
  insertion: {figure:10, file:'insertion-figure', title:'Harmonious object insertion', input:'bedroom-input', ratio:'4 / 3', description:'Place a framed landscape on the sunlit bedroom wall.'}
};
$$('[data-application]').forEach((button) => button.addEventListener('click', () => {
  const key = button.dataset.application;
  const data = applicationData[key];
  $$('[data-application]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  $('#app-edit').src = $('#app-edit-zoom').dataset.zoom = `assets/${key}-edit.webp`;
  $('#app-edit').alt = `${data.title}: edit rendered from the LightHarness scene`;
  $('#app-edit-zoom').dataset.caption = $('#app-edit').alt;
  $('#app-input').src = $('#app-input-zoom').dataset.zoom = `assets/${data.input}.webp`;
  $('#app-input').alt = `${data.title}: reference image before editing`;
  $('#app-input-zoom').dataset.caption = `${data.title} · Reference image`;
  $('#application-showcase').style.setProperty('--app-ratio', data.ratio);
  for (const suffix of ['direct', 'refined']) {
    $(`#app-wipe-${suffix}`).src = `assets/${key}-${suffix}.webp`;
    $(`#app-wipe-${suffix}`).alt = `${data.title}: ${suffix === 'direct' ? 'direct GPT-Image editing' : 'LightHarness scene edit with GPT-Image refinement'}`;
  }
  $('#application-slider').value = 50;
  updateWipe($('#application-slider'));
  $('#app-description').textContent = data.description;
  $('#app-figure').dataset.zoom = `assets/${data.file}.webp`;
  $('#app-figure').dataset.caption = `Figure ${data.figure} · ${data.title}`;
  $('#app-figure').textContent = `View full figure`;
}));
const dialog = $('#figure-dialog');
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-zoom]');
  if (!trigger) return;
  event.preventDefault();
  $('#dialog-image').src = trigger.dataset.zoom;
  $('#dialog-image').alt = trigger.dataset.caption;
  $('#dialog-image').classList.toggle('normalize-backlight', trigger.dataset.method === '3dcodeverse' && comparisonIndex === '0');
  dialog.classList.toggle('method-dialog', trigger.dataset.zoom === 'assets/method.svg');
  dialog.classList.toggle('ablation-dialog', Boolean(trigger.dataset.annotation));
  $('#dialog-annotations').hidden = !trigger.dataset.annotation;
  $('#dialog-callouts').setAttribute('href', trigger.dataset.annotation ? `assets/ablation-callouts.svg#${trigger.dataset.annotation}` : '');
  $('#dialog-caption').textContent = trigger.dataset.caption;
  dialog.showModal();
});
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

// Lazy-load WebGL and its models only when the reader requests the 3D viewer.
const modelLabels = {ours: 'LightHarness', viga: 'VIGA', '3dcodeverse': '3DCodeVerse', gpt6: 'GPT-6-Sol', scenerig: 'SceneRig'};
function updateModelPosters() {
  const row = $('#model-scene').value, method = $('#model-baseline').value;
  $('#model-baseline-name').textContent = modelLabels[method];
  $('#model-reference').src = `assets/comparison-${row}-input.webp`;
  $('#model-render-ours').src = `assets/comparison-${row}-ours.webp`;
  $('#model-render-baseline').src = `assets/comparison-${row}-${method}.webp`;
  $('#model-render-baseline').alt = `${modelLabels[method]} paper rendering from Figure 4`;
  $('#model-render-baseline-caption').textContent = `${modelLabels[method]} · Paper rendering`;
  for (const [pane, key] of [['ours','ours'],['baseline',method]]) {
    $(`#model-stage-${pane} .model-poster`).src = `assets/comparison-${row}-${key}.webp`;
  }
}
let modelViewer = null;
let modelViewerPromise = null;
let modelViewerRequested = false;
let modelRequest = 0;
async function loadModels() {
  modelViewerRequested = true;
  const request = ++modelRequest;
  const button = $('#load-models');
  button.disabled = true;
  button.textContent = 'Loading 3D…';
  $('#model-status').textContent = 'Starting the 3D viewer…';
  try {
    if (!modelViewerPromise) modelViewerPromise = import('./viewer3d.js').then((module) => module.createViewer()).catch((error) => { modelViewerPromise = null; throw error; });
    modelViewer = await modelViewerPromise;
    if (request !== modelRequest) return;
    await modelViewer.load();
  } catch (error) {
    if (request !== modelRequest) return;
    $('#model-status').textContent = `Unable to start 3D: ${error.message}. Use a WebGL 2-capable browser with hardware acceleration enabled, or inspect the paper renderings below.`;
    button.textContent = 'Retry 3D viewer';
  } finally {
    if (request === modelRequest) button.disabled = false;
  }
}
$('#load-models').addEventListener('click', loadModels);
for (const id of ['model-scene', 'model-baseline']) {
  $(`#${id}`).addEventListener('change', () => {
    updateModelPosters();
    if (modelViewerRequested) loadModels();
  });
}
