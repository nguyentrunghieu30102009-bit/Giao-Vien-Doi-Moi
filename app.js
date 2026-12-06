// State & Persistence
const STORAGE_KEY = 'gvdm_nguvan_classes_v1';

function loadClasses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return JSON.parse(JSON.stringify(window.NV_DATA.defaultClasses));
}

function saveClasses(classes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
}

const state = {
  currentView: 'dashboard',
  activeGame: 'wheel', // wheel | memory | quiz | race
  activeAiTab: 'lesson', // lesson | exam | skkn
  classes: loadClasses(),
  selectedClassId: null,
  resourceFilter: { grade: 'all', category: 'all' }
};

if (state.classes.length > 0) {
  state.selectedClassId = state.classes[0].id;
}

// Toast helper
function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMessage');
  toastMsg.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2600);
}

// Navigation
const PAGE_META = {
  dashboard: {
    title: 'Tổng quan',
    subtitle: 'Nền tảng hỗ trợ giảng dạy Ngữ Văn THCS đổi mới & sáng tạo'
  },
  games: {
    title: 'Kho Trò Chơi Tương Tác',
    subtitle: 'Tổ chức hoạt động khởi động, luyện tập sinh động ngay trên lớp'
  },
  'ai-tools': {
    title: 'Trợ Lý AI Ngữ Văn',
    subtitle: 'Soạn giáo án 5512, tạo đề kiểm tra Thông tư 22 & gợi ý SKKN'
  },
  resources: {
    title: 'Kho Học Liệu Ngữ Văn (6 - 9)',
    subtitle: 'Tổng hợp kiến thức trọng tâm Đọc hiểu, Tiếng Việt, Viết, Nói & nghe'
  },
  classes: {
    title: 'Quản Lý Lớp Học',
    subtitle: 'Lưu danh sách học sinh để dùng chung cho Vòng quay & Trò chơi'
  }
};

function navigateTo(view) {
  state.currentView = view;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === view);
  });
  const meta = PAGE_META[view] || PAGE_META.dashboard;
  const titleEl = document.getElementById('pageTitle');
  const subEl = document.getElementById('pageSubtitle');
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = meta.subtitle;

  closeMobileSidebar();
  renderCurrentView();
}

function closeMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sidebarOverlay');
  if (sb) sb.classList.add('-translate-x-full');
  if (ov) ov.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
  });
  document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('-translate-x-full');
    document.getElementById('sidebarOverlay').classList.remove('hidden');
  });
  document.getElementById('closeSidebarBtn')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarOverlay')?.addEventListener('click', closeMobileSidebar);

  renderCurrentView();
});

