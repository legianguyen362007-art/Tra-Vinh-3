// ===== CAROUSEL =====
const carouselState = {};

function initCarousel(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const slides = el.querySelectorAll('.carousel-slide');
  const total = slides.length;
  if (total === 0) return;
  carouselState[id] = { index: 0, total };

  // Tạo dots
  const dotsContainer = document.getElementById('dots-' + id);
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.onclick = () => goToSlide(id, i);
      dotsContainer.appendChild(dot);
    });
  }

  // Auto-play
  setInterval(() => moveCarousel(id, 1), 4000);
}

function moveCarousel(id, dir) {
  const state = carouselState[id];
  if (!state) return;
  state.index = (state.index + dir + state.total) % state.total;
  updateCarousel(id);
}

function goToSlide(id, index) {
  if (!carouselState[id]) return;
  carouselState[id].index = index;
  updateCarousel(id);
}

function updateCarousel(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const state = carouselState[id];
  const track = el.querySelector('.carousel-track');
  if (track) track.style.transform = `translateX(-${state.index * 100}%)`;
  const dots = el.querySelectorAll('.dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === state.index));
}

// ===== MUSIC TOGGLE =====
let musicPlaying = false;
let music = null;
let musicBtn = null;

function setMusicState(playing) {
  musicPlaying = playing;
  if (!musicBtn) return;
  if (playing) {
    musicBtn.innerHTML = '🔇 Tắt nhạc';
    musicBtn.classList.add('playing');
  } else {
    musicBtn.innerHTML = '🎵 Bật nhạc';
    musicBtn.classList.remove('playing');
  }
}

function toggleMusic() {
  if (!music) return;
  if (musicPlaying) {
    music.pause();
    setMusicState(false);
  } else {
    music.play()
      .then(() => setMusicState(true))
      .catch(() => {
        alert('Không tìm thấy file nhạc!\nHãy đặt file nhạc vào thư mục và đặt tên: background.mp3');
      });
  }
}

function tryAutoPlay() {
  if (musicPlaying || !music) return;
  music.play()
    .then(() => setMusicState(true))
    .catch(() => {}); // Không có file nhạc thì bỏ qua
}

// ===== MUSIC NOTICE BANNER =====
function dismissNotice(e) {
  if (e) e.stopPropagation();
  const notice = document.getElementById('musicNotice');
  if (notice) {
    notice.style.transition = 'opacity 0.3s';
    notice.style.opacity = '0';
    setTimeout(() => notice.remove(), 300);
  }
}

// ===== SCROLL ANIMATION =====
function revealOnScroll() {
  const cards = document.querySelectorAll('.place-card, .info-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
  });
}

// ===== STAR RATING =====
const ratingLabels = ['', 'Tệ 😞', 'Tạm được 😐', 'Ngon đó 😊', 'Rất ngon 😋', 'Amazing Gút Chóp! 🤩'];

function initStarRatings() {
  document.querySelectorAll('.stars').forEach(starsEl => {
    const id = starsEl.dataset.id;
    const resultEl = document.getElementById('result-' + id);
    const stars = Array.from(starsEl.querySelectorAll('.star'));

    // Khôi phục điểm đã lưu
    const saved = localStorage.getItem('rating-' + id);
    if (saved) {
      highlightStars(stars, parseInt(saved));
      if (resultEl) resultEl.textContent = ratingLabels[parseInt(saved)];
    }

    stars.forEach(star => {
      // Hover: sáng lên đến sao đang trỏ
      star.addEventListener('mouseenter', () => {
        const val = parseInt(star.dataset.value);
        stars.forEach(s => {
          s.classList.toggle('hovered', parseInt(s.dataset.value) <= val);
          s.classList.remove('selected');
        });
      });

      // Mouse rời: khôi phục trạng thái đã lưu
      star.addEventListener('mouseleave', () => {
        stars.forEach(s => s.classList.remove('hovered'));
        const savedVal = localStorage.getItem('rating-' + id);
        if (savedVal) highlightStars(stars, parseInt(savedVal));
      });

      // Click: lưu điểm vào localStorage
      star.addEventListener('click', (e) => {
        e.stopPropagation(); // Ngăn click lan lên document (tránh trigger tryAutoPlay)
        const val = parseInt(star.dataset.value);
        localStorage.setItem('rating-' + id, val);
        highlightStars(stars, val);
        if (resultEl) {
          resultEl.textContent = ratingLabels[val];
          resultEl.classList.remove('just-rated');
          void resultEl.offsetWidth; // reset animation
          resultEl.classList.add('just-rated');
        }
      });
    });
  });
}

function highlightStars(stars, value) {
  stars.forEach(s => {
    s.classList.remove('hovered');
    s.classList.toggle('selected', parseInt(s.dataset.value) <= value);
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  // Khởi tạo music
  music = document.getElementById('bgMusic');
  musicBtn = document.getElementById('musicBtn');

  // Khởi tạo banner nhạc
  const notice = document.getElementById('musicNotice');
  if (notice) {
    notice.addEventListener('click', (e) => {
      if (e.target.classList.contains('notice-close')) return;
      tryAutoPlay();
      dismissNotice();
    });
  }

  // Bật nhạc lần đầu khi người dùng click vào bất kỳ đâu (trừ sao đánh giá)
  document.addEventListener('click', function onFirstClick(e) {
    if (e.target.classList.contains('star')) return; // bỏ qua click sao
    tryAutoPlay();
    document.removeEventListener('click', onFirstClick);
  });

  // Khởi tạo tất cả carousel
  const carouselIds = [
    'carousel-ruouxuanthanh',
    'carousel-banhtet',
    'carousel-duasap',
    'carousel-bunnuoclèo',
    'carousel-comdep',
    'carousel-banhcanh',
    'carousel-chethaotnot',
    'carousel-goinosen',
    'carousel-banhokladua',
    'carousel-mamkho',
    'carousel-laumam',
    'carousel-banhcucai',
    'carousel-chuotdongnuong',
    'carousel-banhtambi',
    'carousel-tomtichhap'
  ];
  carouselIds.forEach(id => initCarousel(id));

  // Khởi tạo đánh giá sao
  initStarRatings();

  // Scroll animation
  revealOnScroll();
});
