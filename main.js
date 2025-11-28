import * as THREE from 'three';

const canvas = document.getElementById('scene');
const video = document.getElementById('input-video');
const statusEl = document.getElementById('status');
const modelButtonsContainer = document.getElementById('model-buttons');
const colorInput = document.getElementById('color');
const glowInput = document.getElementById('glow');
const fullscreenBtn = document.getElementById('fullscreen');

const MODEL_DEFINITIONS = [
  { key: 'heart', label: '爱心' },
  { key: 'flower', label: '花朵' },
  { key: 'saturn', label: '土星' },
  { key: 'buddha', label: '佛像' },
  { key: 'fireworks', label: '烟花' },
];

const PARTICLE_COUNT = 45000;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(new THREE.Color('#050510'));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 0, 230);

const ambient = new THREE.AmbientLight('#ffffff', 0.35);
scene.add(ambient);

const particleGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(PARTICLE_COUNT * 3);
const targetPositions = new Float32Array(PARTICLE_COUNT * 3);
const seeds = new Float32Array(PARTICLE_COUNT * 3);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 120;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
  seeds[i * 3] = Math.random() * 1000;
  seeds[i * 3 + 1] = Math.random() * 1000;
  seeds[i * 3 + 2] = Math.random() * 1000;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

const particleMaterial = new THREE.PointsMaterial({
  size: 1.4,
  map: generateSprite(),
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  vertexColors: false,
  color: new THREE.Color(colorInput.value),
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

let currentSpread = 70;
let targetSpread = 70;
let currentScale = 1;
let targetScale = 1;
let glowStrength = parseFloat(glowInput.value);
let currentModel = 'heart';

const clock = new THREE.Clock();

function generateSprite() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function createModelPoints(key) {
  const points = [];
  switch (key) {
    case 'heart': {
      const scale = 45;
      for (let i = 0; i < 12000; i++) {
        const t = Math.random() * Math.PI * 2;
        const s = Math.random();
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 2;
        points.push(new THREE.Vector3(x * s * scale * 0.08, y * s * scale * 0.08, z * scale * 0.25));
      }
      break;
    }
    case 'flower': {
      const petals = 8;
      const radius = 40;
      for (let i = 0; i < 12000; i++) {
        const t = Math.random() * Math.PI * 2;
        const r = radius * (0.6 + 0.4 * Math.sin(petals * t));
        const x = r * Math.cos(t);
        const y = r * Math.sin(t);
        const z = Math.sin(t * 4) * 12 + (Math.random() - 0.5) * 8;
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
    case 'saturn': {
      const ringRadius = 55;
      const planetRadius = 28;
      for (let i = 0; i < 8000; i++) {
        const t = Math.random() * Math.PI * 2;
        const r = ringRadius + Math.sin(t * 6) * 4;
        const x = r * Math.cos(t);
        const y = (Math.random() - 0.5) * 4;
        const z = r * Math.sin(t);
        points.push(new THREE.Vector3(x, y, z));
      }
      for (let i = 0; i < 8000; i++) {
        const u = Math.random();
        const v = Math.random();
        const theta = u * Math.PI;
        const phi = v * Math.PI * 2;
        const r = planetRadius * Math.pow(Math.random(), 0.3);
        const x = r * Math.sin(theta) * Math.cos(phi);
        const y = r * Math.cos(theta);
        const z = r * Math.sin(theta) * Math.sin(phi);
        points.push(new THREE.Vector3(x, y, z));
      }
      break;
    }
    case 'buddha': {
      const height = 70;
      const layers = 28;
      for (let l = 0; l < layers; l++) {
        const y = (l / layers - 0.5) * height;
        const taper = Math.max(0.1, 1 - Math.abs(y) / height * 1.6);
        const radius = 28 * taper + (l < layers * 0.25 ? 10 : 0);
        const ringPoints = 450;
        for (let i = 0; i < ringPoints; i++) {
          const theta = (i / ringPoints) * Math.PI * 2;
          const r = radius * (0.8 + Math.pow(Math.sin(theta * 1.5), 2) * 0.2);
          const x = r * Math.cos(theta) * (0.8 + (l / layers) * 0.3);
          const z = r * Math.sin(theta);
          points.push(new THREE.Vector3(x, y, z));
        }
      }
      break;
    }
    case 'fireworks': {
      for (let i = 0; i < 14000; i++) {
        const dir = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize();
        const dist = Math.pow(Math.random(), 0.18) * 70;
        points.push(dir.multiplyScalar(dist));
      }
      break;
    }
    default:
      break;
  }
  return points;
}

function setModel(key) {
  currentModel = key;
  const modelPoints = createModelPoints(key);
  const len = modelPoints.length;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = modelPoints[i % len];
    targetPositions[i * 3] = p.x + (Math.random() - 0.5) * 4;
    targetPositions[i * 3 + 1] = p.y + (Math.random() - 0.5) * 4;
    targetPositions[i * 3 + 2] = p.z + (Math.random() - 0.5) * 4;
  }
}

function updateModelButtons() {
  modelButtonsContainer.innerHTML = '';
  MODEL_DEFINITIONS.forEach((model) => {
    const btn = document.createElement('button');
    btn.textContent = model.label;
    btn.className = model.key === currentModel ? 'active' : '';
    btn.addEventListener('click', () => {
      setModel(model.key);
      updateModelButtons();
    });
    modelButtonsContainer.appendChild(btn);
  });
}

setModel(currentModel);
updateModelButtons();

function updateParticles(delta) {
  const time = clock.elapsedTime;
  currentSpread += (targetSpread - currentSpread) * 0.06;
  currentScale += (targetScale - currentScale) * 0.08;
  particleMaterial.color.set(colorInput.value);
  particleMaterial.size = THREE.MathUtils.lerp(particleMaterial.size, 1.4 * glowStrength, 0.1);

  const positionAttr = particleGeometry.attributes.position;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const idx = i * 3;
    const baseX = targetPositions[idx] * currentScale;
    const baseY = targetPositions[idx + 1] * currentScale;
    const baseZ = targetPositions[idx + 2] * currentScale;

    const noiseX = Math.sin(time * 0.9 + seeds[idx]) * 3.8;
    const noiseY = Math.cos(time * 1.1 + seeds[idx + 1]) * 3.8;
    const noiseZ = Math.sin(time * 1.3 + seeds[idx + 2]) * 3.8;

    positions[idx] += (baseX + noiseX * currentSpread * 0.06 - positions[idx]) * 0.12;
    positions[idx + 1] += (baseY + noiseY * currentSpread * 0.06 - positions[idx + 1]) * 0.12;
    positions[idx + 2] += (baseZ + noiseZ * currentSpread * 0.06 - positions[idx + 2]) * 0.12;
  }

  positionAttr.needsUpdate = true;
}

function animate() {
  const delta = clock.getDelta();
  updateParticles(delta);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function onResults(results) {
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    statusEl.textContent = '未检测到双手，粒子保持待机';
    targetSpread = THREE.MathUtils.lerp(targetSpread, 60, 0.05);
    targetScale = THREE.MathUtils.lerp(targetScale, 1, 0.05);
    return;
  }

  const hands = results.multiHandLandmarks;
  const spans = hands.map((hand) => {
    const thumb = hand[4];
    const index = hand[8];
    const pinky = hand[20];
    const dx = index.x - thumb.x;
    const dy = index.y - thumb.y;
    const dz = (index.z || 0) - (thumb.z || 0);
    const pinch = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const dx2 = pinky.x - index.x;
    const dy2 = pinky.y - index.y;
    const spread = Math.sqrt(dx2 * dx2 + dy2 * dy2 + Math.pow((pinky.z || 0) - (index.z || 0), 2));
    return pinch + spread * 0.8;
  });

  const openness = spans.reduce((a, b) => a + b, 0) / spans.length;
  targetSpread = THREE.MathUtils.clamp(180 * openness + 20, 40, 220);

  if (hands.length === 2) {
    const p1 = hands[0][0];
    const p2 = hands[1][0];
    const dist = Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2) + Math.pow((p1.z || 0) - (p2.z || 0), 2));
    targetScale = THREE.MathUtils.clamp(2.2 - dist * 3.5, 0.6, 2.5);
    statusEl.textContent = '双手张开: 扩散 ' + targetSpread.toFixed(0) + ' / 缩放 ' + targetScale.toFixed(2);
  } else {
    targetScale = THREE.MathUtils.lerp(targetScale, 1, 0.08);
    statusEl.textContent = '单手模式: 张合控制粒子密度';
  }
}

async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 1280, height: 720 } });
    video.srcObject = stream;
    video.play();

    const hands = new Hands({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.6,
    });
    hands.onResults(onResults);

    const cameraUtils = new Camera(video, {
      onFrame: async () => {
        await hands.send({ image: video });
      },
      width: 1280,
      height: 720,
    });
    cameraUtils.start();
    statusEl.textContent = '摄像头已启动，挥动双手控制粒子';
  } catch (error) {
    statusEl.textContent = '无法访问摄像头: ' + error.message;
    console.error(error);
  }
}

function handleResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

colorInput.addEventListener('input', () => {
  particleMaterial.color.set(colorInput.value);
});

glowInput.addEventListener('input', () => {
  glowStrength = parseFloat(glowInput.value);
});

fullscreenBtn.addEventListener('click', toggleFullscreen);
window.addEventListener('resize', handleResize);

setupCamera();
animate();