function renderCurrentView() {
  const container = document.getElementById('appContent');
  if (!container) return;

  if (state.currentView === 'dashboard') {
    container.innerHTML = renderDashboard();
  } else if (state.currentView === 'games') {
    container.innerHTML = renderGamesView();
    initActiveGame();
  } else if (state.currentView === 'ai-tools') {
    container.innerHTML = renderAiToolsView();
  } else if (state.currentView === 'resources') {
    container.innerHTML = renderResourcesView();
  } else if (state.currentView === 'classes') {
    container.innerHTML = renderClassesView();
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

// ==================== 1. DASHBOARD ====================
function renderDashboard() {
  const totalStudents = state.classes.reduce((sum, c) => sum + c.students.length, 0);
  return `
    <div class="space-y-6 animate-fade-in">
      <!-- Hero Banner -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 sm:p-8 text-white shadow-lg shadow-indigo-200">
        <div class="relative z-10 max-w-2xl">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold mb-3">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            Phiên bản dành riêng cho Giáo viên Ngữ Văn THCS
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
            Đổi mới phương pháp dạy học Ngữ Văn mỗi ngày
          </h2>
          <p class="text-indigo-100 text-sm sm:text-base mb-5 leading-relaxed">
            Tổ chức trò chơi tương tác, soạn kế hoạch bài dạy theo Công văn 5512, tạo đề kiểm tra Thông tư 22 và quản lý lớp học chỉ trong một nền tảng.
          </p>
          <div class="flex flex-wrap gap-3">
            <button onclick="navigateTo('games')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-sm">
              <i data-lucide="gamepad-2" class="w-4 h-4"></i>
              Mở Kho Trò Chơi
            </button>
            <button onclick="navigateTo('ai-tools')" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/40 hover:bg-indigo-500/60 border border-white/25 text-white font-semibold text-sm transition-colors">
              <i data-lucide="wand-2" class="w-4 h-4"></i>
              Soạn Giáo Án AI
            </button>
          </div>
        </div>
        <div class="hidden md:block absolute right-6 bottom-4 opacity-20">
          <i data-lucide="book-open" class="w-40 h-40"></i>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-slate-500">Trò chơi tương tác</span>
            <span class="p-2 rounded-xl bg-amber-50 text-amber-600"><i data-lucide="gamepad-2" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900">4</div>
          <div class="text-xs text-slate-500 mt-0.5">Sẵn sàng trình chiếu</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-slate-500">Câu hỏi Ngữ Văn</span>
            <span class="p-2 rounded-xl bg-indigo-50 text-indigo-600"><i data-lucide="help-circle" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900">${window.NV_DATA.quizQuestions.length}</div>
          <div class="text-xs text-slate-500 mt-0.5">Khối 6, 7, 8, 9</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-slate-500">Học liệu trọng tâm</span>
            <span class="p-2 rounded-xl bg-emerald-50 text-emerald-600"><i data-lucide="library" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900">${window.NV_DATA.resources.length}</div>
          <div class="text-xs text-slate-500 mt-0.5">Đọc, Tiếng Việt, Viết</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-slate-500">Học sinh đang quản lý</span>
            <span class="p-2 rounded-xl bg-violet-50 text-violet-600"><i data-lucide="users" class="w-4 h-4"></i></span>
          </div>
          <div class="text-2xl font-extrabold text-slate-900">${totalStudents}</div>
          <div class="text-xs text-slate-500 mt-0.5">Trong ${state.classes.length} lớp học</div>
        </div>
      </div>

      <!-- Quick Access Cards -->
      <div>
        <h3 class="text-base font-bold text-slate-900 mb-3">Công cụ nổi bật</h3>
        <div class="grid md:grid-cols-3 gap-4">
          <div onclick="state.activeGame='wheel'; navigateTo('games')" class="cursor-pointer group bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all">
            <div class="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <i data-lucide="disc" class="w-5 h-5"></i>
            </div>
            <h4 class="font-bold text-slate-900 mb-1">Vòng Quay May Mắn</h4>
            <p class="text-xs text-slate-500 leading-relaxed">Gọi tên học sinh ngẫu nhiên theo danh sách lớp, hỗ trợ loại bỏ người đã gọi.</p>
          </div>
          <div onclick="state.activeAiTab='lesson'; navigateTo('ai-tools')" class="cursor-pointer group bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all">
            <div class="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <i data-lucide="file-text" class="w-5 h-5"></i>
            </div>
            <h4 class="font-bold text-slate-900 mb-1">Soạn Giáo Án 5512</h4>
            <p class="text-xs text-slate-500 leading-relaxed">Tạo nhanh khung kế hoạch bài dạy 4 hoạt động chuẩn GDPT 2018 và tải về.</p>
          </div>
          <div onclick="state.activeAiTab='exam'; navigateTo('ai-tools')" class="cursor-pointer group bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all">
            <div class="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <i data-lucide="clipboard-check" class="w-5 h-5"></i>
            </div>
            <h4 class="font-bold text-slate-900 mb-1">Tạo Đề &amp; Ma Trận TT22</h4>
            <p class="text-xs text-slate-500 leading-relaxed">Sinh ma trận đề kiểm tra Đọc hiểu &amp; Viết theo tỉ lệ Nhận biết - Thông hiểu - Vận dụng.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==================== 2. INTERACTIVE GAMES ====================
let soundEnabled = true;
let audioCtx = null;

function playSound(type) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'tick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(170, now + 0.12);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (type === 'win') {
      osc.type = 'triangle';
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      });
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    }
  } catch (e) {}
}

function toggleGameSound() {
  soundEnabled = !soundEnabled;
  renderCurrentView();
}

function toggleGameFullscreen() {
  const stage = document.getElementById('gameStage');
  if (!stage) return;
  if (!document.fullscreenElement) {
    stage.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.();
  }
}

function renderGamesView() {
  const tabs = [
    { id: 'wheel', label: 'Vòng Quay May Mắn', icon: 'disc' },
    { id: 'memory', label: 'Lật Thẻ Bí Mật', icon: 'layers' },
    { id: 'quiz', label: 'Rung Chuông Vàng', icon: 'trophy' },
    { id: 'race', label: 'Đua Thú Kiến Thức', icon: 'flag' }
  ];

  return `
    <div class="space-y-5 animate-fade-in">
      <div class="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm">
        <div class="flex flex-wrap gap-2">
          ${tabs.map(t => `
            <button onclick="switchGame('${t.id}')" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${state.activeGame === t.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
              <i data-lucide="${t.icon}" class="w-4 h-4"></i>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="flex items-center gap-2">
          <button onclick="toggleGameSound()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${soundEnabled ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-100 border-slate-200 text-slate-500'}">
            <i data-lucide="${soundEnabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4"></i>
            <span>${soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>
          <button onclick="toggleGameFullscreen()" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700">
            <i data-lucide="maximize-2" class="w-4 h-4"></i>
            <span class="hidden sm:inline">Toàn màn hình</span>
          </button>
        </div>
      </div>

      <div id="gameStage" class="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm"></div>
    </div>
  `;
}

function switchGame(gameId) {
  clearInterval(window._quizTimer);
  clearInterval(window._memTimer);
  state.activeGame = gameId;
  renderCurrentView();
}

function initActiveGame() {
  clearInterval(window._quizTimer);
  clearInterval(window._memTimer);
  if (state.activeGame === 'wheel') initWheelGame();
  else if (state.activeGame === 'memory') initMemoryGame();
  else if (state.activeGame === 'quiz') initQuizGame();
  else if (state.activeGame === 'race') initRaceGame();
}

// --- Game 1: Vòng Quay May Mắn ---
let wheelNames = [];
let wheelCalled = [];
let wheelAngle = 0;
let isSpinning = false;

function initWheelGame() {
  const stage = document.getElementById('gameStage');
  const cls = state.classes.find(c => c.id === state.selectedClassId) || state.classes[0];
  if (wheelNames.length === 0 && cls) {
    wheelNames = [...cls.students];
  }

  stage.innerHTML = `
    <div class="grid lg:grid-cols-12 gap-8 items-start">
      <div class="lg:col-span-7 flex flex-col items-center">
        <div class="relative">
          <div class="absolute -top-3 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[26px] border-t-rose-500 drop-shadow-md"></div>
          <canvas id="wheelCanvas" width="420" height="420" class="max-w-full h-auto rounded-full shadow-2xl border-4 border-white"></canvas>
        </div>
        <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button id="spinBtn" onclick="spinWheel()" class="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 transition-all">
            <i data-lucide="play" class="w-4 h-4"></i>
            Quay Ngay!
          </button>
          <button onclick="resetWheelFromClass()" class="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
            Nạp lại lớp
          </button>
        </div>
        <div id="wheelResult" class="mt-4 hidden px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-900 font-bold text-center shadow-sm"></div>
      </div>

      <div class="lg:col-span-5 space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Chọn lớp học</label>
          <select id="wheelClassSelect" onchange="changeWheelClass(this.value)" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500">
            ${state.classes.map(c => `<option value="${c.id}" ${c.id === state.selectedClassId ? 'selected' : ''}>${c.name} (${c.students.length} HS)</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Danh sách trên vòng quay (mỗi dòng 1 tên)</label>
          <textarea id="wheelNamesInput" rows="7" class="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">${wheelNames.join('\n')}</textarea>
        </div>
        <div class="flex items-center justify-between">
          <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
            <input type="checkbox" id="removeAfterSpin" checked class="rounded text-indigo-600 focus:ring-indigo-500" />
            Loại bỏ tên sau khi quay trúng
          </label>
          <button onclick="applyWheelNames()" class="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors">
            Cập nhật vòng quay
          </button>
        </div>
        ${wheelCalled.length > 0 ? `
          <div class="pt-3 border-t border-slate-100">
            <div class="text-xs font-bold text-slate-500 mb-2">Đã gọi (${wheelCalled.length}):</div>
            <div class="flex flex-wrap gap-1.5">
              ${wheelCalled.map(n => `<span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">${n}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
  drawWheel();
  if (window.lucide) lucide.createIcons();
}

function changeWheelClass(classId) {
  state.selectedClassId = classId;
  const cls = state.classes.find(c => c.id === classId);
  if (cls) {
    wheelNames = [...cls.students];
    wheelCalled = [];
    document.getElementById('wheelNamesInput').value = wheelNames.join('\n');
    drawWheel();
  }
}

function resetWheelFromClass() {
  wheelCalled = [];
  changeWheelClass(state.selectedClassId || (state.classes[0] && state.classes[0].id));
  initWheelGame();
  showToast('Đã nạp lại danh sách học sinh!');
}

function applyWheelNames() {
  const raw = document.getElementById('wheelNamesInput').value;
  wheelNames = raw.split('\n').map(s => s.trim()).filter(Boolean);
  drawWheel();
  showToast(`Đã cập nhật ${wheelNames.length} mục lên vòng quay`);
}

function drawWheel() {
  const canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = cx - 10;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (wheelNames.length === 0) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 16px Be Vietnam Pro, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Chưa có danh sách', cx, cy);
    return;
  }

  const colors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f97316'];
  const slice = (Math.PI * 2) / wheelNames.length;

  wheelNames.forEach((name, i) => {
    const start = wheelAngle + i * slice;
    const end = start + slice;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Be Vietnam Pro, sans-serif';
    const label = name.length > 16 ? name.slice(0, 15) + '…' : name;
    ctx.fillText(label, radius - 16, 5);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function spinWheel() {
  if (isSpinning || wheelNames.length === 0) return;
  isSpinning = true;
  const resultEl = document.getElementById('wheelResult');
  resultEl.classList.add('hidden');

  const extraSpins = Math.PI * 2 * (5 + Math.random() * 4);
  const targetAngle = wheelAngle + extraSpins;
  const duration = 3400;
  const startTime = performance.now();
  const startAngle = wheelAngle;
  let lastSliceIdx = -1;

  function animate(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - t, 3);
    wheelAngle = startAngle + (targetAngle - startAngle) * easeOut;
    drawWheel();

    const slice = (Math.PI * 2) / wheelNames.length;
    const curIdx = Math.floor((((-Math.PI / 2 - wheelAngle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / slice);
    if (curIdx !== lastSliceIdx) {
      lastSliceIdx = curIdx;
      playSound('tick');
    }

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      isSpinning = false;
      const index = curIdx % wheelNames.length;
      const winner = wheelNames[index];
      wheelCalled.push(winner);
      playSound('win');

      resultEl.innerHTML = `🎉 Xin mời bạn: <span class="text-indigo-700 text-xl">${winner}</span>`;
      resultEl.classList.remove('hidden');

      const removeChecked = document.getElementById('removeAfterSpin')?.checked;
      if (removeChecked && wheelNames.length > 1) {
        wheelNames.splice(index, 1);
        setTimeout(() => initWheelGame(), 700);
      }
    }
  }
  requestAnimationFrame(animate);
}

// --- Game 2: Lật Thẻ Bí Mật ---
let memoryThemeKey = 'authors';
let memoryCards = [];
let flippedIndices = [];
let matchedPairs = 0;
let memoryMoves = 0;
let memorySeconds = 0;
let memoryLocked = false;

function initMemoryGame() {
  clearInterval(window._memTimer);
  const themes = window.NV_DATA.memoryThemes;
  const theme = themes[memoryThemeKey] || themes.authors;
  const deck = [];
  theme.pairs.forEach(p => {
    deck.push({ pairId: p.id, text: p.left, type: 'Vế 1' });
    deck.push({ pairId: p.id, text: p.right, type: 'Vế 2' });
  });
  memoryCards = deck.sort(() => Math.random() - 0.5);
  flippedIndices = [];
  matchedPairs = 0;
  memoryMoves = 0;
  memorySeconds = 0;
  memoryLocked = false;
  renderMemoryBoard();

  window._memTimer = setInterval(() => {
    memorySeconds++;
    const el = document.getElementById('memTime');
    if (el) el.textContent = `${memorySeconds}s`;
  }, 1000);
}

function changeMemoryTheme(key) {
  memoryThemeKey = key;
  initMemoryGame();
}

function renderMemoryBoard() {
  const stage = document.getElementById('gameStage');
  const themes = window.NV_DATA.memoryThemes;

  stage.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div>
        <h3 class="font-bold text-slate-900 text-lg">Lật Thẻ Bí Mật: ${themes[memoryThemeKey].label}</h3>
        <p class="text-xs text-slate-500">Tìm 6 cặp kiến thức Ngữ Văn THCS tương ứng</p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <select onchange="changeMemoryTheme(this.value)" class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
          ${Object.entries(themes).map(([k, v]) => `<option value="${k}" ${k === memoryThemeKey ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">⏱ <span id="memTime">${memorySeconds}s</span></span>
        <span class="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">Lượt: <span id="memMoves">${memoryMoves}</span></span>
        <span class="px-3 py-1.5 rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700">Ghép: <span id="memMatched">${matchedPairs}</span>/6</span>
        <button onclick="initMemoryGame()" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">Chơi lại</button>
      </div>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
      ${memoryCards.map((c, idx) => `
        <div id="mcard-${idx}" onclick="flipMemoryCard(${idx})" class="flip-card h-28 cursor-pointer select-none">
          <div class="flip-card-inner">
            <div class="flip-card-front rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex flex-col items-center justify-center p-3 shadow-sm hover:shadow-md transition-shadow">
              <span class="text-xl font-extrabold">?</span>
              <span class="text-[11px] opacity-80 mt-0.5">Thẻ #${idx + 1}</span>
            </div>
            <div class="flip-card-back rounded-2xl bg-white border-2 border-indigo-200 flex flex-col items-center justify-center p-3 text-center shadow-sm">
              <span class="text-xs sm:text-sm font-bold text-slate-800 leading-snug">${c.text}</span>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function flipMemoryCard(idx) {
  if (memoryLocked) return;
  const el = document.getElementById(`mcard-${idx}`);
  if (!el || el.classList.contains('flipped') || el.classList.contains('matched')) return;

  playSound('tick');
  el.classList.add('flipped');
  flippedIndices.push(idx);

  if (flippedIndices.length === 2) {
    memoryMoves++;
    document.getElementById('memMoves').textContent = memoryMoves;
    const [i1, i2] = flippedIndices;
    if (memoryCards[i1].pairId === memoryCards[i2].pairId) {
      playSound('correct');
      document.getElementById(`mcard-${i1}`).classList.add('matched');
      document.getElementById(`mcard-${i2}`).classList.add('matched');
      matchedPairs++;
      document.getElementById('memMatched').textContent = matchedPairs;
      flippedIndices = [];
      if (matchedPairs === 6) {
        clearInterval(window._memTimer);
        playSound('win');
        showToast(`Xuất sắc! Hoàn thành trong ${memorySeconds}s (${memoryMoves} lượt).`);
      }
    } else {
      memoryLocked = true;
      setTimeout(() => {
        document.getElementById(`mcard-${i1}`)?.classList.remove('flipped');
        document.getElementById(`mcard-${i2}`)?.classList.remove('flipped');
        flippedIndices = [];
        memoryLocked = false;
      }, 750);
    }
  }
}

// --- Game 3: Rung Chuông Vàng ---
let quizGradeFilter = 'all';
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
let quizTimeLeft = 15;

function getFilteredQuizQuestions() {
  const all = window.NV_DATA.quizQuestions;
  if (quizGradeFilter === 'all') return all;
  return all.filter(q => String(q.grade) === String(quizGradeFilter));
}

function initQuizGame() {
  clearInterval(window._quizTimer);
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  renderQuizQuestion();
}

function changeQuizGrade(g) {
  quizGradeFilter = g;
  initQuizGame();
}

function renderQuizQuestion() {
  clearInterval(window._quizTimer);
  const stage = document.getElementById('gameStage');
  const questions = getFilteredQuizQuestions();

  if (quizIndex >= questions.length) {
    playSound('win');
    stage.innerHTML = `
      <div class="text-center py-8 max-w-md mx-auto space-y-4">
        <div class="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
          <i data-lucide="trophy" class="w-8 h-8"></i>
        </div>
        <h3 class="text-2xl font-extrabold text-slate-900">Hoàn thành Rung Chuông Vàng!</h3>
        <p class="text-slate-600 text-sm">Điểm số đạt được: <strong class="text-indigo-600 text-lg">${quizScore} / ${questions.length}</strong> câu đúng.</p>
        <button onclick="initQuizGame()" class="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm">Chơi lại từ đầu</button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  const q = questions[quizIndex];
  quizAnswered = false;
  quizTimeLeft = 15;

  stage.innerHTML = `
    <div class="max-w-2xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <select onchange="changeQuizGrade(this.value)" class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
            <option value="all" ${quizGradeFilter === 'all' ? 'selected' : ''}>Tất cả khối</option>
            <option value="6" ${quizGradeFilter === '6' ? 'selected' : ''}>Lớp 6</option>
            <option value="7" ${quizGradeFilter === '7' ? 'selected' : ''}>Lớp 7</option>
            <option value="8" ${quizGradeFilter === '8' ? 'selected' : ''}>Lớp 8</option>
            <option value="9" ${quizGradeFilter === '9' ? 'selected' : ''}>Lớp 9</option>
          </select>
          <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">Lớp ${q.grade} • ${q.topic}</span>
        </div>
        <div class="flex items-center gap-3">
          <span id="quizTimerBadge" class="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">⏱ 15s</span>
          <span class="text-xs font-bold text-slate-500">Câu ${quizIndex + 1}/${questions.length} • Điểm: ${quizScore}</span>
        </div>
      </div>

      <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div id="quizTimerBar" class="h-full bg-indigo-600 transition-all duration-1000" style="width: 100%"></div>
      </div>

      <h3 class="text-lg sm:text-xl font-bold text-slate-900 leading-snug">${q.question}</h3>
      <div class="grid sm:grid-cols-2 gap-3">
        ${q.options.map((opt, idx) => `
          <button id="qopt-${idx}" onclick="answerQuiz(${idx})" class="text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 font-semibold text-sm text-slate-800 transition-all">
            <span class="inline-block w-6 h-6 rounded-lg bg-slate-100 text-slate-700 text-center leading-6 text-xs font-bold mr-2">${String.fromCharCode(65 + idx)}</span>
            ${opt}
          </button>
        `).join('')}
      </div>
      <div id="quizExplain" class="hidden p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700"></div>
      <div class="flex justify-end">
        <button id="nextQuizBtn" onclick="nextQuizQuestion()" class="hidden px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm">
          Câu tiếp theo →
        </button>
      </div>
    </div>
  `;

  window._quizTimer = setInterval(() => {
    if (quizAnswered) return;
    quizTimeLeft--;
    const badge = document.getElementById('quizTimerBadge');
    const bar = document.getElementById('quizTimerBar');
    if (badge) badge.textContent = `⏱ ${quizTimeLeft}s`;
    if (bar) bar.style.width = `${(quizTimeLeft / 15) * 100}%`;
    if (quizTimeLeft <= 0) {
      clearInterval(window._quizTimer);
      answerQuiz(-1);
    }
  }, 1000);
}

function answerQuiz(idx) {
  if (quizAnswered) return;
  quizAnswered = true;
  clearInterval(window._quizTimer);
  const questions = getFilteredQuizQuestions();
  const q = questions[quizIndex];
  const isCorrect = idx === q.answer;
  if (isCorrect) {
    quizScore++;
    playSound('correct');
  } else {
    playSound('wrong');
  }

  q.options.forEach((_, i) => {
    const btn = document.getElementById(`qopt-${i}`);
    if (!btn) return;
    if (i === q.answer) {
      btn.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-900');
    } else if (i === idx && !isCorrect) {
      btn.classList.add('border-rose-500', 'bg-rose-50', 'text-rose-900');
    }
  });

  const exp = document.getElementById('quizExplain');
  const prefix = idx === -1 ? '⏰ Hết giờ!' : isCorrect ? '✓ Chính xác!' : '✗ Chưa đúng!';
  exp.innerHTML = `<strong class="${isCorrect ? 'text-emerald-700' : 'text-rose-700'}">${prefix}</strong> ${q.explain}`;
  exp.classList.remove('hidden');
  document.getElementById('nextQuizBtn').classList.remove('hidden');
}

function nextQuizQuestion() {
  quizIndex++;
  renderQuizQuestion();
}

// --- Game 4: Đua Thú Kiến Thức ---
const RACE_TEAMS = [
  { name: 'Đội Thỏ Ngọc', icon: '🐇', color: 'text-indigo-700 bg-indigo-100' },
  { name: 'Đội Rùa Vàng', icon: '🐢', color: 'text-emerald-700 bg-emerald-100' },
  { name: 'Đội Cáo Thông Minh', icon: '🦊', color: 'text-amber-700 bg-amber-100' },
  { name: 'Đội Cú Mèo', icon: '🦉', color: 'text-violet-700 bg-violet-100' }
];
let raceTeamCount = 2;
let racePos = [0, 0, 0, 0];
let raceTurn = 0;
let raceQIdx = 0;

function initRaceGame() {
  racePos = [0, 0, 0, 0];
  raceTurn = 0;
  raceQIdx = 0;
  renderRaceBoard();
}

function changeRaceTeamCount(cnt) {
  raceTeamCount = Number(cnt);
  initRaceGame();
}

function renderRaceBoard() {
  const stage = document.getElementById('gameStage');
  const questions = window.NV_DATA.quizQuestions;
  const q = questions[raceQIdx % questions.length];
  let winnerIdx = -1;
  for (let i = 0; i < raceTeamCount; i++) {
    if (racePos[i] >= 100) winnerIdx = i;
  }

  stage.innerHTML = `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-bold text-slate-900 text-lg">Đua Thú Kiến Thức Ngữ Văn</h3>
          <p class="text-xs text-slate-500">Trả lời đúng để giúp đội của mình tiến thêm 25% về đích!</p>
        </div>
        <div class="flex items-center gap-2">
          <select onchange="changeRaceTeamCount(this.value)" class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
            <option value="2" ${raceTeamCount === 2 ? 'selected' : ''}>2 Đội thi đấu</option>
            <option value="3" ${raceTeamCount === 3 ? 'selected' : ''}>3 Đội thi đấu</option>
            <option value="4" ${raceTeamCount === 4 ? 'selected' : ''}>4 Đội thi đấu</option>
          </select>
          <button onclick="initRaceGame()" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">Đua lại</button>
        </div>
      </div>

      <div class="space-y-2.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
        ${RACE_TEAMS.slice(0, raceTeamCount).map((t, i) => `
          <div class="relative h-12 bg-white rounded-xl border border-emerald-100 flex items-center px-3 overflow-hidden">
            <span class="text-xs font-bold text-slate-600 w-32 shrink-0">${t.name}</span>
            <div class="flex-1 relative h-2 bg-slate-100 rounded-full mx-2">
              <div class="absolute top-1/2 -translate-y-1/2 text-2xl transition-all duration-500" style="left: calc(${Math.min(racePos[i], 92)}%)">${t.icon}</div>
            </div>
            <span class="text-xs font-bold text-emerald-700">🏁</span>
          </div>
        `).join('')}
      </div>

      ${winnerIdx !== -1 ? `
        <div class="text-center py-6 bg-amber-50 border border-amber-200 rounded-2xl">
          <div class="text-2xl font-extrabold text-amber-900 mb-2">🏆 ${RACE_TEAMS[winnerIdx].name} ${RACE_TEAMS[winnerIdx].icon} đã về đích đầu tiên!</div>
          <button onclick="initRaceGame()" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">Tổ chức lượt đua mới</button>
        </div>
      ` : `
        <div class="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
          <div class="flex items-center justify-between">
            <span class="px-3 py-1 rounded-full text-xs font-bold ${RACE_TEAMS[raceTurn].color}">
              Lượt trả lời: ${RACE_TEAMS[raceTurn].name} ${RACE_TEAMS[raceTurn].icon}
            </span>
            <span class="text-xs text-slate-500 font-semibold">Lớp ${q.grade}</span>
          </div>
          <p class="font-bold text-slate-900">${q.question}</p>
          <div class="grid sm:grid-cols-2 gap-2.5">
            ${q.options.map((opt, idx) => `
              <button onclick="answerRace(${idx})" class="text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 text-sm font-semibold transition-all">
                ${String.fromCharCode(65 + idx)}. ${opt}
              </button>
            `).join('')}
          </div>
        </div>
      `}
    </div>
  `;
}

function answerRace(idx) {
  const questions = window.NV_DATA.quizQuestions;
  const q = questions[raceQIdx % questions.length];
  if (idx === q.answer) {
    racePos[raceTurn] += 25;
    playSound(racePos[raceTurn] >= 100 ? 'win' : 'correct');
    showToast(`${RACE_TEAMS[raceTurn].name} trả lời đúng! Tiến +25%`);
  } else {
    playSound('wrong');
    showToast('Chưa chính xác! Đổi lượt cho đội tiếp theo.');
  }
  raceTurn = (raceTurn + 1) % raceTeamCount;
  raceQIdx++;
  renderRaceBoard();
}

// ==================== 3. AI TOOLS NGỮ VĂN ====================
function renderAiToolsView() {
  const tabs = [
    { id: 'lesson', label: 'Soạn Giáo Án (CV 5512)', icon: 'file-text' },
    { id: 'exam', label: 'Tạo Đề & Ma Trận (TT 22)', icon: 'clipboard-check' },
    { id: 'skkn', label: 'Gợi Ý Đề Cương SKKN', icon: 'lightbulb' }
  ];

  return `
    <div class="space-y-6 animate-fade-in">
      <div class="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        ${tabs.map(t => `
          <button onclick="state.activeAiTab='${t.id}'; renderCurrentView()" class="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${state.activeAiTab === t.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}">
            <i data-lucide="${t.icon}" class="w-4 h-4"></i>
            <span>${t.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="grid lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          ${renderAiForm()}
        </div>
        <div class="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-bold text-slate-900 text-sm">Kết quả sinh tự động</h3>
            <div class="flex gap-2">
              <button onclick="copyAiOutput()" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Sao chép</button>
              <button onclick="downloadAiOutput()" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">Tải về (.txt)</button>
            </div>
          </div>
          <textarea id="aiOutputBox" rows="16" class="w-full flex-1 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm font-mono leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Chọn thông số bên trái và bấm nút Tạo để xem kết quả..."></textarea>
        </div>
      </div>
    </div>
  `;
}

function renderAiForm() {
  if (state.activeAiTab === 'lesson') {
    return `
      <h3 class="font-bold text-slate-900">Thông tin Kế hoạch bài dạy</h3>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Khối lớp</label>
        <select id="aiGrade" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
          <option value="6">Ngữ Văn 6</option>
          <option value="7">Ngữ Văn 7</option>
          <option value="8" selected>Ngữ Văn 8</option>
          <option value="9">Ngữ Văn 9</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Bộ sách giáo khoa</label>
        <select id="aiBook" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
          <option>Kết nối tri thức với cuộc sống</option>
          <option>Chân trời sáng tạo</option>
          <option>Cánh diều</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Tên bài học / Văn bản</label>
        <input id="aiTopic" type="text" value="Lão Hạc (Nam Cao)" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
      </div>
      <button onclick="generateLessonPlan()" class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm">
        ✨ Tạo Giáo Án 5512
      </button>
    `;
  }
  if (state.activeAiTab === 'exam') {
    return `
      <h3 class="font-bold text-slate-900">Thông số Đề kiểm tra (TT 22)</h3>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Khối lớp</label>
        <select id="aiExamGrade" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
          <option value="6">Ngữ Văn 6</option>
          <option value="7">Ngữ Văn 7</option>
          <option value="8" selected>Ngữ Văn 8</option>
          <option value="9">Ngữ Văn 9</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Thời gian làm bài</label>
        <select id="aiExamTime" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
          <option value="45 phút">Kiểm tra 45 phút</option>
          <option value="90 phút" selected>Kiểm tra Giữa kì / Cuối kì (90 phút)</option>
        </select>
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-500 mb-1">Thể loại ngữ liệu Đọc hiểu</label>
        <select id="aiExamGenre" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
          <option>Truyện ngắn</option>
          <option>Thơ</option>
          <option>Văn bản nghị luận</option>
          <option>Văn bản thông tin</option>
        </select>
      </div>
      <button onclick="generateExam()" class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm">
        ✨ Sinh Ma Trận &amp; Đề Mẫu
      </button>
    `;
  }
  return `
    <h3 class="font-bold text-slate-900">Đề xuất Sáng kiến kinh nghiệm</h3>
    <div>
      <label class="block text-xs font-bold text-slate-500 mb-1">Hướng nghiên cứu</label>
      <select id="aiSkknTopic" class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold">
        <option>Ứng dụng AI và trò chơi tương tác trong dạy học Đọc hiểu Ngữ Văn THCS</option>
        <option>Rèn luyện kỹ năng viết đoạn văn nghị luận xã hội cho học sinh lớp 8, 9</option>
        <option>Phát triển năng lực Nói và nghe thông qua phương pháp đóng vai</option>
      </select>
    </div>
    <button onclick="generateSkkn()" class="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm shadow-sm">
      ✨ Tạo Đề Cương SKKN
    </button>
  `;
}

function generateLessonPlan() {
  const grade = document.getElementById('aiGrade').value;
  const book = document.getElementById('aiBook').value;
  const topic = document.getElementById('aiTopic').value || 'Văn bản Ngữ Văn';
  const text = `KẾ HOẠCH BÀI DẠY (CÔNG VĂN 5512)
Môn: Ngữ Văn ${grade} | Bộ sách: ${book}
Bài học: ${topic}
--------------------------------------------------

I. MỤC TIÊU
1. Kiến thức: Nhận biết và phân tích được đặc trưng thể loại, nội dung và nghệ thuật của văn bản "${topic}".
2. Năng lực: Năng lực đọc hiểu văn bản, làm việc nhóm, giải quyết vấn đề và sáng tạo.
3. Phẩm chất: Nhân ái, trung thực, trân trọng giá trị văn học và cuộc sống.

II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
- Máy chiếu, phiếu học tập, trò chơi tương tác (Vòng quay may mắn / Rung chuông vàng).

III. TIẾN TRÌNH DẠY HỌC
1. Hoạt động 1: Khởi động (5 phút)
   - Tổ chức trò chơi "Lật thẻ bí mật" hoặc "Vòng quay may mắn" kết nối kiến thức nền.
2. Hoạt động 2: Hình thành kiến thức mới (20 phút)
   - Đọc văn bản, tìm hiểu tác giả - tác phẩm.
   - Thảo luận nhóm trên phiếu học tập phân tích nhân vật/hình ảnh nghệ thuật.
3. Hoạt động 3: Luyện tập (12 phút)
   - Trả lời nhanh bộ câu hỏi trắc nghiệm củng cố.
4. Hoạt động 4: Vận dụng (8 phút)
   - Viết đoạn văn ngắn (5-7 câu) nêu cảm nhận hoặc liên hệ thực tiễn.`;
  document.getElementById('aiOutputBox').value = text;
  showToast('Đã tạo khung Giáo án 5512!');
}

function generateExam() {
  const grade = document.getElementById('aiExamGrade').value;
  const time = document.getElementById('aiExamTime').value;
  const genre = document.getElementById('aiExamGenre').value;
  const text = `MA TRẬN & ĐỀ KIỂM TRA NGỮ VĂN ${grade} (THÔNG TƯ 22)
Thời gian: ${time} | Ngữ liệu Đọc hiểu: ${genre}
--------------------------------------------------

PHẦN I. MA TRẬN ĐỀ (Tỉ lệ chuẩn 40% Đọc hiểu - 60% Viết)
1. Đọc hiểu (${genre} - ngoài SGK): 4.0 điểm
   - Nhận biết (2 câu): Xác định thể loại, ngôi kể/biện pháp tu từ.
   - Thông hiểu (2 câu): Phân tích ý nghĩa chi tiết, thông điệp.
   - Vận dụng (1 câu): Rút ra bài học cho bản thân.
2. Viết: 6.0 điểm
   - Câu 1 (2.0 điểm): Viết đoạn văn (khoảng 200 chữ) phân tích một khía cạnh của ngữ liệu.
   - Câu 2 (4.0 điểm): Viết bài văn nghị luận / tự sự theo yêu cầu chương trình lớp ${grade}.

PHẦN II. GỢI Ý HƯỚNG DẪN CHẤM
- Đảm bảo cấu trúc 3 phần, diễn đạt mạch lạc, không mắc lỗi chính tả.
- Khuyến khích bài viết có cảm xúc chân thành và sáng tạo.`;
  document.getElementById('aiOutputBox').value = text;
  showToast('Đã sinh Ma trận & Đề mẫu!');
}

function generateSkkn() {
  const topic = document.getElementById('aiSkknTopic').value;
  const text = `ĐỀ CƯƠNG SÁNG KIẾN KINH NGHIỆM (SKKN)
Tên đề tài: "${topic}"
--------------------------------------------------

PHẦN I. ĐẶT VẤN ĐỀ
1. Lí do chọn đề tài (Bối cảnh đổi mới GDPT 2018 & chuyển đổi số).
2. Mục đích, đối tượng và phạm vi nghiên cứu.

PHẦN II. GIẢI QUYẾT VẤN ĐỀ
1. Cơ sở lí luận và thực tiễn (Khảo sát đầu năm học).
2. Các biện pháp thực hiện:
   - Biện pháp 1: Thiết kế hoạt động khởi động bằng trò chơi tương tác (Vòng quay, Lật thẻ).
   - Biện pháp 2: Ứng dụng công cụ AI hỗ trợ tạo phiếu học tập và câu hỏi phân hóa.
   - Biện pháp 3: Đánh giá học sinh qua sản phẩm sáng tạo.
3. Kết quả thực nghiệm (So sánh đối chứng trước và sau khi áp dụng).

PHẦN III. KẾT LUẬN VÀ KIẾN NGHỊ
- Bài học kinh nghiệm và hướng nhân rộng trong tổ chuyên môn.`;
  document.getElementById('aiOutputBox').value = text;
  showToast('Đã tạo đề cương SKKN!');
}

function copyAiOutput() {
  const box = document.getElementById('aiOutputBox');
  if (!box || !box.value) return showToast('Chưa có nội dung để sao chép!');
  navigator.clipboard.writeText(box.value);
  showToast('Đã sao chép vào bộ nhớ tạm!');
}

function downloadAiOutput() {
  const box = document.getElementById('aiOutputBox');
  if (!box || !box.value) return showToast('Chưa có nội dung để tải về!');
  const blob = new Blob([box.value], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ngu-van-thcs-${state.activeAiTab}.txt`;
  a.click();
  showToast('Đang tải file xuống...');
}

// ==================== 4. KHO HỌC LIỆU ====================
function renderResourcesView() {
  const { grade, category } = state.resourceFilter;
  const filtered = window.NV_DATA.resources.filter(r => {
    const matchGrade = grade === 'all' || String(r.grade) === String(grade);
    const matchCat = category === 'all' || r.category === category;
    return matchGrade && matchCat;
  });

  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm">
        <div class="flex flex-wrap gap-2">
          ${['all', '6', '7', '8', '9'].map(g => `
            <button onclick="state.resourceFilter.grade='${g}'; renderCurrentView()" class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${grade === g ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
              ${g === 'all' ? 'Tất cả khối' : 'Lớp ' + g}
            </button>
          `).join('')}
        </div>
        <select onchange="state.resourceFilter.category=this.value; renderCurrentView()" class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold">
          <option value="all" ${category === 'all' ? 'selected' : ''}>Tất cả phân môn</option>
          <option value="Đọc hiểu văn bản" ${category === 'Đọc hiểu văn bản' ? 'selected' : ''}>Đọc hiểu văn bản</option>
          <option value="Thực hành tiếng Việt" ${category === 'Thực hành tiếng Việt' ? 'selected' : ''}>Thực hành tiếng Việt</option>
          <option value="Viết" ${category === 'Viết' ? 'selected' : ''}>Viết</option>
          <option value="Nói và nghe" ${category === 'Nói và nghe' ? 'selected' : ''}>Nói và nghe</option>
        </select>
      </div>

      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${filtered.map(r => `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold">Lớp ${r.grade}</span>
                <span class="text-[11px] font-semibold text-slate-400">${r.category}</span>
              </div>
              <h4 class="font-bold text-slate-900 mb-1.5">${r.title}</h4>
              <p class="text-xs text-slate-600 leading-relaxed mb-3">${r.summary}</p>
              <ul class="space-y-1 mb-4">
                ${r.highlights.map(h => `<li class="text-xs text-slate-700 flex items-start gap-1.5"><span class="text-emerald-500 font-bold">•</span><span>${h}</span></li>`).join('')}
              </ul>
            </div>
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>${r.book}</span>
              <button onclick="navigator.clipboard.writeText('${r.title}: ${r.summary}'); showToast('Đã sao chép tóm tắt!')" class="text-indigo-600 font-bold hover:underline">Sao chép</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==================== 5. QUẢN LÝ LỚP HỌC ====================
function renderClassesView() {
  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 class="font-bold text-slate-900 mb-3">Thêm lớp học mới</h3>
        <div class="grid sm:grid-cols-3 gap-3">
          <input id="newClassName" type="text" placeholder="Tên lớp (VD: Lớp 7A3)" class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
          <select id="newClassGrade" class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold">
            <option value="6">Khối 6</option>
            <option value="7">Khối 7</option>
            <option value="8">Khối 8</option>
            <option value="9">Khối 9</option>
          </select>
          <button onclick="addNewClass()" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold">+ Thêm lớp</button>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        ${state.classes.map(c => `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="font-bold text-slate-900">${c.name}</h4>
                <span class="text-xs text-slate-500">Khối ${c.grade} • ${c.students.length} học sinh</span>
              </div>
              <button onclick="deleteClass('${c.id}')" class="text-xs text-rose-600 hover:underline font-semibold">Xóa lớp</button>
            </div>
            <textarea id="cls-students-${c.id}" rows="5" class="w-full rounded-xl border border-slate-200 p-3 text-xs">${c.students.join('\n')}</textarea>
            <div class="flex justify-end">
              <button onclick="updateClassStudents('${c.id}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold">Lưu danh sách</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function addNewClass() {
  const name = document.getElementById('newClassName').value.trim();
  const grade = Number(document.getElementById('newClassGrade').value);
  if (!name) return showToast('Vui lòng nhập tên lớp!');
  const id = 'cls-' + Date.now();
  state.classes.push({ id, name, grade, students: ['Học sinh 1', 'Học sinh 2', 'Học sinh 3'] });
  saveClasses(state.classes);
  showToast(`Đã thêm ${name}!`);
  renderCurrentView();
}

function updateClassStudents(id) {
  const raw = document.getElementById(`cls-students-${id}`).value;
  const list = raw.split('\n').map(s => s.trim()).filter(Boolean);
  const cls = state.classes.find(c => c.id === id);
  if (cls) {
    cls.students = list;
    saveClasses(state.classes);
    showToast(`Đã lưu ${list.length} học sinh cho ${cls.name}`);
    renderCurrentView();
  }
}

function deleteClass(id) {
  if (state.classes.length <= 1) return showToast('Cần giữ lại ít nhất 1 lớp học!');
  state.classes = state.classes.filter(c => c.id !== id);
  if (state.selectedClassId === id) state.selectedClassId = state.classes[0].id;
  saveClasses(state.classes);
  showToast('Đã xóa lớp học!');
  renderCurrentView();
}
