const homeQuery = new URLSearchParams(location.search);

function action(label, className, handler) {
  const button = element('button', className, label);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

function resultBadge(metric) {
  const badge = element('span', 'result-badge');
  badge.append(element('strong', '', metric.value), element('span', '', metric.label));
  return badge;
}

function projectLink(project, label, className, source = projectIndex.get(project.id).section) {
  const link = element('a', className, label);
  link.href = projectUrl(project, source);
  link.target = '_blank';
  link.rel = 'noopener';
  link.setAttribute('aria-description', '在新标签页打开');
  return link;
}

function card(project, inDeck = false, source) {
  const button = projectLink(project, '', inDeck ? 'project deck-card' : 'project', source);
  button.dataset.project = project.id;
  const cover = project.images[project.coverIndex ?? 0];
  const artwork = element('span', cover.w / cover.h < 1.13 ? 'artwork framed' : 'artwork');
  artwork.append(picture(cover, { alt: '' }));
  const text = element('span', 'project-copy');
  text.append(element('span', 'project-title', project.title), element('span', 'project-meta', inDeck ? project.tag.split(' · ')[0] : project.tag));
  if (project.metrics) text.append(resultBadge(project.metrics[0]));
  button.append(artwork, text);
  return button;
}

function railControls(id, previous, next) {
  const bar = element('div', 'rail-bar');
  const count = element('span', 'rail-count');
  const controls = element('div', 'rail-buttons');
  const buttons = [previous, next].map(label => {
    const button = element('button', '', label);
    button.type = 'button';
    button.setAttribute('aria-controls', id);
    return button;
  });
  controls.append(...buttons);
  bar.append(count, controls);
  return { bar, count, buttons };
}

function connectRail(rail, buttons, count, unit, { single = false, active } = {}) {
  const cards = [...rail.children];
  let current = -1;
  function update() {
    const start = rail.scrollLeft;
    const width = rail.clientWidth;
    if (!width) return;
    const end = rail.scrollWidth - width;
    const stride = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : width;
    const first = Math.min(cards.length - 1, Math.floor((start + 5) / (stride || 1)));
    const last = Math.min(cards.length, Math.floor((start + width - 1) / (stride || 1)) + 1);
    const index = Math.min(cards.length - 1, Math.round(start / (stride || 1)));
    const range = first + 1 === last ? last : (first + 1) + '–' + last;
    count.textContent = (active ? index + 1 : range) + ' / ' + cards.length + ' ' + unit;
    buttons[0].disabled = start <= 3;
    buttons[1].disabled = start >= end - 3;
    if (index !== current && active) active(index);
    current = index;
  }
  function move(direction) {
    if (cards.length < 2) return;
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const step = single ? 1 : Math.max(1, Math.floor(rail.clientWidth / stride));
    rail.scrollTo({ left: Math.max(0, current + step * direction) * stride });
  }
  const previous = () => move(-1);
  const next = () => move(1);
  function onKey(event) {
    if (event.target === rail && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  }
  buttons[0].addEventListener('click', previous);
  buttons[1].addEventListener('click', next);
  rail.addEventListener('keydown', onKey);
  rail.addEventListener('scroll', update, { passive: true });
  const observer = new ResizeObserver(update);
  observer.observe(rail);
  update();
  return () => {
    observer.disconnect();
    rail.removeEventListener('scroll', update);
    rail.removeEventListener('keydown', onKey);
    buttons[0].removeEventListener('click', previous);
    buttons[1].removeEventListener('click', next);
  };
}

function showDeck(chapter, section) {
  const area = element('div', 'deck-layout');
  const focus = element('div', 'deck-focus');
  const panel = element('div', 'deck-panel');
  const rail = element('div', 'deck-rail');
  rail.id = chapter.id + '-rail';
  rail.tabIndex = 0;
  rail.setAttribute('aria-label', chapter.title + '作品卡，横向滚动');
  const cards = chapter.items.map(project => card(project, true));
  rail.append(...cards);
  const nav = railControls(rail.id, '上一张', '下一张');
  panel.append(nav.bar, rail);
  area.append(focus, panel);
  section.append(area);
  connectRail(rail, nav.buttons, nav.count, '个项目', {
    single: true,
    active(index) {
      const project = chapter.items[index];
      cards.forEach((item, i) => {
        if (i === index) item.setAttribute('aria-current', 'true');
        else item.removeAttribute('aria-current');
      });
      focus.replaceChildren(element('p', 'eyebrow', project.tag), element('h3', '', project.title), element('p', 'deck-summary', project.desc));
      if (project.metrics) focus.append(resultBadge(project.metrics[0]));
      if (project.plan) focus.append(planList(project.plan));
      focus.append(projectLink(project, '查看完整项目', 'secondary'));
    }
  });
}

function leadCard(project) {
  const button = card(project);
  button.classList.add('showcase-lead');
  button.querySelector('.project-copy').append(element('span', 'project-summary', project.desc));
  return button;
}

const report = document.querySelector('#report');
for (const [id] of portfolioSections) {
  const chapter = portfolio.report.find(item => item.id === id);
  if (!chapter) {
    report.append(document.getElementById(id));
    continue;
  }
  const section = element('section', chapter.deck ? 'chapter deck-section wrap' : 'chapter wrap');
  section.id = chapter.id;
  const heading = element('header', 'section-lead');
  const title = element('div');
  const label = element('h2', '', chapter.title);
  label.id = chapter.id + '-title';
  section.setAttribute('aria-labelledby', label.id);
  title.append(element('p', 'eyebrow', chapter.en), label);
  heading.append(title, element('p', '', chapter.intro));
  section.append(heading);
  report.append(section);
  if (chapter.deck) {
    showDeck(chapter, section);
  } else {
    const [lead, ...others] = chapter.items;
    const grid = element('div', 'project-grid case-showcase');
    grid.append(leadCard(lead), ...others.map(project => card(project)));
    section.append(grid);
  }
}

const projectLookup = new Map(portfolio.report.flatMap(chapter => chapter.items).map(project => [project.id,project]));

function showImpact() {
  const region = ['guizhou','guangzhou-games','sichuan','nadam'].map(id => projectLookup.get(id));
  const compare = element('div', 'impact-compare');
  const chart = element('div', 'impact-chart');
  chart.append(element('h3', '', '区域活动业绩同比'));
  for (const project of region) {
    const metric = project.metrics[0];
    const row = projectLink(project, '', 'impact-row', 'impact');
    const track = element('span', 'impact-track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span');
    bar.style.width = (parseFloat(metric.value) / 50 * 100) + '%';
    track.append(bar);
    row.append(element('span', '', project.title), track, element('strong', '', metric.value));
    chart.append(row);
  }
  const lead = region[0];
  const feature = projectLink(lead, '', 'impact-lead', 'impact');
  const featureCopy = element('span', 'impact-lead-copy');
  featureCopy.append(resultBadge(lead.metrics[0]), element('strong', '', lead.title), element('span', '', lead.desc));
  feature.append(picture(lead.images[0], { alt:'' }), featureCopy);
  compare.append(chart, feature);

  const signals = element('div', 'impact-signals');
  for (const id of ['kids','seed']) {
    const project = projectLookup.get(id);
    const button = projectLink(project, '', 'impact-signal', 'impact');
    button.append(resultBadge(project.metrics[0]), element('strong', '', project.title));
    signals.append(button);
  }

  const social = element('div', 'impact-social');
  social.append(element('h3', '', '小红书互动'));
  const entries = element('div', 'social-entries');
  for (const id of ['ruby','honor','monmon']) {
    const project = projectLookup.get(id);
    const button = projectLink(project, '', 'social-entry', 'impact');
    const numbers = project.metrics.map(metric => metric.value + ' ' + metric.label.replace('小红书','')).join(' · ');
    button.append(element('strong','',project.title),element('span','',numbers));
    entries.append(button);
  }
  social.append(entries);
  document.querySelector('.impact-content').append(compare, signals, social);
}
showImpact();

const categories = [['featured','精选项目'], ...portfolioSections.map(([id, title]) => [id, title])];
const filters = document.querySelector('.category-filters');
const status = document.querySelector('#filter-status');
function selectCategory(id) {
  for (const [category] of categories) document.getElementById(category).hidden = id !== 'all' && category !== id;
  document.querySelector('#impact').hidden = id !== 'all';
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.filter === id));
  status.textContent = id === 'all' ? '显示全部作品' : '显示' + categories.find(([key]) => key === id)[1];
}
for (const [id, label] of [['all','全部'],...categories]) {
  const button = action(label, 'filter', () => selectCategory(id));
  button.dataset.filter = id;
  button.setAttribute('aria-pressed', String(id === 'all'));
  filters.append(button);
}
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', () => {
    if (document.querySelector(link.hash)?.hidden) selectCategory('all');
  });
}
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden) {
    selectCategory('all');
    target.scrollIntoView();
  }
});
function showProjectFan(projects, container, section, label, actionLabel) {
  const visibleDistance = section === 'featured' ? 3 : 2;
  const stage = element('div', 'fan-stage');
  stage.id = container.id + '-stage';
  stage.tabIndex = 0;
  stage.setAttribute('aria-label', label + '，左右滑动切换');
  const selected = element('div', 'fan-selected');
  const nav = railControls(stage.id, '上一张', '下一张');
  nav.count.setAttribute('aria-live', 'polite');
  let current = 0;
  let startX;
  let skipClick = 0;
  let wheelDelta = 0;
  let wheelAt = 0;
  const cards = projects.map((project, index) => {
    const button = card(project, true, section);
    button.addEventListener('click', event => {
      if (performance.now() < skipClick) {
        event.preventDefault();
      } else if (index !== current && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
        event.preventDefault();
        choose(index);
      }
    });
    button.classList.add('fan-card');
    return button;
  });

  function choose(index) {
    current = (index + projects.length) % projects.length;
    const project = projects[current];
    cards.forEach((button, i) => {
      const half = Math.floor(projects.length / 2);
      const distance = (i - current + projects.length + half) % projects.length - half;
      const slot = Math.min(3, Math.max(-3, distance));
      button.dataset.slot = slot;
      button.style.zIndex = 8 - Math.abs(slot);
      button.tabIndex = distance === 0 ? 0 : -1;
      button.toggleAttribute('inert', Math.abs(distance) > visibleDistance);
      button.setAttribute('aria-label', (distance === 0 ? '打开' : '切换到') + projects[i].title);
    });
    nav.count.textContent = (current + 1) + ' / ' + projects.length + ' 个项目';
    selected.replaceChildren(
      element('p', 'eyebrow', project.tag),
      element('h3', '', project.title),
      element('p', 'fan-description', project.desc),
      projectLink(project, actionLabel(project), 'secondary', section)
    );
  }

  nav.buttons.forEach((button, index) => button.addEventListener('click', () => choose(current + (index === 0 ? -1 : 1))));
  stage.addEventListener('keydown', event => {
    const step = { ArrowLeft:-1, ArrowRight:1 }[event.key];
    if (!step) return;
    event.preventDefault();
    stage.focus({ preventScroll:true });
    choose(current + step);
  });
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') startX = event.clientX;
  });
  stage.addEventListener('pointercancel', () => { startX = undefined; });
  stage.addEventListener('pointerup', event => {
    if (startX === undefined) return;
    const distance = event.clientX - startX;
    startX = undefined;
    if (Math.abs(distance) < 34) return;
    skipClick = performance.now() + 350;
    choose(current + (distance > 0 ? -1 : 1));
  });
  stage.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - wheelAt < 260) return;
    wheelDelta += event.deltaX;
    if (Math.abs(wheelDelta) < 25) return;
    choose(current + (wheelDelta > 0 ? 1 : -1));
    wheelDelta = 0;
    wheelAt = now;
  }, { passive:false });

  stage.append(...cards);
  container.append(nav.bar, stage, selected);
  const initial = projects.findIndex(project => project.id === homeQuery.get('focus'));
  choose(Math.max(0, initial));
}

