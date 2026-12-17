const joke = document.querySelector('.age');
joke.hidden = false;
joke.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => { joke.hidden = true; });
});

const marks = document.querySelectorAll('.marks button');
marks.forEach((button, index) => {
  button.addEventListener('click', () => {
    const figure = button.closest('figure');
    const eventTime = button.querySelector('time').textContent;
    const lead = Math.max(0, Number(eventTime.slice(-2)) - 10);
    figure.dataset.frame = index;
    figure.querySelector('figcaption b').textContent = '00:' + String(lead).padStart(2, '0');
    marks.forEach(mark => mark.setAttribute('aria-pressed', String(button === mark)));
  });
});

const rail = document.querySelector('.rail');
const group = rail.querySelector('.clip-set');
const controls = document.querySelector('.rail-controls');
const toggle = controls.querySelector('.rail-toggle');
const screenDialog = document.querySelector('.screen');
const player = screenDialog.querySelector('video');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const speed = 34; // CSS pixels per second, independent of refresh rate and card width.
let paused = motion.matches;
let pointerDown = false;
let hover = false;
let frame = 0;
let width = 0;
let last = 0;
let remainder = 0;

// The two extra strips let a swipe cross either end of the list.
for (const side of ['before', 'after']) {
  const copy = group.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  for (const link of copy.children) link.tabIndex = -1;
  group[side](copy);
}
function measure() {
  const progress = width ? (rail.scrollLeft / width) % 1 : 0;
  width = group.getBoundingClientRect().width;
  rail.scrollLeft = width * (1 + progress);
}
measure();
new ResizeObserver(measure).observe(group);

function move(distance) {
  const next = rail.scrollLeft + distance;
  rail.scrollLeft = next < width ? next + width : next >= width * 2 ? next - width : next;
}
function tick(now) {
  if (last) {
    const distance = remainder + speed * Math.min(now - last, 100) / 1000;
    const whole = Math.floor(distance);
    if (whole) move(whole);
    remainder = distance - whole;
  }
  last = now;
  frame = requestAnimationFrame(tick);
}
let visible = false;
function sync() {
  cancelAnimationFrame(frame);
  last = 0;
  if (visible && !paused && !pointerDown && !hover && !screenDialog.open &&
      !document.hidden && !rail.matches(':focus-within')) frame = requestAnimationFrame(tick);
  toggle.setAttribute('aria-label', paused ? 'Resume scrolling' : 'Pause scrolling');
  toggle.querySelector('path').setAttribute('d', paused ? 'M6 4l13 8-13 8Z' : 'M8 5v14m8-14v14');
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(rail);
controls.hidden = false;
toggle.addEventListener('click', () => { paused = !paused; sync(); });
motion.addEventListener('change', () => { paused = motion.matches; sync(); });
document.addEventListener('visibilitychange', sync);
rail.addEventListener('pointerenter', event => { hover = event.pointerType === 'mouse'; sync(); });
rail.addEventListener('pointerleave', () => { hover = false; sync(); });
rail.addEventListener('pointerdown', () => { pointerDown = true; sync(); });
for (const event of ['pointerup', 'pointercancel']) {
  window.addEventListener(event, () => { if (pointerDown) { pointerDown = false; sync(); } });
}
rail.addEventListener('focusin', sync);
rail.addEventListener('focusout', () => queueMicrotask(sync));
controls.querySelector('.rail-back').addEventListener('click', () => move(-width / group.children.length));
controls.querySelector('.rail-next').addEventListener('click', () => move(width / group.children.length));

rail.addEventListener('click', event => {
  const link = event.target.closest('.clip');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  screenDialog.querySelector('h3').textContent = link.querySelector('strong').textContent;
  screenDialog.querySelector('p').textContent = link.querySelector('.game').textContent + ' · Animated preview';
  player.poster = link.querySelector('img').src;
  player.src = link.href;
  screenDialog.showModal();
  sync();
  player.play().catch(() => { /* Native playback controls remain available. */ });
});
screenDialog.querySelector('button').addEventListener('click', () => screenDialog.close());
screenDialog.addEventListener('click', event => {
  if (event.target === screenDialog) screenDialog.close();
});
screenDialog.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (rail.contains(document.activeElement) && !document.activeElement.matches(':focus-visible')) {
    document.activeElement.blur();
  }
  sync();
});

