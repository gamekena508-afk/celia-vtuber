import * as THREE from './three.module.js';

// ==============================================================================
// CONFIGURACAO DA ENQUETE 3D — CELIA NATALINA (V3, V4, V5) + FOTOS NO MINECRAFT
// ==============================================================================
const POLL_NAMESPACE = 'celia-natal-3d-enquete-2026';
const VOTE_STORAGE_KEY = 'celia_natal_3d_voted_v1';
const IS_LOCAL = location.hostname === '127.0.0.1' || location.hostname === 'localhost';

const VERSIONS = {
  v3: {
    id: 'v3',
    label: 'Natal V3',
    spec: '55 peças · Atlas 128×128',
    modelUrl: 'assets/v3/model.json',
    atlasUrl: 'assets/v3/atlas.png',
    yOffset: 0.23,
    compareX: -22,
    labelPos: new THREE.Vector3(-22, 39.2, 0),
    accMap: [
      { key: 'cauda', label: 'Cauda', groups: ['tail'] },
    ],
    mcPhotos: [
      { key: 'frente',  label: 'Frente (dia)',   src: 'assets/minecraft/v3-frente.webp' },
      { key: 'costas',  label: 'Costas',         src: 'assets/minecraft/v3-costas.webp' },
      { key: 'andando', label: 'Andando (W)',    src: 'assets/minecraft/v3-andando.webp' },
    ],
  },
  v4: {
    id: 'v4',
    label: 'Natal V4',
    spec: '242 peças · Atlas 256×256',
    modelUrl: 'assets/v4/model.json',
    atlasUrl: 'assets/v4/atlas.png',
    yOffset: 0.0,
    compareX: 0,
    labelPos: new THREE.Vector3(0, 38.2, 0),
    accMap: [
      { key: 'gorro', label: 'Gorro', groups: ['gorro'] },
      { key: 'oculos', label: 'Óculos', groups: ['oculos'] },
      { key: 'orelhas', label: 'Orelhas', groups: ['orelhas'] },
      { key: 'cauda', label: 'Cauda', groups: ['cauda'] },
    ],
    mcPhotos: [
      { key: 'frente',  label: 'Frente (dia)',   src: 'assets/minecraft/v4-frente.webp' },
      { key: 'costas',  label: 'Costas',         src: 'assets/minecraft/v4-costas.webp' },
      { key: 'andando', label: 'Andando (W)',    src: 'assets/minecraft/v4-andando.webp' },
    ],
  },
  v5: {
    id: 'v5',
    label: 'Natal V5',
    spec: '2.066 cuboides · Atlas 512×512',
    modelUrl: 'assets/v5/model.json',
    atlasUrl: 'assets/v5/atlas.png',
    yOffset: 0.0,
    compareX: 23,
    labelPos: new THREE.Vector3(23, 40.4, 0),
    accMap: [
      { key: 'gorro', label: 'Gorro', groups: ['gorro'] },
      { key: 'oculos', label: 'Óculos', groups: ['oculos'] },
      { key: 'orelhas', label: 'Orelhas', groups: ['orelhas'] },
      { key: 'cauda', label: 'Cauda', groups: ['cauda'] },
    ],
    mcPhotos: [
      { key: 'frente',   label: 'Frente (dia)',   src: 'assets/minecraft/v5-frente.webp' },
      { key: 'costas',   label: 'Costas',         src: 'assets/minecraft/v5-costas.webp' },
      { key: 'andando',  label: 'Andando (W)',    src: 'assets/minecraft/v5-andando.webp' },
      { key: 'floresta', label: 'Floresta 3/4',   src: 'assets/minecraft/v5-floresta.webp' },
      { key: 'pulo',     label: 'Pulando',        src: 'assets/minecraft/v5-pulo.webp' },
    ],
  },
};

const VERSION_IDS = ['v3', 'v4', 'v5'];
const $ = id => document.getElementById(id);

// ==============================================================================
// MOTOR THREE.JS — GEOMETRIA MESCLADA POR GRUPO (ALTO FPS EM CELULAR E PC)
// ==============================================================================
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar textura: ' + src));
    img.src = src;
  });
}

