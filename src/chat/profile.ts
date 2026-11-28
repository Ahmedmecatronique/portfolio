// Contact details quoted by the chatbot, and the text given to the AI model.
// The facts themselves live in src/chat/knowledge/knowledge.fr.md (and its
// English translation knowledge.en.md): edit those files, not this one.
import type { Lang } from '../i18n'
import { knowledgeText } from './knowledge.js'

// Same contact details as the Contact section of App.tsx.
export const contactInfo = {
  email: 'ahmedghfiri1@gmail.com',
  whatsapp: '+216 50 822 198',
  whatsappUrl: 'https://wa.me/21650822198',
  github: 'https://github.com/Ahmedmecatronique',
  linkedin: 'https://www.linkedin.com/in/ahmed-ghfiri-63baa0298/',
  site: 'https://ahmedghfiri.vercel.app',
}

/** Everything the AI model is allowed to know about Ahmed. */
export function buildProfileText(lang: Lang): string {
  return [
    knowledgeText(lang),
    `## Contact\n- E-mail: ${contactInfo.email}\n- WhatsApp: ${contactInfo.whatsapp}\n- LinkedIn: ${contactInfo.linkedin}\n- GitHub: ${contactInfo.github}`,
  ].join('\n\n')
}