function showArchive(container) {
  const projects = new Map(portfolio.archive.map(project => [project.id, project]));
  for (const [title, description, ids] of portfolio.archiveGroups) {
    const section = element('section', 'archive-collection');
    const header = element('div', 'archive-heading');
    header.append(element('h3', '', title), element('p', '', description));
    const entries = element('div', 'archive-entries');
    for (const id of ids) {
      const project = projects.get(id);
      const button = projectLink(project, '', 'archive-entry');
      button.dataset.project = project.id;
      const text = element('span', 'archive-entry-copy');
      text.append(element('strong', '', project.title), element('span', '', project.tag.split(' · ').at(-1)));
      button.append(picture(project.images[0], { alt:'' }), text);
      entries.append(button);
    }
    section.append(header, entries);
    container.append(section);
  }
}

const [offlineLead, ...offlineProjects] = portfolio.offline;
document.querySelector('#offline-grid').append(leadCard(offlineLead), ...offlineProjects.map(project => card(project)));
showArchive(document.querySelector('#archive-grid'));
const featuredProjects = ['summer','ruby','gary','nuomi','inflatables','hefei'].map(id => projectIndex.get(id).project);
showProjectFan(featuredProjects, document.querySelector('#featured-fan'), 'featured', '精选项目卡组', () => '查看项目');
showProjectFan(portfolio.openings, document.querySelector('#opening-fan'), 'openings', '开业主视觉卡组',
  project => project.images.length === 1 ? '查看封面' : '查看图集 · ' + project.images.length + ' 张');
const initialCategory = homeQuery.get('category');
if (!homeQuery.has('focus') && categories.some(([id]) => id === initialCategory)) selectCategory(initialCategory);
const initialTarget = document.getElementById(location.hash.slice(1));
if (initialTarget && !initialTarget.hidden) requestAnimationFrame(() => {
  const focusId = homeQuery.get('focus');
  const project = [...initialTarget.querySelectorAll('[data-project]')].find(link => link.dataset.project === focusId);
  const rail = project?.closest('.deck-rail');
  if (rail) rail.scrollTo({left:project.offsetLeft - rail.firstElementChild.offsetLeft,behavior:'instant'});
  const target = project && !rail && !project.closest('.fan-stage') ? project : initialTarget;
  target.scrollIntoView({behavior:'instant',block:'start'});
});