async function fetchJsonWithRetry(url, retries = 2) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
      return await r.json();
    } catch (err) {
      lastErr = err;
      if (i < retries) await new Promise(res => setTimeout(res, 250 * (i + 1)));
    }
  }
  throw lastErr;
}

function buildMergedAtlasModel(model, atlasImg) {
  const res = model.resolution || atlasImg.width || 512;
  const tex = new THREE.Texture(atlasImg);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.78,
    metalness: 0.04,
    alphaTest: 0.5,
    side: THREE.FrontSide,
  });

  const buckets = new Map();
  const order = ['left', 'right', 'top', 'bottom', 'front', 'back'];
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();
  const tmpScale = new THREE.Vector3();
  const tmpMat4 = new THREE.Matrix4();
  const tmpNMat = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const bPos = unitBox.attributes.position;
  const bNorm = unitBox.attributes.normal;
  const bUv = unitBox.attributes.uv;
  const bIdx = unitBox.index;

  for (const c of model.cubes) {
    const grp = c.group || 'tronco';
    let b = buckets.get(grp);
    if (!b) {
      b = { pos: [], norm: [], uv: [], idx: [] };
      buckets.set(grp, b);
    }

    tmpPos.set(c.center[0], c.center[1], c.center[2]);
    tmpEuler.set(
      THREE.MathUtils.degToRad((c.rot && c.rot[0]) || 0),
      THREE.MathUtils.degToRad((c.rot && c.rot[1]) || 0),
      THREE.MathUtils.degToRad((c.rot && c.rot[2]) || 0),
      'XYZ'
    );
    tmpQuat.setFromEuler(tmpEuler);
    tmpScale.set(c.size[0], c.size[1], c.size[2]);
    tmpMat4.compose(tmpPos, tmpQuat, tmpScale);
    tmpNMat.getNormalMatrix(tmpMat4);

    const baseVert = b.pos.length / 3;
    for (let f = 0; f < 6; f++) {
      const rect = c.faces[order[f]];
      const eps = 0.002;
      const u0 = (rect[0] + eps) / res;
      const u1 = (rect[0] + rect[2] - eps) / res;
      const v1 = 1.0 - (rect[1] + eps) / res;
      const v0 = 1.0 - (rect[1] + rect[3] - eps) / res;

      for (let k = 0; k < 4; k++) {
        const vi = f * 4 + k;
        v.fromBufferAttribute(bPos, vi).applyMatrix4(tmpMat4);
        n.fromBufferAttribute(bNorm, vi).applyMatrix3(tmpNMat).normalize();
        const su = bUv.getX(vi);
        const sv = bUv.getY(vi);
        b.pos.push(v.x, v.y, v.z);
        b.norm.push(n.x, n.y, n.z);
        b.uv.push(u0 + su * (u1 - u0), v0 + sv * (v1 - v0));
      }
      for (let t = 0; t < 6; t++) {
        b.idx.push(baseVert + bIdx.getX(f * 6 + t));
      }
    }
  }
  unitBox.dispose();

  const root = new THREE.Group();
  const groupMeshes = new Map();
  for (const [grp, b] of buckets.entries()) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    geom.setIndex(b.idx);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = grp;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    groupMeshes.set(grp, mesh);
  }
  return { root, groupMeshes };
}

// ==============================================================================
// ESTADO DO VIEWER 3D & CONTROLES MOUSE + TOUCH (1 DEDO GIRAR, 2 DEDOS PINCA)
// ==============================================================================
const canvas = $('viewport');
const canvasShell = $('canvasShell');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();

const hemi = new THREE.HemisphereLight(0xdce8ff, 0x3b486e, 1.38);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff4ea, 2.3);
keyLight.position.set(24, 52, 40);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 10;
keyLight.shadow.camera.far = 150;
keyLight.shadow.camera.left = -42;
keyLight.shadow.camera.right = 42;
keyLight.shadow.camera.top = 48;
keyLight.shadow.camera.bottom = -8;
keyLight.shadow.bias = -0.0008;
keyLight.shadow.normalBias = 0.08;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x88b4ff, 0.88);
fillLight.position.set(-30, 24, 20);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xacc8ff, 1.05);
rimLight.position.set(-6, 34, -40);
scene.add(rimLight);

