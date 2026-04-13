'use strict';

// ── 요소 참조 ──────────────────────────────────────────
const video       = document.getElementById('video');
const captureBtn  = document.getElementById('capture-btn');
const countdownEl = document.getElementById('countdown');
const flashEl     = document.getElementById('flash');
const cameraView  = document.getElementById('camera-view');
const resultsView = document.getElementById('results-view');
const photoGrid   = document.getElementById('photo-grid');
const backBtn     = document.getElementById('back-btn');
const saveAllBtn  = document.getElementById('save-all-btn');

// 토스트 엘리먼트 생성
const toast = document.createElement('div');
toast.className = 'toast';
document.body.appendChild(toast);

// ── 9가지 필터 정의 ───────────────────────────────────
const FILTERS = [
  { name: 'Original',  css: 'none' },
  { name: 'B&W',       css: 'grayscale(1)' },
  { name: 'Sepia',     css: 'sepia(0.9)' },
  { name: 'Vivid',     css: 'saturate(2.5) contrast(1.15)' },
  { name: 'Warm',      css: 'sepia(0.25) saturate(1.5) brightness(1.06) hue-rotate(-10deg)' },
  { name: 'Cool',      css: 'hue-rotate(195deg) saturate(0.85) brightness(1.08)' },
  { name: 'Vintage',   css: 'sepia(0.45) contrast(0.88) brightness(0.88) saturate(0.75)' },
  { name: 'Dramatic',  css: 'grayscale(0.7) contrast(2) brightness(0.72)' },
  { name: 'Fade',      css: 'contrast(0.78) brightness(1.25) saturate(0.5)' },
];

// ── 카메라 초기화 ──────────────────────────────────────
async function initCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    video.srcObject = stream;
  } catch (err) {
    showToast('카메라 권한이 필요합니다.');
    console.error('Camera error:', err);
  }
}

// ── 현재 프레임 캡처 (미러 반영) ──────────────────────
function captureFrame() {
  const w = video.videoWidth  || 1280;
  const h = video.videoHeight || 720;
  const canvas = document.createElement('canvas');
  canvas.width  = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  // 좌우 반전 (미러)
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  return canvas;
}

// ── 필터 적용 ──────────────────────────────────────────
function applyFilter(src, filterCSS) {
  const canvas = document.createElement('canvas');
  canvas.width  = src.width;
  canvas.height = src.height;
  const ctx = canvas.getContext('2d');
  if (filterCSS !== 'none') ctx.filter = filterCSS;
  ctx.drawImage(src, 0, 0);
  return canvas;
}

// ── 이미지 다운로드 ─────────────────────────────────
function downloadCanvas(canvas, filename) {
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, 'image/jpeg', 0.93);
}

// ── 결과 화면 렌더링 ────────────────────────────────
function showResults(src) {
  photoGrid.innerHTML = '';
  const canvases = [];

  FILTERS.forEach((f, i) => {
    const filtered = applyFilter(src, f.css);
    canvases.push(filtered);

    const item = document.createElement('div');
    item.className = 'photo-item';

    const label = document.createElement('div');
    label.className   = 'filter-label';
    label.textContent = f.name;

    const saveIcon = document.createElement('button');
    saveIcon.className = 'save-btn';
    saveIcon.title     = `${f.name} 저장`;
    saveIcon.innerHTML = '&#8595;';  // ↓
    saveIcon.addEventListener('click', e => {
      e.stopPropagation();
      downloadCanvas(filtered, `photobooth_${f.name.toLowerCase().replace(/[& ]+/g, '_')}.jpg`);
      showToast(`${f.name} 저장됨`);
    });

    item.appendChild(filtered);
    item.appendChild(label);
    item.appendChild(saveIcon);
    item.addEventListener('click', () => {
      downloadCanvas(filtered, `photobooth_${f.name.toLowerCase().replace(/[& ]+/g, '_')}.jpg`);
      showToast(`${f.name} 저장됨`);
    });

    photoGrid.appendChild(item);
  });

  // 전체 저장
  saveAllBtn.onclick = () => {
    canvases.forEach((c, i) => {
      setTimeout(() => {
        downloadCanvas(c, `photobooth_${String(i + 1).padStart(2, '0')}_${FILTERS[i].name.toLowerCase().replace(/[& ]+/g, '_')}.jpg`);
      }, i * 180);
    });
    showToast('9장 전체 저장 중...');
  };

  cameraView.classList.remove('active');
  resultsView.classList.add('active');
}

// ── 3-2-1 카운트다운 ────────────────────────────────
function runCountdown(cb) {
  captureBtn.disabled = true;
  let count = 3;

  const tick = () => {
    countdownEl.textContent = count;
    countdownEl.classList.remove('hidden');
    // 애니메이션 재시작
    countdownEl.style.animation = 'none';
    countdownEl.offsetHeight; // reflow
    countdownEl.style.animation = '';

    if (count === 0) {
      countdownEl.classList.add('hidden');
      cb();
      return;
    }
    count--;
    setTimeout(tick, 900);
  };

  tick();
}

// ── 셔터 플래시 ─────────────────────────────────────
function triggerFlash(cb) {
  flashEl.classList.add('on');
  setTimeout(() => {
    flashEl.classList.remove('on');
    cb();
  }, 100);
}

// ── 토스트 메시지 ────────────────────────────────────
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

// ── 이벤트 바인딩 ────────────────────────────────────
captureBtn.addEventListener('click', () => {
  runCountdown(() => {
    triggerFlash(() => {
      const src = captureFrame();
      captureBtn.disabled = false;
      showResults(src);
    });
  });
});

backBtn.addEventListener('click', () => {
  resultsView.classList.remove('active');
  cameraView.classList.add('active');
});

// ── 시작 ─────────────────────────────────────────────
initCamera();
