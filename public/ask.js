// Answers questions without a server: it matches words and replies with text that is already on the page.
// Only what the page does not say, mostly the skills from the CV, is written here, in the language of the page.
const TEXT = {
  en: {
    help: [
      'Ask in your own words, or type a command:',
      'about, projects, career, skills, education, contact, clear',
      'You can also name a project, a company or a technology.',
    ],
    areas: ['Frontend', 'Backend', 'Architecture', 'Data', 'Operations', 'Testing'],
    ai: 'I use Claude Code and GitHub Copilot as assistants in my daily work.',
    place: 'I live in Lisbon, Portugal.',
    more: 'Name one to read more.',
    known: (skill) => `Yes, ${skill} is on my CV.`,
    places: (names) => ` On this page: ${names}.`,
    unknown: 'I have no answer for that here. Type help to see what you can ask, or send me an email.',
  },
  pt: {
    help: [
      'Pergunta por palavras tuas ou escreve um comando:',
      'sobre, projetos, percurso, competências, formação, contacto, limpar',
      'Também podes escrever o nome de um projeto, de uma empresa ou de uma tecnologia.',
    ],
    areas: ['Frontend', 'Backend', 'Arquitetura', 'Dados', 'Operações', 'Testes'],
    ai: 'Uso o Claude Code e o GitHub Copilot como assistentes no trabalho do dia a dia.',
    place: 'Vivo em Lisboa, Portugal.',
    more: 'Escreve o nome de um para saberes mais.',
    known: (skill) => `Sim, ${skill} está no meu CV.`,
    places: (names) => ` Nesta página: ${names}.`,
    unknown: 'Não tenho resposta para isso aqui. Escreve ajuda para veres o que podes perguntar, ou envia-me um email.',
  },
}[document.documentElement.lang.slice(0, 2)];

// In the order of TEXT.areas.
const SKILLS = [
  ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Vue.js', 'Nuxt', 'Quasar', 'Tailwind CSS', 'Vuetify', 'Bootstrap'],
  ['Ruby on Rails', 'Node.js', 'Express.js', 'Feathers', 'PHP', 'Laravel', 'Python', 'Django', 'Flask', 'GraphQL'],
  ['Kafka', 'Domain-Driven Design', 'Distributed Systems'],
  ['PostgreSQL', 'MySQL', 'Redis', 'MongoDB'],
  ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Nginx', 'Linux'],
  ['RSpec', 'Jest', 'Vitest', 'Playwright'],
];

const ALIASES = {
  rails: 'ruby on rails',
  ruby: 'ruby on rails',
  ts: 'typescript',
  node: 'node js',
  nodejs: 'node js',
  nextjs: 'next js',
  vue: 'vue js',
  vuejs: 'vue js',
  tailwind: 'tailwind css',
  postgres: 'postgresql',
  mongo: 'mongodb',
  k8s: 'kubernetes',
  ddd: 'domain driven design',
  edp: 'edp comercial',
};

const words = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const mentions = (text, name) => ` ${words(text).join(' ')} `.includes(` ${words(name).join(' ')} `);
const clean = (element) => element.textContent.replace(/\s+/g, ' ').trim();

const entry = (element) => ({
  name: clean(element.querySelector('h3, a')).split(',')[0],
  text: clean(element),
  lines: [...element.querySelectorAll('h3, p:not(.actions)')].map(clean),
  links: [...element.querySelectorAll('a')],
});
const also = document.querySelector('.also');
const projects = [...document.querySelectorAll('#projects article'), also].map(entry);
projects.at(-1).lines = [clean(also).replace(/^[^:]+: /, '')];
const jobs = [...document.querySelectorAll('.ledger li')].map(entry);
const school = jobs.at(-1);
const [contact, spoken] = document.querySelectorAll('#contact p');
const [email, linkedin] = contact.querySelectorAll('a');
const [github, , cv] = document.querySelectorAll('.hero .links a');

const detail = ({ lines, links }) => [...lines, ...links];
const skills = () => SKILLS.map((names, area) => `${TEXT.areas[area]}: ${names.join(', ')}`);

