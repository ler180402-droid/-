const portfolioSections = [
  ...portfolio.report.map(({id,title,items}) => [id,title,items]),
  ['archive','过往设计',portfolio.archive]
];
const afterIp = portfolioSections.findIndex(([id]) => id === 'ip') + 1;
portfolioSections.splice(afterIp, 0,
  ['openings','开业视觉',portfolio.openings],
  ['offline','线下体验',portfolio.offline]
);
const projectIndex = new Map(portfolioSections.flatMap(([section,title,projects]) =>
  projects.map(project => [project.id,{project,section,title}])
));

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function picture(asset, { full = false, eager = false, alt = asset.label } = {}) {
  const img = element('img');
  img.src = full ? asset.src : asset.thumb;
  img.alt = alt;
  img.width = asset.w;
  img.height = asset.h;
  img.loading = eager ? 'eager' : 'lazy';
  img.decoding = 'async';
  return img;
}

function planList(plan) {
  const list = element('dl', 'plan-list');
  for (const [label,value] of plan) {
    const line = element('div');
    line.append(element('dt', '', label),element('dd', '', value));
    list.append(line);
  }
  return list;
}

function projectUrl(project, source, photo) {
  const [pathname, fragment] = project.caseUrl.split('#');
  const query = new URLSearchParams({ from: source, focus: project.id });
  if (photo !== undefined) query.set('photo', photo);
  return pathname + '?' + query + (fragment ? '#' + fragment : '');
}
