// 首页右侧：各国“你好”圆圈，随机一个放大展示
(() => {
  const grid = document.getElementById('helloGrid');
  if (!grid) return;
  const circles = Array.from(grid.children);
  if (!circles.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let last = -1;
  function pick() {
    let i;
    do { i = Math.floor(Math.random() * circles.length); } while (i === last && circles.length > 1);
    last = i;
    circles.forEach((c) => c.classList.remove('pop'));
    circles[i].classList.add('pop');
  }
  pick();
  setInterval(pick, 1800);
})();
