import {examFilms} from './exam-motion-data.js';

function node(tag, value, className) {
  const el = document.createElement(tag);
  if (value) el.textContent = value;
  if (className) el.className = className;
  return el;
}

function link(label, target) {
  const el = node('a', label);
  el.href = target;
  return el;
}

export function motionHref(course, film) {
  const query = new URLSearchParams({course});
  if (film) query.set('film', film);
  return 'exam-motion.html?' + query;
}

export function renderExamFilm(target, film, headingLevel = 'h2') {
  const media = 'exam-motion-media/' + film.id;
  const figure = node('figure', '', 'motion-film');
  const player = node('video');
  player.controls = true;
  player.playsInline = true;
  player.preload = 'metadata';
  player.width = 540;
  player.height = 960;
  player.poster = media + '.webp';
  player.setAttribute('aria-label', film.title);

  const caption = node('figcaption');
  caption.append(node(headingLevel, film.title), node('p', film.source));
  const actions = node('div', '', 'motion-actions');
  const download = link('دانلود MP4', media + '.mp4');
  download.download = film.id + '.mp4';
  actions.append(download, link('رفتن به درس‌نامه', film.lesson));
  caption.append(actions);

  const details = node('details');
  details.append(node('summary', 'متن گویندگی'), node('p', film.transcript));
  const error = node('p', 'پخش انجام نشد. از دکمهٔ دانلود MP4 استفاده کن.');
  error.hidden = true;
  error.setAttribute('role', 'status');
  player.addEventListener('error', () => { error.hidden = false; });
  player.src = media + '.mp4';
  caption.append(details, error);
  figure.append(player, caption);
  target.replaceChildren(figure);
}

const stage = document.getElementById('motion-stage');
if (stage) {
  const picker = document.getElementById('motion-course');
  const topics = document.getElementById('motion-topics');
  const courses = new Map(examFilms.map(film => [film.course, film.name]));
  picker.replaceChildren(...[...courses].map(([id, name]) => new Option(name, id)));

  function openSelection() {
    const params = new URLSearchParams(location.search);
    const matches = examFilms.filter(film => film.course === params.get('course'));
    const options = matches.length ? matches : [examFilms[0]];
    const selected = options.find(film => film.id === params.get('film')) ?? options[0];
    picker.value = selected.course;
    topics.replaceChildren(...options.map(film => {
      const item = link(film.title, motionHref(film.course, film.id));
      if (film === selected) item.setAttribute('aria-current', 'page');
      return item;
    }));
    renderExamFilm(stage, selected);
  }

  picker.addEventListener('change', () => {
    history.pushState(null, '', motionHref(picker.value));
    openSelection();
  });
  window.addEventListener('popstate', openSelection);
  openSelection();
}
