// Pixel art: each character is one pixel, "." is transparent.
const ART = {
  heart: ['.aa.aa.', 'abbabba', 'abbbbba', 'abbbbba', '.abbba.', '..aba..', '...a...'],
  folder: [
    '.aaaaa..........', 'abbbbba.........', 'abbbbbbaaaaaaaa.', 'abbbbbbbbbbbbbba',
    'aaaaaaaaaaaaaaaa', 'accccccccccccccc', 'accccccccccccccc', '.acccccccccccccc',
    '.acccccccccccccc', '..aaaaaaaaaaaaaa',
  ],
  sparkle: ['...a...', '...a...', '..aaa..', 'aaaaaaa', '..aaa..', '...a...', '...a...'],
  cloud: [
    '.......aaaa.............', '.....aabbbbaa....aaa....', '....abbbbbbbba..abbba...',
    '..aaabbbbbbbbbaabbbbbaa.', '.abbbbbbbbbbbbbbbbbbbbba', 'abbbbbcbbbbbbcbbbbbcbbba',
    'accccccccccccccccccccca.', '.aaaaaaaaaaaaaaaaaaaaa..',
  ],
  flower: [
    '...aaa...', '.aabbbaa.', '.abcccba.', 'abccdccba', '.abcccba.', '.aabbbaa.', '...aaa...',
    '....e....', '....e....', '.ff.e....', '..ffe.ff.', '....eff..', '....e....', '....e....',
  ],
};
const COLORS = {
  heart: { a: '#7a1020', b: '#ff4f4f' },
  folder: { a: '#090921', b: '#f6f08a', c: '#e3e36a' },
  sparkle: { a: '#ffb401' },
  cloud: { a: '#a9a6e8', b: '#fff', c: '#beebf4' },
  flower: { a: '#a85a00', b: '#ffb401', c: '#fdff00', d: '#5a2a00', e: '#17820f', f: '#3fbf2a' },
};

for (const [name, rows] of Object.entries(ART)) {
  const width = rows[0].length;
  const rects = rows
    .flatMap((row, y) => [...row].map((ch, x) =>
      ch === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${COLORS[name][ch]}"/>`))
    .join('');
  for (const el of document.querySelectorAll(`.px.${name}`)) {
    el.style.setProperty('--ar', `${width}/${rows.length}`);
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 ${width} ${rows.length}">${rects}</svg>`;
  }
}

// Foreground grass, drawn with a fixed pseudo-random sequence so it never changes between visits.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const blades = Array.from({ length: 520 }, () => {
  const x = rand() * 1600;
  const h = 35 + rand() * 80;
  const lean = (rand() - 0.5) * 40;
  const color = ['#4f7a08', '#6c9a0c', '#8fb81e', '#3c6205'][Math.floor(rand() * 4)];
  return `<path d="M${x - 4} 120Q${x} ${120 - h * 0.6} ${x + lean} ${120 - h}Q${x + 3} ${120 - h * 0.5} ${x + 5} 120Z" fill="${color}"/>`;
}).join('');
for (const el of document.querySelectorAll('.grass')) {
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 1600 120" preserveAspectRatio="xMidYMax slice">${blades}</svg>`;
}

// Pop blocks in the first time they scroll into view. Without JavaScript nothing is hidden.
const sections = [...document.querySelectorAll('main > section')];
const animated = [...document.querySelectorAll(
  'h1 span, .nameplate, #home .btn95, .hero-art, main h2:not(:has(span)):not(.bar), #du-an h1, .thanks h2 span, .card, .stack .win, ' +
  '.trio > *, .steps li, .about-side > *, .dancer, .cds, .split > div > .win, div.tab, .thanks-model, .goals .win, .lesson, ' +
  '#bai .chapter-tag, #bai h1, #bai .pager, #bai .jump, #bai .block:not(#san-pham), #bai .todo, .timeline > li, .chips li, .recap li, .story > :not(.deco):not(ol):not(ul), .path > li, .hard > li',
)];
for (const section of sections) {
  animated
    .filter((el) => section.contains(el))
    .forEach((el, i) => el.style.setProperty('--d', `${i * 0.12}s`));
}
// Long lists on lesson pages restart the stagger in each group, so late items are not kept waiting.
for (const el of animated.filter((item) => item.closest('#bai'))) {
  const place = [...el.parentElement.children].indexOf(el);
  el.style.setProperty('--d', `${(place % 8) * 0.09}s`);
}
// The wrapper carries the entrance so the element keeps its own looping animation.
const targets = animated.map((el) => {
  if (!el.matches('.nameplate, .btn95')) return el;
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'display:flex;justify-content:center;width:100%';
  wrapper.style.setProperty('--d', el.style.getPropertyValue('--d'));
  el.replaceWith(wrapper);
  wrapper.append(el);
  return wrapper;
});
for (const el of targets) el.classList.add('reveal');
function reveal() {
  for (const el of targets) {
    if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 0.92) {
      el.classList.add('in');
    }
  }
}
addEventListener('scroll', reveal, { passive: true });
addEventListener('resize', reveal);
reveal();