const grid = new THREE.GridHelper(84, 34, 0x2a3b63, 0x18233d);
grid.position.y = -0.02;
scene.add(grid);

const shadowFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(96, 96),
  new THREE.ShadowMaterial({ opacity: 0.36 })
);
shadowFloor.rotation.x = -Math.PI / 2;
shadowFloor.position.y = 0;
shadowFloor.receiveShadow = true;
scene.add(shadowFloor);

const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 400);

const camState = {
  yaw: 0.42,
  pitch: 0.16,
  dist: 66,
  targetY: 18.2,
  tYaw: 0.42,
  tPitch: 0.16,
  tDist: 66,
  autoSpin: true,
  userInteracted: false,
};

let activeView = 'v3';      // 'v3' | 'v4' | 'v5' | 'compare'
let stageMode = '3d';       // '3d' | 'mc'
let activeMcIndex = 0;      // foto ativa no modo individual No Minecraft
let mcCompareAngle = 'frente'; // 'frente' | 'costas' | 'andando'
const loadedModels = {};
const hiddenAccessories = new Set();

function resizeRenderer() {
  if (stageMode !== '3d') return;
  const w = canvasShell.clientWidth;
  const h = canvasShell.clientHeight;
  if (w > 0 && h > 0) {
    const needResize = canvas.width !== Math.round(w * renderer.getPixelRatio()) ||
                       canvas.height !== Math.round(h * renderer.getPixelRatio());
    if (needResize) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
}

function setCameraPreset(preset) {
  const isCompare = activeView === 'compare';
  const baseDist = isCompare ? (canvasShell.clientWidth < 680 ? 116 : 94) : 66;
  if (preset === 'front') {
    camState.tYaw = 0.0;
    camState.tPitch = 0.12;
    camState.tDist = baseDist;
  } else if (preset === 'threeq') {
    camState.tYaw = 0.48;
    camState.tPitch = 0.17;
    camState.tDist = baseDist;
  } else if (preset === 'side') {
    camState.tYaw = Math.PI / 2;
    camState.tPitch = 0.12;
    camState.tDist = baseDist;
  } else if (preset === 'back') {
    camState.tYaw = Math.PI;
    camState.tPitch = 0.14;
    camState.tDist = baseDist;
  }
}

function stopAutoSpinOnInteraction() {
  if (!camState.userInteracted) {
    camState.userInteracted = true;
    $('touchHint').classList.add('faded');
  }
  if (camState.autoSpin) {
    camState.autoSpin = false;
    updateAutoSpinButton();
  }
}

function updateAutoSpinButton() {
  const btn = $('btnAutoSpin');
  btn.classList.toggle('active', camState.autoSpin);
  btn.setAttribute('aria-pressed', String(camState.autoSpin));
}

// Pointer Events + Multi-touch Pinch Zoom
const pointers = new Map();
let prevPinchDist = null;
let lastSinglePos = null;

function getPinchDistance() {
  const pts = Array.from(pointers.values());
  if (pts.length < 2) return null;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  stopAutoSpinOnInteraction();
  if (pointers.size === 1) {
    lastSinglePos = { x: e.clientX, y: e.clientY };
    prevPinchDist = null;
  } else if (pointers.size === 2) {
    prevPinchDist = getPinchDistance();
    lastSinglePos = null;
  }
});

canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (pointers.size === 1 && lastSinglePos) {
    const dx = e.clientX - lastSinglePos.x;
    const dy = e.clientY - lastSinglePos.y;
    lastSinglePos = { x: e.clientX, y: e.clientY };
    camState.tYaw -= dx * 0.011;
    camState.tPitch = THREE.MathUtils.clamp(camState.tPitch + dy * 0.0085, -0.45, 1.15);
  } else if (pointers.size === 2) {
    const dist = getPinchDistance();
    if (prevPinchDist && dist) {
      camState.tDist = THREE.MathUtils.clamp(camState.tDist * (prevPinchDist / dist), 32, 160);
    }
    prevPinchDist = dist;
  }
});

