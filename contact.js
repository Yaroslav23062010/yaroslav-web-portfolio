export function setupContact(projects, jump) {
const choices = [...document.querySelectorAll('[data-brief]')];
let topic = choices[0].dataset.brief;
let selectedProject = null;
try {
  const saved = JSON.parse(sessionStorage.getItem('portfolio-brief') || '{}');
  if (choices.some(button => button.dataset.brief === saved.topic)) topic = saved.topic;
  selectedProject = projects.find(project => project.id === saved.project) || null;
} catch {}

function selectTopic(value) {
  topic = value;
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brief === topic)));
  const message = `Хочу обсудить проект «${topic}».${selectedProject ? ` Ориентир из портфолио — «${selectedProject.name}». Хочу обсудить похожую работу.` : ''}`;
  document.querySelector('#tg').href = 'https://t.me/Yarch1k_1?text=' + encodeURIComponent(message);
  document.querySelector('#mail').href = 'mailto:shemyaroslav@gmail.com?subject=' + encodeURIComponent(topic + (selectedProject ? ` — ${selectedProject.name}` : '')) + '&body=' + encodeURIComponent(message);
  document.querySelector('#project-reference').hidden = !selectedProject;
  document.querySelector('#reference-name').textContent = selectedProject?.name || '';
  document.querySelector('#draft').textContent = message;
  try { sessionStorage.setItem('portfolio-brief', JSON.stringify({ topic, project: selectedProject?.id })); } catch {}
}
choices.forEach(button => button.addEventListener('click', () => selectTopic(button.dataset.brief)));
document.querySelector('#clear-reference').addEventListener('click', () => {
  selectedProject = null;
  selectTopic(topic);
  choices.find(button => button.dataset.brief === topic)?.focus();
});
document.addEventListener('click', event => {
  const link = event.target.closest('[data-inquire]');
  if (!link) return;
  event.preventDefault();
  selectedProject = projects.find(project => project.id === link.dataset.inquire);
  selectTopic(selectedProject.topic);
  jump();
});
selectTopic(topic);
}