// Close the lesson menu after choosing an item, clicking elsewhere or pressing Escape.
const menu = document.querySelector('.taskbar details');
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) || e.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });

// Lightbox: screenshots open large on the same page. Without JavaScript the link opens the image.
const shotLinks = 'main a[href$=".webp"]';
if (document.querySelector(shotLinks)) {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Xem ảnh phóng to');
  box.innerHTML = '<div class="tools"><span aria-live="polite"></span>' +
    '<button class="btn95" type="button" data-do="prev">Trước</button>' +
    '<button class="btn95" type="button" data-do="next">Sau</button>' +
    '<button class="btn95" type="button" data-do="zoom">Phóng to</button>' +
    '<button class="btn95" type="button" data-do="close">Đóng</button></div>' +
    '<div class="stage"><img alt=""></div>';
  document.body.append(box);
  const [stage, picture, count] = ['.stage', 'img', 'span'].map((q) => box.querySelector(q));
  const button = (name) => box.querySelector(`[data-do="${name}"]`);
  let group = [];
  let at = 0;
  const zoom = (on) => {
    stage.classList.toggle('zoomed', on);
    button('zoom').textContent = on ? 'Thu nhỏ' : 'Phóng to';
    stage.scrollTo(0, 0);
  };
  const open = (i) => {
    at = (i + group.length) % group.length;
    picture.src = group[at].href;
    picture.alt = group[at].querySelector('img').alt;
    count.textContent = `${at + 1} / ${group.length}`;
    button('prev').hidden = button('next').hidden = group.length < 2;
    zoom(false);
  };
  document.addEventListener('click', (e) => {
    const link = e.target.closest(shotLinks);
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    group = [...link.closest('.shots, .gallery, .strip').querySelectorAll('a')];
    open(group.indexOf(link));
    box.showModal();
  });
  box.addEventListener('click', (e) => {
    const action = e.target.closest('button')?.dataset.do;
    if (action === 'prev') open(at - 1);
    else if (action === 'next') open(at + 1);
    else if (action === 'zoom' || e.target === picture) zoom(!stage.classList.contains('zoomed'));
    else if (action === 'close' || e.target === stage) box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') open(at - 1);
    if (e.key === 'ArrowRight') open(at + 1);
  });
}

// Fetch the remaining lazy screenshots once the page is up, so they are ready before the reader gets there.
addEventListener('load', () => {
  for (const img of document.querySelectorAll('#san-pham img[loading="lazy"]')) img.loading = 'eager';
});

// Image strips: arrow buttons and mouse dragging. Touch screens keep their native swipe.
for (const strip of document.querySelectorAll('.strip')) {
  const frame = document.createElement('div');
  frame.className = 'carousel';
  strip.replaceWith(frame);
  frame.append(strip);
  const arrow = (dir, label, sign) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `arrow ${dir}`;
    button.setAttribute('aria-label', label);
    button.textContent = sign;
    button.addEventListener('click', () => {
      const one = strip.firstElementChild.getBoundingClientRect().width + 10;
      strip.scrollBy({ left: dir === 'prev' ? -one : one, behavior: 'smooth' });
    });
    frame.append(button);
    return button;
  };
  const prev = arrow('prev', 'Ảnh trước', '‹');
  const next = arrow('next', 'Ảnh sau', '›');
  const update = () => {
    prev.hidden = strip.scrollLeft < 2;
    next.hidden = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 2;
  };
  strip.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(strip);
  update();

  let start = null;
  let dragged = false;
  strip.addEventListener('dragstart', (e) => e.preventDefault());
  strip.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.pointerType === 'mouse' && e.button === 0) start = { x: e.clientX, left: strip.scrollLeft };
  });
  strip.addEventListener('pointermove', (e) => {
    if (!start) return;
    if (!(e.buttons & 1)) { stop(); return; }
    const moved = e.clientX - start.x;
    if (!dragged && Math.abs(moved) < 6) return;
    if (!dragged) {
      dragged = true;
      strip.classList.add('dragging');
      strip.setPointerCapture(e.pointerId);
    }
    strip.scrollLeft = start.left - moved;
  });
  const stop = () => { start = null; strip.classList.remove('dragging'); };
  strip.addEventListener('pointerup', stop);
  strip.addEventListener('pointercancel', stop);
  // A drag must not open the lightbox when the button is released.
  strip.addEventListener('click', (e) => {
    if (!dragged) return;
    e.preventDefault();
    e.stopPropagation();
    dragged = false;
  }, true);
}