function releasePointer(e) {
  pointers.delete(e.pointerId);
  if (pointers.size === 1) {
    const remaining = Array.from(pointers.values())[0];
    lastSinglePos = { x: remaining.x, y: remaining.y };
    prevPinchDist = null;
  } else {
    lastSinglePos = null;
    prevPinchDist = null;
  }
}

canvas.addEventListener('pointerup', releasePointer);
canvas.addEventListener('pointercancel', releasePointer);

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  stopAutoSpinOnInteraction();
  camState.tDist = THREE.MathUtils.clamp(camState.tDist * (e.deltaY > 0 ? 1.08 : 0.925), 32, 160);
}, { passive: false });

canvas.addEventListener('dblclick', () => setCameraPreset('threeq'));
canvas.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });

// ==============================================================================
// GALERIA REAL NO MINECRAFT + LIGHTBOX TELA CHEIA
// ==============================================================================
let lightboxItems = [];
let lightboxIdx = 0;

function openLightbox(items, startIdx) {
  lightboxItems = items;
  lightboxIdx = Math.max(0, Math.min(startIdx, items.length - 1));
  renderLightbox();
  $('lightbox').hidden = false;
}

function closeLightbox() {
  $('lightbox').hidden = true;
}

function renderLightbox() {
  const item = lightboxItems[lightboxIdx];
  if (!item) return;
  $('lightboxImg').src = item.src;
  $('lightboxCaption').textContent = `${item.title} (${lightboxIdx + 1}/${lightboxItems.length})`;
  const multi = lightboxItems.length > 1;
  $('btnLbPrev').hidden = !multi;
  $('btnLbNext').hidden = !multi;
}

function renderMinecraftGallery() {
  const isCompare = activeView === 'compare';
  $('mcSingle').hidden = isCompare;
  $('mcCompare').hidden = !isCompare;

  if (isCompare) {
    const gridEl = $('mcCompareGrid');
    gridEl.innerHTML = '';
    const angleLabel = mcCompareAngle === 'frente' ? 'Frente' : (mcCompareAngle === 'costas' ? 'Costas' : 'Andando');
    const items = VERSION_IDS.map(id => {
      const photo = VERSIONS[id].mcPhotos.find(p => p.key === mcCompareAngle) || VERSIONS[id].mcPhotos[0];
      return {
        id,
        src: photo.src,
        title: `${VERSIONS[id].label} — ${angleLabel} no Minecraft 1.21.10`,
      };
    });

    items.forEach((it, idx) => {
      const card = document.createElement('div');
      card.className = 'mc-comp-card';
      card.innerHTML = `
        <img src="${it.src}" alt="${it.title}" loading="lazy">
        <div class="mc-comp-label">
          <strong>${VERSIONS[it.id].label}</strong>
          <span>${angleLabel} · Ampliar</span>
        </div>
      `;
      card.addEventListener('click', () => openLightbox(items, idx));
      gridEl.appendChild(card);
    });

    document.querySelectorAll('[data-mc-angle]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mcAngle === mcCompareAngle);
    });
    return;
  }

  const meta = VERSIONS[activeView];
  const photos = meta.mcPhotos;
  if (activeMcIndex >= photos.length) activeMcIndex = 0;
  const activePhoto = photos[activeMcIndex];

  $('mcHeroImg').src = activePhoto.src;
  $('mcHeroImg').alt = `${meta.label} — ${activePhoto.label} no Minecraft`;
  $('mcHeroTitle').textContent = `${meta.label.toUpperCase()} — ${activePhoto.label.toUpperCase()} NO MINECRAFT`;
  $('mcHeroSub').textContent = 'Captura real in-game (Minecraft Java 1.21.10 · Fabric + NoFigura)';

  const thumbs = $('mcThumbs');
  thumbs.innerHTML = '';
  photos.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mc-thumb-btn' + (idx === activeMcIndex ? ' active' : '');
    b.innerHTML = `<img src="${p.src}" alt="${p.label}" loading="lazy"><span>${p.label}</span>`;
    b.addEventListener('click', () => {
      activeMcIndex = idx;
      renderMinecraftGallery();
    });
    thumbs.appendChild(b);
  });
}

