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

  button.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    save(root.dataset.theme);
    update();
  });
  system.addEventListener('change', update);
  update();
  button.hidden = false;
});
