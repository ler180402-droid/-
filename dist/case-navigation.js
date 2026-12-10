const caseQuery = new URLSearchParams(window.location.search);
const returnSection = caseQuery.get('from');
const projectFocus = caseQuery.get('focus');
const homeSections = new Set([
  'approach', 'impact', 'featured', 'national', 'regional', 'ip', 'editorial',
  'retail', 'offline', 'openings', 'archive', 'collaboration'
]);

if (homeSections.has(returnSection)) {
  const destination = new URL('./', document.currentScript.src);
  destination.hash = returnSection;
  if (projectFocus && !['approach', 'impact', 'collaboration'].includes(returnSection)) {
    destination.searchParams.set('focus', projectFocus);
  }
  const returnLink = document.querySelector('[data-case-return]');
  if (returnLink) returnLink.href = destination.pathname + destination.search + destination.hash;
}

const photoNumber = Number(caseQuery.get('photo'));
if (Number.isInteger(photoNumber) && photoNumber > 0) {
  document.getElementById('photo-' + photoNumber)?.querySelector('.artwork-open')?.click();
}