function updateQuickMcChip() {
  if (activeView === 'compare') {
    $('quickMcThumb').src = VERSIONS.v5.mcPhotos[0].src;
    $('quickMcCount').textContent = 'Comparar 3 no jogo';
  } else {
    const meta = VERSIONS[activeView];
    $('quickMcThumb').src = meta.mcPhotos[0].src;
    $('quickMcCount').textContent = `${meta.mcPhotos.length} fotos reais`;
  }
}

function setStageMode(mode) {
  stageMode = mode === 'mc' ? 'mc' : '3d';
  const isMc = stageMode === 'mc';
  $('canvasShell').hidden = isMc;
  $('controls3d').hidden = isMc;
  $('mcShell').hidden = !isMc;
  $('controlsMc').hidden = !isMc;

  $('btnMode3d').classList.toggle('active', !isMc);
  $('btnMode3d').setAttribute('aria-pressed', String(!isMc));
  $('btnModeMc').classList.toggle('active', isMc);
  $('btnModeMc').setAttribute('aria-pressed', String(isMc));

  if (isMc) {
    renderMinecraftGallery();
  } else {
    resizeRenderer();
  }
}

// ==============================================================================
// TROCA DE MODELO, MODO COMPARACAO E ACESSORIOS
// ==============================================================================
function applyAccessoryVisibility() {
  for (const id of VERSION_IDS) {
    const entry = loadedModels[id];
    if (!entry) continue;
    for (const acc of VERSIONS[id].accMap) {
      const visible = !hiddenAccessories.has(acc.key);
      for (const g of acc.groups) {
        const mesh = entry.groupMeshes.get(g);
        if (mesh) mesh.visible = visible;
      }
    }
  }
}

function renderAccessoryBar() {
  const bar = $('accessoryBar');
  bar.innerHTML = '';
  const items = activeView === 'compare'
    ? VERSIONS.v5.accMap
    : VERSIONS[activeView].accMap;

  for (const acc of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ctrl-btn' + (hiddenAccessories.has(acc.key) ? ' acc-off' : ' active');
    btn.textContent = acc.label;
    btn.setAttribute('aria-pressed', String(!hiddenAccessories.has(acc.key)));
    btn.addEventListener('click', () => {
      if (hiddenAccessories.has(acc.key)) hiddenAccessories.delete(acc.key);
      else hiddenAccessories.add(acc.key);
      applyAccessoryVisibility();
      renderAccessoryBar();
    });
    bar.appendChild(btn);
  }
}

function setActiveView(viewId, adjustDistance = true) {
  activeView = viewId;
  activeMcIndex = 0;
  const isCompare = viewId === 'compare';

  for (const id of VERSION_IDS) {
    const entry = loadedModels[id];
    if (!entry) continue;
    if (isCompare) {
      entry.root.visible = true;
      entry.root.position.set(VERSIONS[id].compareX, VERSIONS[id].yOffset, 0);
    } else {
      entry.root.visible = (id === viewId);
      entry.root.position.set(0, VERSIONS[id].yOffset, 0);
    }
  }

  $('compareLabels').hidden = !isCompare;
  $('btnCompareToggle').setAttribute('aria-pressed', String(isCompare));
  $('btnCompareToggle').textContent = isCompare ? 'Ver 1 modelo' : 'Comparar as 3';

  if (isCompare) {
    $('hudTitle').textContent = 'COMPARAÇÃO 3D — V3 · V4 · V5';
    $('hudSub').textContent = 'Gire uma vez para comparar as 3 juntas';
    if (adjustDistance) camState.tDist = canvasShell.clientWidth < 680 ? 116 : 94;
  } else {
    const meta = VERSIONS[viewId];
    $('hudTitle').textContent = meta.label.toUpperCase();
    $('hudSub').textContent = meta.spec;
    if (adjustDistance) camState.tDist = 66;
  }

  document.querySelectorAll('.vtab').forEach(tab => {
    const on = tab.dataset.view === viewId;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', String(on));
  });

  document.querySelectorAll('.vcard').forEach(card => {
    card.classList.toggle('active', card.dataset.version === viewId);
  });

  renderAccessoryBar();
  updateQuickMcChip();
  if (stageMode === 'mc') renderMinecraftGallery();
}

