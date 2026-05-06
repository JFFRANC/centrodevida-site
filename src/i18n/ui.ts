import type { Locale } from './routes'

export type UIKey =
  // Nav labels
  | 'nav.home'
  | 'nav.about'
  | 'nav.pastors'
  | 'nav.services'
  | 'nav.sermons'
  | 'nav.ministries'
  | 'nav.events'
  | 'nav.gallery'
  | 'nav.giving'
  | 'nav.contact'
  // Global chrome
  | 'header.cta.visit'
  | 'header.cta.donate'
  | 'header.menu.open'
  | 'header.menu.close'
  | 'header.lang.switchTo'
  | 'header.skipToMain'
  | 'footer.copyright'
  | 'footer.address'
  | 'footer.phone'
  | 'footer.officeHours'
  | 'floatingDonate.label'
  | 'backToTop.label'
  // Donation card chrome
  | 'donations.handle.copy'
  | 'donations.handle.copied'
  | 'donations.handle.zelle'
  | 'donations.webFlow.donate'
  | 'donations.category.tithe'
  | 'donations.category.general'
  | 'donations.category.missions'
  | 'donations.category.special'
  // Contact form
  | 'contact.field.name'
  | 'contact.field.email'
  | 'contact.field.phone'
  | 'contact.field.message'
  | 'contact.field.submit'
  | 'contact.success'
  | 'contact.error.generic'
  | 'contact.error.email'
  | 'contact.error.message'
  // Lazy embed
  | 'embed.load.video'
  | 'embed.load.map'
  | 'embed.load.audio'
  // Empty states
  | 'empty.sermons'
  | 'empty.events'
  | 'empty.gallery'

export const ui: Record<Locale, Record<UIKey, string>> = {
  es: {
    'nav.home': 'Inicio',
    'nav.about': 'Nosotros',
    'nav.pastors': 'Pastores',
    'nav.services': 'Servicios',
    'nav.sermons': 'Sermones',
    'nav.ministries': 'Ministerios',
    'nav.events': 'Eventos',
    'nav.gallery': 'Galería',
    'nav.giving': 'Donaciones',
    'nav.contact': 'Contacto',
    'header.cta.visit': 'Visítanos este domingo',
    'header.cta.donate': 'Donar',
    'header.menu.open': 'Abrir menú',
    'header.menu.close': 'Cerrar menú',
    'header.lang.switchTo': 'English',
    'header.skipToMain': 'Saltar al contenido principal',
    'footer.copyright': 'Todos los derechos reservados.',
    'footer.address': 'Dirección',
    'footer.phone': 'Teléfono',
    'footer.officeHours': 'Horario de oficina',
    'floatingDonate.label': 'Donar a la iglesia',
    'backToTop.label': 'Volver arriba',
    'donations.handle.copy': 'Copiar',
    'donations.handle.copied': 'Copiado',
    'donations.handle.zelle':
      'Abre tu app de banco, busca "Enviar dinero" con Zelle y envía a este destinatario.',
    'donations.webFlow.donate': 'Donar ahora',
    'donations.category.tithe': 'Diezmo',
    'donations.category.general': 'Ofrenda general',
    'donations.category.missions': 'Misiones',
    'donations.category.special': 'Proyectos especiales',
    'contact.field.name': 'Nombre',
    'contact.field.email': 'Correo electrónico',
    'contact.field.phone': 'Teléfono (opcional)',
    'contact.field.message': 'Mensaje',
    'contact.field.submit': 'Enviar mensaje',
    'contact.success':
      'Gracias, recibimos tu mensaje y te responderemos pronto.',
    'contact.error.generic':
      'No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos directamente.',
    'contact.error.email': 'Ingresa un correo válido.',
    'contact.error.message': 'El mensaje debe tener al menos 10 caracteres.',
    'embed.load.video': 'Reproducir video',
    'embed.load.map': 'Ver en mapa',
    'embed.load.audio': 'Reproducir audio',
    'empty.sermons': 'Próximamente publicaremos los primeros sermones aquí.',
    'empty.events': 'Próximamente publicaremos los próximos eventos aquí.',
    'empty.gallery': 'Próximamente publicaremos fotos aquí.',
  },
  en: {
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.pastors': 'Pastors',
    'nav.services': 'Services',
    'nav.sermons': 'Sermons',
    'nav.ministries': 'Ministries',
    'nav.events': 'Events',
    'nav.gallery': 'Gallery',
    'nav.giving': 'Giving',
    'nav.contact': 'Contact',
    'header.cta.visit': 'Visit us this Sunday',
    'header.cta.donate': 'Give',
    'header.menu.open': 'Open menu',
    'header.menu.close': 'Close menu',
    'header.lang.switchTo': 'Español',
    'header.skipToMain': 'Skip to main content',
    'footer.copyright': 'All rights reserved.',
    'footer.address': 'Address',
    'footer.phone': 'Phone',
    'footer.officeHours': 'Office hours',
    'floatingDonate.label': 'Give to the church',
    'backToTop.label': 'Back to top',
    'donations.handle.copy': 'Copy',
    'donations.handle.copied': 'Copied',
    'donations.handle.zelle':
      'Open your banking app, look for "Send money" with Zelle, and send to this recipient.',
    'donations.webFlow.donate': 'Give now',
    'donations.category.tithe': 'Tithe',
    'donations.category.general': 'General offering',
    'donations.category.missions': 'Missions',
    'donations.category.special': 'Special projects',
    'contact.field.name': 'Name',
    'contact.field.email': 'Email',
    'contact.field.phone': 'Phone (optional)',
    'contact.field.message': 'Message',
    'contact.field.submit': 'Send message',
    'contact.success': 'Thanks, we received your message and will reply soon.',
    'contact.error.generic':
      "We couldn't send your message. Try again or email us directly.",
    'contact.error.email': 'Enter a valid email address.',
    'contact.error.message': 'Your message must be at least 10 characters.',
    'embed.load.video': 'Play video',
    'embed.load.map': 'View map',
    'embed.load.audio': 'Play audio',
    'empty.sermons': 'We will publish our first sermons here soon.',
    'empty.events': 'Upcoming events will appear here.',
    'empty.gallery': 'Photos will appear here soon.',
  },
}
