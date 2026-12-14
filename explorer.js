// Show one step at a time. Without JavaScript every step stays visible, one under another.
const steps = [...document.querySelectorAll('.step')];
const items = [...document.querySelectorAll('.tree a')];
const controls = document.querySelector('.controls');
const [prev, next] = controls.querySelectorAll('button');
let index = 0;

function show(i) {
  index = Math.max(0, Math.min(steps.length - 1, i));
  steps.forEach((step, n) => { step.hidden = n !== index; });
  items.forEach((item, n) => item.toggleAttribute('aria-current', n === index));
  controls.querySelector('span').textContent = `${index + 1} / ${steps.length}`;
  controls.style.setProperty('--done', (index + 1) / steps.length);
  prev.disabled = index === 0;
  next.disabled = index === steps.length - 1;
}

items.forEach((item, n) => item.addEventListener('click', (e) => { e.preventDefault(); show(n); }));
prev.addEventListener('click', () => show(index - 1));
next.addEventListener('click', () => show(index + 1));
document.querySelector('.explorer').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
});
controls.hidden = false;
show(Number(location.hash.match(/^#buoc-(\d+)$/)?.[1] ?? 1) - 1);