function updateProjectedCompareLabels() {
  if (stageMode !== '3d' || activeView !== 'compare') return;
  const w = canvasShell.clientWidth;
  const h = canvasShell.clientHeight;
  const proj = new THREE.Vector3();
  for (const id of VERSION_IDS) {
    const el = $('tag-' + id);
    if (!el) continue;
    proj.copy(VERSIONS[id].labelPos).project(camera);
    const visible = proj.z < 1 && proj.x > -1.05 && proj.x < 1.05 && proj.y > -1.05 && proj.y < 1.05;
    el.hidden = !visible;
    if (visible) {
      el.style.left = ((proj.x * 0.5 + 0.5) * w) + 'px';
      el.style.top = ((-proj.y * 0.5 + 0.5) * h) + 'px';
    }
  }
}

// ==============================================================================
// PLACAR AO VIVO (ABACUS PUBLICO EM HTTPS / API LOCAL EM LOCALHOST)
// ==============================================================================
let currentVotes = { v3: 0, v4: 0, v5: 0 };
let myVotedVersion = null;
let isVoting = false;

try {
  const saved = localStorage.getItem(VOTE_STORAGE_KEY);
  if (saved && VERSION_IDS.includes(saved)) myVotedVersion = saved;
} catch (_) {}

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function setLiveStatus(state, label) {
  const dot = $('liveDot');
  dot.classList.remove('local', 'error');
  if (state === 'local') dot.classList.add('local');
  if (state === 'error') dot.classList.add('error');
  $('liveModeLabel').textContent = label;
}

function renderScoreboard() {
  const total = VERSION_IDS.reduce((acc, id) => acc + (currentVotes[id] || 0), 0);
  $('totalVotesTop').textContent = total === 1 ? '1 voto' : `${total} votos`;

  for (const id of VERSION_IDS) {
    const count = currentVotes[id] || 0;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    $('pct-' + id).textContent = `${pct}%`;
    $('cnt-' + id).textContent = count === 1 ? '1 voto' : `${count} votos`;
    $('bar-' + id).style.width = `${pct}%`;

    const card = document.querySelector(`.vcard[data-version="${id}"]`);
    const btn = document.querySelector(`.btn-vote[data-vote="${id}"]`);
    const isMine = myVotedVersion === id;
    card.classList.toggle('voted', isMine);

    if (myVotedVersion) {
      btn.disabled = true;
      btn.classList.toggle('is-chosen', isMine);
      btn.textContent = isMine ? '✓ Seu voto' : `Votar na ${id.toUpperCase()}`;
    } else {
      btn.disabled = isVoting;
      btn.classList.remove('is-chosen');
      btn.textContent = `Votar na ${id.toUpperCase()}`;
    }
  }

  const banner = $('myVoteBanner');
  if (myVotedVersion) {
    banner.hidden = false;
    $('myVoteText').textContent = `Seu voto foi registrado em ${VERSIONS[myVotedVersion].label}! Continue explorando em 3D e no Minecraft.`;
  } else {
    banner.hidden = true;
  }
}

async function fetchAbacusKey(key) {
  const resp = await fetch(`https://abacus.jasoncameron.dev/get/${POLL_NAMESPACE}/natal_${key}`, { cache: 'no-store' });
  if (resp.status === 404) return 0;
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  return typeof data.value === 'number' ? data.value : 0;
}

async function hitAbacusKey(key) {
  const resp = await fetch(`https://abacus.jasoncameron.dev/hit/${POLL_NAMESPACE}/natal_${key}`, { cache: 'no-store' });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  return typeof data.value === 'number' ? data.value : 0;
}