// The first match wins, so the more specific topics come first. Both pages understand both languages.
const TOPICS = [
  [/\b(help|ajuda|commands?|comandos?)\b/, () => TEXT.help],
  [/\b(speak|spoken|english|portuguese|fala|falas|idiomas?|ingles|portugues)\b/, () => [clean(spoken)]],
  [/\b(ai|ia|llm|copilot|claude)\b/, () => [TEXT.ai]],
  [/\b(education|study|studied|degree|university|school|msc|estudaste|estudou|curso|universidade|formacao)\b/, () => detail(school)],
  [/\b(skills?|stack|tech|technolog\w+|tools|programming|tecnologias?|competencias?|linguagens)\b/, skills],
  [/\b(projects?|portfolio|built|build|projetos?)\b/, () => [...projects.map(({ name, lines }) => (lines[1] ? `${name}: ${lines[1]}` : lines[0])), TEXT.more]],
  [/\b(contact|email|mail|linkedin|github|cv|resume|hire|hiring|available|salary|contacto|contactar|curriculo|contratar|disponivel|salario)\b/, () => [clean(contact), email, linkedin, github, cv]],
  [/\b(where|onde)\b.*\b(live|based|located|from|vive|vives|mora|moras|es)\b|\b(location|lisbon|lisboa)\b/, () => [TEXT.place]],
  [/\b(career|experience|jobs|history|years|companies|carreira|experiencia|percurso|anos)\b/, () => jobs.map(({ lines: [when, name, role] }) => `${when}: ${name}. ${role}.`)],
  [/\b(job|work|working|company|role|trabalho|trabalha|trabalhas|empresa)\b/, () => detail(jobs[0])],
  [/\b(about|who|yourself|sobre|quem|what do you do|o que fazes|hi|hello|hey|ola)\b/, () => [clean(document.querySelector('.hero p'))]],
];

const answer = (question) => {
  const asked = words(question).map((word) => (Object.hasOwn(ALIASES, word) ? ALIASES[word] : word)).join(' ');

  const named = [...projects, ...jobs].filter(({ name }) => mentions(asked, name));
  if (named.length) return named.flatMap(detail);

  const known = SKILLS.flat().filter((skill) => mentions(asked, skill));
  if (known.length) {
    return known.map((skill) => {
      const places = [...projects, ...jobs].filter(({ text }) => mentions(text, skill)).map(({ name }) => name);
      return TEXT.known(skill) + (places.length ? TEXT.places(places.join(', ')) : '');
    });
  }

  const topic = TOPICS.find(([pattern]) => pattern.test(asked));
  return topic ? topic[1]() : [TEXT.unknown, email];
};

const section = document.querySelector('#ask');
const log = section.querySelector('.log');
const form = section.querySelector('form');
const input = form.querySelector('input');
const history = [];
let position = 0;

const line = (content, className = '') => {
  const p = document.createElement('p');
  p.className = className;
  p.append(content instanceof Node ? content.cloneNode(true) : content);
  return p;
};

// Letters appear one by one, but the whole answer is in the page from the start: screen readers get it once and
// the lines do not move. Without highlight support, or with reduced motion, the answer appears at once.
const LETTERS_PER_SECOND = 200;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const untyped = globalThis.Highlight && CSS.highlights ? new Highlight() : null;
if (untyped) CSS.highlights.set('untyped', untyped);
let frame = 0;

const finishTyping = () => {
  cancelAnimationFrame(frame);
  untyped?.clear();
  log.querySelectorAll('.waiting').forEach((p) => p.classList.remove('waiting'));
};

const type = (lines) => {
  if (!untyped || reducedMotion.matches) return;
  const start = performance.now();
  lines.forEach((p) => p.classList.add('waiting'));

  const draw = (now) => {
    let letters = Math.floor((Math.max(now - start, 0) / 1000) * LETTERS_PER_SECOND);
    untyped.clear();
    for (const p of lines) {
      p.classList.remove('waiting');
      const { length } = p.textContent;
      if (letters < length) {
        const text = p.firstChild.firstChild ?? p.firstChild; // The text can be inside a link.
        const rest = new Range();
        rest.setStart(text, letters);
        rest.setEnd(text, length);
        untyped.add(rest);
        frame = requestAnimationFrame(draw);
        return;
      }
      letters -= length;
    }
  };
  frame = requestAnimationFrame(draw);
};

const ask = (question) => {
  finishTyping();
  history.push(question);
  position = history.length;
  if (['clear', 'limpar'].includes(words(question).join(' '))) return log.replaceChildren();

  const asked = line(question, 'asked');
  const lines = answer(question).map((content) => line(content));
  log.append(asked, ...lines);
  log.scrollTop = asked.offsetTop; // Long answers are read from their start.
  type(lines);
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (question) ask(question);
  input.value = '';
});

input.addEventListener('keydown', (event) => {
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step || !history.length) return;
  event.preventDefault();
  position = Math.min(Math.max(position + step, 0), history.length);
  input.value = history[position] ?? '';
});

section.querySelector('.try').addEventListener('click', ({ target }) => {
  if (target.matches('button')) ask(target.textContent);
});

section.hidden = false;
