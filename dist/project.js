const legacyQuery = new URLSearchParams(location.search);
const entry = projectIndex.get(legacyQuery.get('project'));

if (legacyQuery.get('project') === 'delivery') {
  location.replace('/collaboration/');
} else if (entry) {
  const { project, section } = entry;
  const requestedSection = legacyQuery.get('from');
  const source = ['approach', 'impact', section].includes(requestedSection) ? requestedSection : section;
  const photoNumber = Number(legacyQuery.get('photo'));
  const canOpenPhoto = project.caseUrl === '/projects/' + project.id + '/' &&
    Number.isInteger(photoNumber) && photoNumber > 0 && photoNumber <= project.images.length;
  location.replace(projectUrl(project, source, canOpenPhoto ? photoNumber : undefined));
} else {
  const message = element('section', 'detail-empty');
  message.append(element('h1', '', '找不到该项目'), element('p', '', '请返回作品目录浏览项目。'));
  document.querySelector('#project-content').append(message);
}
