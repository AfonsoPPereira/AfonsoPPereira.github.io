// Answers questions without a server: it matches words and replies with text that is already on the page.
// Only what the page does not say, mostly the skills from the CV, is written here.
const SKILLS = {
  Frontend: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Vue.js', 'Nuxt', 'Quasar', 'Tailwind CSS', 'Vuetify', 'Bootstrap'],
  Backend: ['Ruby on Rails', 'Node.js', 'Express.js', 'Feathers', 'PHP', 'Laravel', 'Python', 'Django', 'Flask', 'GraphQL'],
  Architecture: ['Kafka', 'Domain-Driven Design', 'Distributed Systems'],
  Data: ['PostgreSQL', 'MySQL', 'Redis', 'MongoDB'],
  Operations: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Nginx', 'Linux'],
  Testing: ['RSpec', 'Jest', 'Vitest', 'Playwright'],
}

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
}

const words = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
const mentions = (text, name) => ` ${words(text).join(' ')} `.includes(` ${words(name).join(' ')} `)
const clean = (element) => element.textContent.replace(/\s+/g, ' ').trim()

const entry = (element) => ({
  name: clean(element.querySelector('h3, a')).split(',')[0],
  text: clean(element),
  lines: [...element.querySelectorAll('h3, p:not(.actions)')].map(clean),
  links: [...element.querySelectorAll('a')],
})
const also = document.querySelector('.also')
const projects = [...document.querySelectorAll('#projects article'), also].map(entry)
projects.at(-1).lines = [clean(also).replace(/^Also: /, '')]
const jobs = [...document.querySelectorAll('.ledger li')].map(entry)
const school = jobs.at(-1)
const contactLinks = [...document.querySelectorAll('.hero .links a')]

const detail = ({ lines, links }) => [...lines, ...links]
const help = () => [
  'Ask in your own words, or type a command:',
  'about, projects, career, skills, education, contact, clear',
  'You can also name a project, a company or a technology.',
]
const skills = () => Object.entries(SKILLS).map(([area, names]) => `${area}: ${names.join(', ')}`)

// The first match wins, so the more specific topics come first. Some words are in Portuguese.
const TOPICS = [
  [/\b(help|ajuda|commands?)\b/, help],
  [/\b(speak|spoken|english|portuguese|fala|falas|idiomas?|ingles)\b/, () => ['Portuguese is my native language, and I work in English.']],
  [/\b(ai|ia|llm|copilot|claude)\b/, () => ['I use Claude Code and GitHub Copilot as assistants in my daily work.']],
  [/\b(education|study|studied|degree|university|school|msc|estudaste|estudou|curso|universidade|formacao)\b/, () => detail(school)],
  [/\b(skills?|stack|tech|technolog\w+|tools|programming|tecnologias?|linguagens)\b/, skills],
  [/\b(projects?|portfolio|built|build|projetos?)\b/, () => [...projects.map(({ name, lines }) => (lines[1] ? `${name}: ${lines[1]}` : lines[0])), 'Name one to read more.']],
  [/\b(contact|email|mail|linkedin|github|cv|resume|hire|hiring|available|salary|contacto|contactar|curriculo|contratar)\b/, () => ['LinkedIn is the best way to reach me.', ...contactLinks]],
  [/\b(where|onde)\b.*\b(live|based|located|from|vive|vives|mora|moras)\b|\b(location|lisbon|lisboa)\b/, () => ['I live in Lisbon, Portugal.']],
  [/\b(career|experience|jobs|history|years|companies|carreira|experiencia|percurso|anos)\b/, () => jobs.map(({ lines: [when, name, role] }) => `${when}: ${name}. ${role}.`)],
  [/\b(job|work|working|company|role|trabalho|trabalha|trabalhas|empresa)\b/, () => detail(jobs[0])],
  [/\b(about|who|yourself|quem|what do you do|o que fazes|hi|hello|hey|ola)\b/, () => [clean(document.querySelector('.hero p'))]],
]

const answer = (question) => {
  const asked = words(question).map((word) => (Object.hasOwn(ALIASES, word) ? ALIASES[word] : word)).join(' ')

  const named = [...projects, ...jobs].filter(({ name }) => mentions(asked, name))
  if (named.length) return named.flatMap(detail)

  const known = Object.values(SKILLS).flat().filter((skill) => mentions(asked, skill))
  if (known.length) {
    return known.map((skill) => {
      const places = [...projects, ...jobs].filter(({ text }) => mentions(text, skill)).map(({ name }) => name)
      return `Yes, ${skill} is on my CV.${places.length ? ` On this page: ${places.join(', ')}.` : ''}`
    })
  }

  const topic = TOPICS.find(([pattern]) => pattern.test(asked))
  return topic ? topic[1]() : ['I have no answer for that here. Type help to see what you can ask, or ask me on LinkedIn.', contactLinks[1]]
}

const section = document.querySelector('#ask')
const log = section.querySelector('.log')
const form = section.querySelector('form')
const input = form.querySelector('input')
const history = []
let position = 0

const line = (content, className = '') => {
  const p = document.createElement('p')
  p.className = className
  p.append(content instanceof Node ? content.cloneNode(true) : content)
  return p
}

const ask = (question) => {
  history.push(question)
  position = history.length
  if (words(question).join(' ') === 'clear') return log.replaceChildren()

  const asked = line(question, 'asked')
  log.append(asked, ...answer(question).map((content) => line(content)))
  log.scrollTop = asked.offsetTop // Long answers are read from their start.
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const question = input.value.trim()
  if (question) ask(question)
  input.value = ''
})

input.addEventListener('keydown', (event) => {
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (!step || !history.length) return
  event.preventDefault()
  position = Math.min(Math.max(position + step, 0), history.length)
  input.value = history[position] ?? ''
})

section.querySelector('.try').addEventListener('click', ({ target }) => {
  if (target.matches('button')) ask(target.textContent)
})

section.hidden = false
