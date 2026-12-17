// On page load/reload, start back at the very top of the webpage.
document.querySelectorAll('a[href="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
  });
});

if('scrollRestoration' in history){
    history.scrollRestoration = 'manual';
}
window.scrollTo(0,0);

//Lightbox Element

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const closeBtn = document.getElementById('closeLightbox');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const triggers = document.querySelectorAll('.lightbox-trigger');

let imageData = {};
let imageKeys = [];
let currentIndex = 0;

const preloadedUrls = new Set();

fetch('images.json')
  .then(response => {
    if (!response.ok) throw new Error('Could not load images.json');
    return response.json();
  })
  .then(data => {
    imageData = data;
    imageKeys = Object.keys(data);
  })
  .catch(error => console.error('Error loading image data:', error));

function preloadAdjacentImages(index) {
  if (imageKeys.length <= 1) return;

  const prevIndex = (index - 1 + imageKeys.length) % imageKeys.length;
  const nextIndex = (index + 1) % imageKeys.length;

  [prevIndex, nextIndex].forEach(adjIndex => {
    const key = imageKeys[adjIndex];
    const url = imageData[key]?.src;

    if (url && !preloadedUrls.has(url)) {
      const img = new Image();
      img.src = url;
      preloadedUrls.add(url);
    }
  });
}

function showImageAtIndex(index, animate = true) {
  if (imageKeys.length === 0) return;

  currentIndex = (index + imageKeys.length) % imageKeys.length;
  const key = imageKeys[currentIndex];
  const item = imageData[key];

  const updateDOM = () => {
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || '';
    
    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption || '';
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${imageKeys.length}`;
    }

    preloadAdjacentImages(currentIndex);
  };

  if (animate && lightbox.open) {
    lightboxImg.classList.add('fade-out');
    setTimeout(() => {
      updateDOM();
      lightboxImg.classList.remove('fade-out');
    }, 180);
  } else {
    updateDOM();
  }
}

triggers.forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.id;
    const foundIndex = imageKeys.indexOf(id);

    if (foundIndex === -1) {
      console.warn(`No entry found in images.json for ID: "${id}"`);
      return;
    }

    showImageAtIndex(foundIndex, false);
    lightbox.showModal();
  });
});

prevBtn.addEventListener('click', () => showImageAtIndex(currentIndex - 1, true));
nextBtn.addEventListener('click', () => showImageAtIndex(currentIndex + 1, true));

document.addEventListener('keydown', (event) => {
  if (!lightbox.open) return;

  if (event.key === 'ArrowLeft') {
    showImageAtIndex(currentIndex - 1, true);
  } else if (event.key === 'ArrowRight') {
    showImageAtIndex(currentIndex + 1, true);
  }
});

closeBtn.addEventListener('click', () => lightbox.close());

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

lightbox.addEventListener('close', () => {
  setTimeout(() => {
    if (!lightbox.open) {
      lightboxImg.src = '';
      lightboxImg.alt = '';
    }
  }, 250);
});

//Barrel Roll
const rollBtn = document.getElementById('rollBtn');

rollBtn.addEventListener('click', () => {
    document.body.classList.add('do-barrel-roll');
    document.body.addEventListener('animationend', () => {
        document.body.classList.remove('do-barrel-roll');
    }, {once: true});
});

// Mobile Dropdown Controls
const navbar = document.querySelector('.navbar');

document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    closeMenu();
  }
});



