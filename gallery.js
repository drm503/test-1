// ===== נתוני תמונות לדוגמה =====
// כדי להוסיף תמונות משלך: הוסף אובייקטים למערך photos
// src: נתיב לתמונה (יחסי לתיקיית האתר)
// title: שם התמונה
// category: קטגוריה (nature / city / people)

const photos = [
  {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    title: 'פסגות שלגיות',
    category: 'nature'
  },
  {
    src: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800',
    title: 'אורות העיר',
    category: 'city'
  },
  {
    src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800',
    title: 'שקיעה בים',
    category: 'nature'
  },
  {
    src: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800',
    title: 'חיוך',
    category: 'people'
  },
  {
    src: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800',
    title: 'קו הרקיע',
    category: 'city'
  },
  {
    src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800',
    title: 'יער אורנים',
    category: 'nature'
  },
  {
    src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800',
    title: 'פורטרט',
    category: 'people'
  },
  {
    src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800',
    title: 'רחוב עירוני',
    category: 'city'
  },
  {
    src: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=800',
    title: 'זריחה בהרים',
    category: 'nature'
  },
  {
    src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800',
    title: 'חברים',
    category: 'people'
  },
  {
    src: 'https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=800',
    title: 'לילה בעיר',
    category: 'city'
  },
  {
    src: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
    title: 'נוף כפרי',
    category: 'nature'
  }
];

// ===== מצב =====
let currentIndex = 0;
let filteredPhotos = [...photos];
let activeFilter = 'all';

// ===== אלמנטים =====
const gallery    = document.getElementById('gallery');
const lightbox   = document.getElementById('lightbox');
const lbImg      = document.getElementById('lightbox-img');
const lbCaption  = document.getElementById('lightbox-caption');
const lbClose    = document.getElementById('lightbox-close');
const lbPrev     = document.getElementById('lightbox-prev');
const lbNext     = document.getElementById('lightbox-next');
const filterBtns = document.querySelectorAll('.filter-btn');

document.getElementById('year').textContent = new Date().getFullYear();

// ===== בניית הגלריה =====
function buildGallery(list) {
  gallery.innerHTML = '';
  if (list.length === 0) {
    gallery.innerHTML = '<p style="text-align:center;color:#666;padding:60px 0">אין תמונות בקטגוריה זו</p>';
    return;
  }
  list.forEach((photo, i) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.dataset.index = i;
    item.innerHTML = `
      <img src="${photo.src}" alt="${photo.title}" loading="lazy" />
      <div class="overlay">
        <div class="overlay-text">
          <div class="title">${photo.title}</div>
          <div class="category">${categoryLabel(photo.category)}</div>
        </div>
      </div>
    `;
    item.addEventListener('click', () => openLightbox(i));
    gallery.appendChild(item);
  });
}

function categoryLabel(cat) {
  const map = { nature: 'טבע', city: 'עיר', people: 'אנשים' };
  return map[cat] || cat;
}

// ===== פילטר =====
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    filteredPhotos = activeFilter === 'all'
      ? [...photos]
      : photos.filter(p => p.category === activeFilter);
    buildGallery(filteredPhotos);
  });
});

// ===== Lightbox =====
function openLightbox(index) {
  currentIndex = index;
  showPhoto(currentIndex);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showPhoto(index) {
  const photo = filteredPhotos[index];
  lbImg.src = photo.src;
  lbImg.alt = photo.title;
  lbCaption.textContent = `${photo.title} — ${categoryLabel(photo.category)}`;
}

lbClose.addEventListener('click', closeLightbox);

lbPrev.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
  showPhoto(currentIndex);
});

lbNext.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % filteredPhotos.length;
  showPhoto(currentIndex);
});

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length; showPhoto(currentIndex); }
  if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % filteredPhotos.length; showPhoto(currentIndex); }
});

// ===== העלאת תמונות מקומיות =====
function addUploadArea() {
  const uploadDiv = document.createElement('div');
  uploadDiv.className = 'upload-area';
  uploadDiv.innerHTML = `
    <label for="file-upload">
      <div class="upload-icon">📷</div>
      <p><strong>לחץ להוספת תמונות</strong></p>
      <p style="font-size:0.85rem;margin-top:6px">או גרור לכאן קבצים</p>
      <input type="file" id="file-upload" accept="image/*" multiple />
    </label>
  `;
  document.querySelector('header').appendChild(uploadDiv);

  const input = document.getElementById('file-upload');
  input.addEventListener('change', handleFiles);

  uploadDiv.addEventListener('dragover', e => { e.preventDefault(); uploadDiv.style.borderColor = 'var(--accent)'; });
  uploadDiv.addEventListener('dragleave', () => { uploadDiv.style.borderColor = ''; });
  uploadDiv.addEventListener('drop', e => {
    e.preventDefault();
    uploadDiv.style.borderColor = '';
    handleFileList(e.dataTransfer.files);
  });
}

function handleFiles(e) {
  handleFileList(e.target.files);
}

function handleFileList(files) {
  Array.from(files).forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const newPhoto = { src: url, title: file.name.replace(/\.[^.]+$/, ''), category: 'nature' };
    photos.push(newPhoto);
  });
  filteredPhotos = activeFilter === 'all'
    ? [...photos]
    : photos.filter(p => p.category === activeFilter);
  buildGallery(filteredPhotos);
}

// ===== אתחול =====
buildGallery(filteredPhotos);
addUploadArea();
