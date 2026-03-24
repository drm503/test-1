// ── Storage helpers ──────────────────────────────────────────
const STORAGE_KEY = 'gallery_photos';

function loadPhotos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function savePhotos() {
  // Only persist photos whose src isn't a blob URL (those don't survive reload)
  const toSave = photos.filter(p => !p.src.startsWith('blob:'));
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave)); } catch {}
}

// ── Data ─────────────────────────────────────────────────────
const defaultPhotos = [
  { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', title: 'פסגות שלגיות', category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800', title: 'אורות העיר',    category: 'city'   },
  { src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800', title: 'שקיעה בים',    category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800', title: 'חיוך',          category: 'people' },
  { src: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800', title: 'קו הרקיע',     category: 'city'   },
  { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800', title: 'יער אורנים',   category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800', title: 'פורטרט',       category: 'people' },
  { src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800', title: 'רחוב עירוני',  category: 'city'   },
  { src: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=800', title: 'זריחה בהרים',  category: 'nature' },
  { src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800', title: 'חברים',        category: 'people' },
  { src: 'https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=800', title: 'לילה בעיר',    category: 'city'   },
  { src: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800', title: 'נוף כפרי',     category: 'nature' },
];

const saved = loadPhotos();
const photos = saved.length ? saved : [...defaultPhotos];

// ── State ─────────────────────────────────────────────────────
let currentIndex  = 0;
let filteredPhotos = [...photos];
let activeFilter  = 'all';

// ── DOM refs ──────────────────────────────────────────────────
const gallery     = document.getElementById('gallery');
const emptyMsg    = document.getElementById('empty-msg');
const lightbox    = document.getElementById('lightbox');
const lbImg       = document.getElementById('lightbox-img');
const lbCaption   = document.getElementById('lightbox-caption');
const lbClose     = document.getElementById('lightbox-close');
const lbPrev      = document.getElementById('lightbox-prev');
const lbNext      = document.getElementById('lightbox-next');
const filterBtns  = document.querySelectorAll('.filter-btn');
const uploadArea  = document.getElementById('upload-area');
const fileInput   = document.getElementById('file-upload');

const uploadModal  = document.getElementById('upload-modal');
const modalPreview = document.getElementById('modal-preview');
const modalTitle   = document.getElementById('modal-title');
const modalCat     = document.getElementById('modal-category');
const modalSave    = document.getElementById('modal-save');
const modalCancel  = document.getElementById('modal-cancel');
const modalCounter = document.getElementById('modal-counter');

document.getElementById('year').textContent = new Date().getFullYear();

// ── Category label ────────────────────────────────────────────
const catLabels = { nature: 'טבע', city: 'עיר', people: 'אנשים', other: 'אחר' };
function categoryLabel(cat) { return catLabels[cat] || cat; }

// ── Build gallery ─────────────────────────────────────────────
function buildGallery(list) {
  gallery.innerHTML = '';
  emptyMsg.hidden = list.length > 0;

  list.forEach((photo, i) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.dataset.index = i;

    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = photo.title;
    img.loading = 'lazy';

    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.innerHTML = `
      <div class="overlay-text">
        <div class="title">${photo.title}</div>
        <div class="category">${categoryLabel(photo.category)}</div>
      </div>`;

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.title = 'מחק תמונה';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', e => {
      e.stopPropagation();
      deletePhoto(photo);
    });

    item.appendChild(img);
    item.appendChild(overlay);
    item.appendChild(delBtn);
    item.addEventListener('click', () => openLightbox(i));
    gallery.appendChild(item);
  });
}

// ── Delete photo ──────────────────────────────────────────────
function deletePhoto(photo) {
  const idx = photos.indexOf(photo);
  if (idx === -1) return;
  photos.splice(idx, 1);
  savePhotos();
  applyFilter();
}

// ── Filter ────────────────────────────────────────────────────
function applyFilter() {
  filteredPhotos = activeFilter === 'all'
    ? [...photos]
    : photos.filter(p => p.category === activeFilter);
  buildGallery(filteredPhotos);
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});

// ── Lightbox ──────────────────────────────────────────────────
function openLightbox(index) {
  currentIndex = index;
  showLbPhoto(currentIndex);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showLbPhoto(index) {
  const photo = filteredPhotos[index];
  lbImg.src = photo.src;
  lbImg.alt = photo.title;
  lbCaption.textContent = `${photo.title} — ${categoryLabel(photo.category)}`;
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

lbPrev.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
  showLbPhoto(currentIndex);
});

lbNext.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % filteredPhotos.length;
  showLbPhoto(currentIndex);
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length; showLbPhoto(currentIndex); }
  if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % filteredPhotos.length; showLbPhoto(currentIndex); }
});

// ── Upload modal queue ─────────────────────────────────────────
let uploadQueue = [];
let queuePos    = 0;

function openUploadModal(files) {
  uploadQueue = Array.from(files).filter(f => f.type.startsWith('image/'));
  queuePos = 0;
  if (uploadQueue.length === 0) return;
  showModalItem(0);
}

function showModalItem(pos) {
  const file = uploadQueue[pos];
  modalPreview.src = URL.createObjectURL(file);
  modalTitle.value = file.name.replace(/\.[^.]+$/, '');
  modalCat.value = 'nature';
  modalCounter.textContent = uploadQueue.length > 1
    ? `תמונה ${pos + 1} מתוך ${uploadQueue.length}`
    : '';
  uploadModal.hidden = false;
  document.body.style.overflow = 'hidden';
  modalTitle.focus();
}

function commitCurrent() {
  const file = uploadQueue[queuePos];
  const url  = URL.createObjectURL(file);
  photos.push({ src: url, title: modalTitle.value.trim() || file.name, category: modalCat.value });
}

function advanceQueue() {
  queuePos++;
  if (queuePos < uploadQueue.length) {
    showModalItem(queuePos);
  } else {
    closeModal();
  }
}

function closeModal() {
  uploadModal.hidden = true;
  document.body.style.overflow = '';
  savePhotos();
  applyFilter();
}

modalSave.addEventListener('click', () => {
  commitCurrent();
  advanceQueue();
});

modalCancel.addEventListener('click', advanceQueue);

// Allow Enter key to save
uploadModal.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); commitCurrent(); advanceQueue(); }
  if (e.key === 'Escape') advanceQueue();
});

// ── File input & drag-drop ────────────────────────────────────
fileInput.addEventListener('change', e => {
  openUploadModal(e.target.files);
  fileInput.value = '';
});

uploadArea.addEventListener('dragover', e => {
  e.preventDefault();
  uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));

uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');
  openUploadModal(e.dataTransfer.files);
});

// ── Init ──────────────────────────────────────────────────────
applyFilter();
