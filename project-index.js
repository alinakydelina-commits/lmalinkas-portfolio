(() => {
  const grid = document.querySelector('#project-grid');
  const controls = [...document.querySelectorAll('[data-project-filter]')];
  const cards = [...grid.querySelectorAll('[data-category]')];
  const pairs = [...grid.querySelectorAll('.project-placeholder-pair')];
  const status = document.querySelector('#filter-status');
  let selected = 'all';
  function applyFilter(category) {
    selected = category;
    let count = 0;
    for (const card of cards) {
      card.hidden = category !== 'all' && !card.dataset.category.split(' ').includes(category);
      if (!card.hidden) count++;
    }
    for (const pair of pairs) {
      const visible = [...pair.querySelectorAll('[data-category]')].filter(card => !card.hidden).length;
      pair.hidden = visible === 0;
      pair.classList.toggle('is-filter-single', visible === 1);
    }
    for (const control of controls) {
      control.setAttribute('aria-pressed', String(control.dataset.projectFilter === category));
    }
    status.textContent = category === 'all' ? '' : `Показано проектов: ${count}`;
  }
  for (const control of controls) {
    control.addEventListener('click', () => {
      const category = control.dataset.projectFilter;
      applyFilter(category === selected ? 'all' : category);
    });
  }
  applyFilter('all');
})();