async function fetchVotes(silent = false) {
  try {
    if (IS_LOCAL) {
      const r = await fetch('/api/votes', { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      currentVotes = {
        v3: Number(d.votes?.v3 || 0),
        v4: Number(d.votes?.v4 || 0),
        v5: Number(d.votes?.v5 || 0),
      };
      setLiveStatus('local', 'Teste local');
    } else {
      const [v3, v4, v5] = await Promise.all(VERSION_IDS.map(fetchAbacusKey));
      currentVotes = { v3, v4, v5 };
      setLiveStatus('live', 'Ao vivo');
    }
    renderScoreboard();
  } catch (err) {
    setLiveStatus('error', 'Sem conexão');
    if (!silent) showToast('Não foi possível atualizar o placar agora.');
    console.warn('Erro ao buscar placar:', err);
  }
}

async function castVote(versionId) {
  if (myVotedVersion) {
    showToast(`Você já votou em ${VERSIONS[myVotedVersion].label}.`);
    return;
  }
  if (isVoting) return;
  isVoting = true;
  renderScoreboard();

  try {
    if (IS_LOCAL) {
      const r = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: versionId }),
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      currentVotes = {
        v3: Number(d.votes?.v3 || 0),
        v4: Number(d.votes?.v4 || 0),
        v5: Number(d.votes?.v5 || 0),
      };
    } else {
      currentVotes[versionId] = await hitAbacusKey(versionId);
    }

    myVotedVersion = versionId;
    try { localStorage.setItem(VOTE_STORAGE_KEY, versionId); } catch (_) {}
    setActiveView(versionId, false);
    showToast(`Voto computado para ${VERSIONS[versionId].label}!`);
  } catch (err) {
    showToast('Erro ao enviar voto. Tente novamente.');
    console.error('Erro ao votar:', err);
  } finally {
    isVoting = false;
    renderScoreboard();
  }
}

async function resetLocalTestVotes() {
  if (!IS_LOCAL) return;
  try {
    const r = await fetch('/api/votes/reset', { method: 'POST' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    currentVotes = { v3: 0, v4: 0, v5: 0 };
    myVotedVersion = null;
    try { localStorage.removeItem(VOTE_STORAGE_KEY); } catch (_) {}
    renderScoreboard();
    showToast('Votos de teste zerados!');
  } catch (_) {
    showToast('Erro ao zerar votos locais.');
  }
}

// ==============================================================================
// EVENTOS DE INTERFACE
// ==============================================================================
document.querySelectorAll('.vtab').forEach(tab => {
  tab.addEventListener('click', () => setActiveView(tab.dataset.view, true));
});

document.querySelectorAll('[data-stage-mode]').forEach(btn => {
  btn.addEventListener('click', () => setStageMode(btn.dataset.stageMode));
});

$('btnQuickMc').addEventListener('click', () => setStageMode('mc'));
$('btnBackTo3d').addEventListener('click', () => setStageMode('3d'));

$('btnCompareToggle').addEventListener('click', () => {
  setActiveView(activeView === 'compare' ? 'v5' : 'compare', true);
});

document.querySelectorAll('[data-cam]').forEach(btn => {
  btn.addEventListener('click', () => {
    stopAutoSpinOnInteraction();
    setCameraPreset(btn.dataset.cam);
  });
});

$('btnAutoSpin').addEventListener('click', () => {
  camState.autoSpin = !camState.autoSpin;
  updateAutoSpinButton();
});

$('btnResetCam').addEventListener('click', () => setCameraPreset('threeq'));

document.querySelectorAll('.float-tag').forEach(tag => {
  tag.addEventListener('click', () => setActiveView(tag.dataset.focus, true));
});

document.querySelectorAll('[data-mc-angle]').forEach(btn => {
  btn.addEventListener('click', () => {
    mcCompareAngle = btn.dataset.mcAngle;
    renderMinecraftGallery();
  });
});

function openSingleHeroLightbox() {
  if (activeView === 'compare') return;
  const meta = VERSIONS[activeView];
  const items = meta.mcPhotos.map(p => ({
    src: p.src,
    title: `${meta.label} — ${p.label} no Minecraft 1.21.10`,
  }));
  openLightbox(items, activeMcIndex);
}

$('mcHeroImg').addEventListener('click', openSingleHeroLightbox);
$('btnMcZoom').addEventListener('click', openSingleHeroLightbox);
$('btnLightboxClose').addEventListener('click', closeLightbox);
$('lightbox').addEventListener('click', e => { if (e.target === $('lightbox')) closeLightbox(); });
$('btnLbPrev').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
  renderLightbox();
});
$('btnLbNext').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
  renderLightbox();
});

document.querySelectorAll('.vcard').forEach(card => {
  card.addEventListener('click', e => {
    if (e.target.closest('.btn-vote')) return;
    setActiveView(card.dataset.version, true);
  });
});

