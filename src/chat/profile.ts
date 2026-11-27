// Facts the chatbot is allowed to use. Everything is read from src/i18n.ts, so
// the assistant stays in sync with the site: edit the texts there, not here.
// Shared by the browser (local answers) and by the server function api/chat.ts.
import { content, projectInfo } from '../i18n'
import type { Lang } from '../i18n'

// Same contact details as the Contact section of App.tsx.
export const contactInfo = {
  email: 'ahmedghfiri1@gmail.com',
  whatsapp: '+216 50 822 198',
  whatsappUrl: 'https://wa.me/21650822198',
  github: 'https://github.com/Ahmedmecatronique',
  linkedin: 'https://www.linkedin.com/in/ahmed-ghfiri-63baa0298/',
  site: 'https://ahmedghfiri.vercel.app',
}

const headings: Record<Lang, Record<string, string>> = {
  fr: {
    headline: 'TITRE', about: 'À PROPOS', goal: 'RECHERCHE ACTUELLE', availability: 'DISPONIBILITÉ',
    location: 'LOCALISATION', contact: 'CONTACT', expertise: 'DOMAINES D’EXPERTISE', projects: 'PROJETS',
    architecture: 'ARCHITECTURE DU DRONE AQUAWING (5 COUCHES)', experience: 'EXPÉRIENCE PROFESSIONNELLE (STAGES)',
    education: 'FORMATION', engagement: 'ENGAGEMENT ASSOCIATIF', certifications: 'CERTIFICATIONS',
    stack: 'STACK TECHNIQUE', technologies: 'Technologies', link: 'Lien',
  },
  en: {
    headline: 'HEADLINE', about: 'ABOUT', goal: 'CURRENTLY LOOKING FOR', availability: 'AVAILABILITY',
    location: 'LOCATION', contact: 'CONTACT', expertise: 'AREAS OF EXPERTISE', projects: 'PROJECTS',
    architecture: 'AQUAWING DRONE ARCHITECTURE (5 LAYERS)', experience: 'WORK EXPERIENCE (INTERNSHIPS)',
    education: 'EDUCATION', engagement: 'COMMUNITY INVOLVEMENT', certifications: 'CERTIFICATIONS',
    stack: 'TECH STACK', technologies: 'Technologies', link: 'Link',
  },
}

const bullets = (lines: string[]) => lines.map(line => `- ${line}`).join('\n')

/** The whole portfolio as plain text: the only knowledge given to the AI model. */
export function buildProfileText(lang: Lang): string {
  const c = content[lang]
  const h = headings[lang]

  const projects = projectInfo.map((info, i) => {
    const p = c.projects.items[i]
    const link = info.link ? ` ${h.link}: ${info.link}` : ''
    return `${info.title[lang]} — ${p.subtitle} (${p.meta}). ${p.description} ${h.technologies}: ${p.tags.join(', ')}.${link}`
  })

  const sections: [string, string][] = [
    [h.headline, `Ahmed Ghfiri — ${c.hero.titleA} ${c.hero.titleB}`],
    [h.about, `${c.about.p1} ${c.about.p2}`],
    [h.goal, c.contact.lead],
    [h.availability, c.contact.availability],
    [h.location, `${c.contact.location}. ${c.contact.languages}`],
    [h.contact, bullets([
      `E-mail: ${contactInfo.email}`,
      `WhatsApp: ${contactInfo.whatsapp}`,
      `LinkedIn: ${contactInfo.linkedin}`,
      `GitHub: ${contactInfo.github}`,
    ])],
    [h.expertise, bullets(c.expertise.items.map(([title, desc]) => `${title}: ${desc}`))],
    [h.projects, bullets(projects)],
    [h.architecture, bullets(c.system.nodes.map(n => `${n.title}: ${n.detail} (${n.metrics.join(', ')})`))],
    [h.experience, bullets(c.experience.items.map(e => `${e.role} — ${e.meta.join(', ')}. ${e.desc}`))],
    [h.education, bullets(c.education.formationItems.map(([period, school, detail]) => `${period} — ${school}: ${detail}`))],
    [h.engagement, bullets(c.education.engagementItems.map(([name, period, role]) => `${name}${period ? ` (${period})` : ''}: ${role}`))],
    [h.certifications, bullets(c.certifications.items.map(([date, name, issuer, extra]) => `${name} — ${issuer}, ${date}${extra ? ` (${extra})` : ''}`))],
    [h.stack, bullets(c.stack.groups.map(g => `${g.name}: ${g.tools.join(', ')}`))],
  ]
  return sections.map(([title, body]) => `## ${title}\n${body}`).join('\n\n')
}
