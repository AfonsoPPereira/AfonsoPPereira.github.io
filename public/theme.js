// Runs before the page is drawn, so that a saved theme does not flash.
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');

const read = () => {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null; // Storage can be blocked. The button still works for this visit.
  }
};
const save = (theme) => {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Not saved: the theme still changes for this visit.
  }
};
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);

const saved = read();
if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;

document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.theme');
  const update = () => button.setAttribute('aria-pressed', isDark());

  const change = () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    save(root.dataset.theme);
    update();
  };

  // The new theme opens as a circle from the button.
  button.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();

    const { left, top, width, height } = button.getBoundingClientRect();
    const [x, y] = [left + width / 2, top + height / 2];
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('changing-theme');
    const transition = document.startViewTransition(change);
    transition.ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 500, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' },
    )).catch(() => {}); // Skipped, for example in a hidden tab: the theme changes anyway.
    transition.finished.finally(() => root.classList.remove('changing-theme'));
  });
  system.addEventListener('change', update);
  update();
  button.hidden = false;
});