document.querySelectorAll('.btn-inspect').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    setActiveView(btn.dataset.inspect, true);
    if (window.innerWidth < 1060) {
      const target = stageMode === 'mc' ? $('mcShell') : canvasShell;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
});

document.querySelectorAll('.btn-vote').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    castVote(btn.dataset.vote);
  });
});

$('btnRefresh').addEventListener('click', async () => {
  await fetchVotes(false);
  showToast('Placar atualizado!');
});

$('btnShare').addEventListener('click', async () => {
  const url = location.href.split('#')[0];
  try {
    await navigator.clipboard.writeText(url);
    showToast('Link copiado! Agora é só colar no Discord.');
  } catch (_) {
    showToast('Copie o endereço da barra do navegador.');
  }
});

if (IS_LOCAL) {
  $('localTestBar').hidden = false;
  $('btnResetLocalVotes').addEventListener('click', resetLocalTestVotes);
}

window.addEventListener('keydown', e => {
  if (!$('lightbox').hidden) {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') {
      lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
      renderLightbox();
    } else if (e.key === 'ArrowRight') {
      lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
      renderLightbox();
    }
    return;
  }
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === '1') setActiveView('v3', true);
  else if (e.key === '2') setActiveView('v4', true);
  else if (e.key === '3') setActiveView('v5', true);
  else if (e.key.toLowerCase() === 'c') setActiveView(activeView === 'compare' ? 'v5' : 'compare', true);
  else if (e.key.toLowerCase() === 'm') setStageMode(stageMode === 'mc' ? '3d' : 'mc');
  else if (e.key.toLowerCase() === 'r') setCameraPreset('threeq');
  else if (e.code === 'Space' && stageMode === '3d') {
    e.preventDefault();
    camState.autoSpin = !camState.autoSpin;
    updateAutoSpinButton();
  }
});

// ==============================================================================
// INICIALIZACAO E LOOP DE RENDER
// ==============================================================================
let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (stageMode === '3d') {
    resizeRenderer();
    if (camState.autoSpin) camState.tYaw += dt * 0.48;

    const damp = 1 - Math.exp(-10 * dt);
    camState.yaw += (camState.tYaw - camState.yaw) * damp;
    camState.pitch += (camState.tPitch - camState.pitch) * damp;
    camState.dist += (camState.tDist - camState.dist) * damp;

    const cosP = Math.cos(camState.pitch);
    camera.position.set(
      Math.sin(camState.yaw) * cosP * camState.dist,
      camState.targetY + Math.sin(camState.pitch) * camState.dist,
      Math.cos(camState.yaw) * cosP * camState.dist
    );
    camera.lookAt(0, camState.targetY, 0);

    renderer.render(scene, camera);
    updateProjectedCompareLabels();
  }
}

async function boot() {
  renderScoreboard();
  fetchVotes(true);
  setInterval(() => fetchVotes(true), 15000);

  const params = new URLSearchParams(location.search);
  const initialView = ['v3', 'v4', 'v5', 'compare'].includes(params.get('v')) ? params.get('v') : 'v3';
  const initialMode = params.get('mode') === 'mc' ? 'mc' : '3d';
  if (params.get('spin') === '0') {
    camState.autoSpin = false;
    updateAutoSpinButton();
  }

  // Aplica view e modo imediatamente (galeria No Minecraft abre instantaneamente)
  setActiveView(initialView, true);
  setStageMode(initialMode);

  try {
    await Promise.all(VERSION_IDS.map(async id => {
      const cfg = VERSIONS[id];
      const [modelResp, atlasImg] = await Promise.all([
        fetchJsonWithRetry(cfg.modelUrl, 2),
        loadImage(cfg.atlasUrl),
      ]);
      const built = buildMergedAtlasModel(modelResp, atlasImg);
      built.root.visible = false;
      scene.add(built.root);
      loadedModels[id] = built;
    }));

    setActiveView(activeView, true);
    applyAccessoryVisibility();
    $('stageLoader').classList.add('hidden');
  } catch (err) {
    $('stageLoader').innerHTML = `<span>Erro ao carregar modelos 3D: ${err.message}</span>`;
    console.error(err);
  }

  requestAnimationFrame(animate);
}

boot();
