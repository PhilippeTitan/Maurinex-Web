// ─── MAURINEX i18n ────────────────────────────────────────────────────────────
// Languages: EN · FR · ES · HT (Haitian Creole)
// Usage: import { t, useLang } from './i18n';

import { useState, createContext, useContext, useCallback } from 'react';

// ─── LANGUAGE CONTEXT ─────────────────────────────────────────────────────────

export const LangContext = createContext({ lang: 'en', setLang: () => {} });
export const useLang = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    // Persist choice across page navigations within the session
    return sessionStorage.getItem('mx-lang') || 'en';
  });

  const switchLang = useCallback((code) => {
    sessionStorage.setItem('mx-lang', code);
    setLang(code);
  }, []);

  return (
    <LangContext.Provider value={{ lang, setLang: switchLang }}>
      {children}
    </LangContext.Provider>
  );
}

// ─── TRANSLATION HOOK ─────────────────────────────────────────────────────────

export function useT() {
  const { lang } = useLang();
  return useCallback(
    (key) => {
      const val = STRINGS[key];
      if (!val) return key; // fallback: show the key
      return val[lang] ?? val['en'] ?? key;
    },
    [lang]
  );
}

// ─── ALL STRINGS ──────────────────────────────────────────────────────────────

export const STRINGS = {

  // ── NAV ───────────────────────────────────────────────────────────────────
  'nav.about':    { en: 'About',    fr: 'À propos', es: 'Acerca',    ht: 'Sou' },
  'nav.work':     { en: 'Work',     fr: 'Travaux',  es: 'Proyectos', ht: 'Travay' },
  'nav.services': { en: 'Services', fr: 'Services', es: 'Servicios', ht: 'Sèvis' },
  'nav.contact':  { en: 'Contact',  fr: 'Contact',  es: 'Contacto',  ht: 'Kontakte' },
  'nav.cta':      { en: 'Get Started', fr: 'Commencer', es: 'Empezar', ht: 'Kòmanse' },

  // ── UI ────────────────────────────────────────────────────────────────────
  'ui.back':       { en: 'Back',        fr: 'Retour',        es: 'Atrás',   ht: 'Retounen' },
  'ui.buy':        { en: 'Buy',         fr: 'Acheter',       es: 'Comprar', ht: 'Achte' },
  'ui.startingAt': { en: 'Starting at', fr: 'À partir de',   es: 'Desde',   ht: 'Apati de' },
  'ui.tier':       { en: 'Tier',        fr: 'Niveau',        es: 'Nivel',   ht: 'Nivo' },

  // ── HERO ──────────────────────────────────────────────────────────────────
  'hero.tagline.word1': { en: 'SERVICES', fr: 'SERVICES', es: 'SERVICIOS', ht: 'SÈVIS' },
  'hero.tagline.word2': { en: 'THAT',     fr: 'QUI',      es: 'QUE',       ht: 'KI' },
  'hero.tagline.word3': { en: 'REFLECT',  fr: 'REFLÈTENT',es: 'REFLEJAN',  ht: 'REFLETE' },
  'hero.scroll':        { en: 'Scroll',   fr: 'Défiler',  es: 'Deslizar',  ht: 'Desann' },
  'hero.btn.services':  { en: 'SERVICES', fr: 'SERVICES', es: 'SERVICIOS', ht: 'SÈVIS' },

  // ── ABOUT ─────────────────────────────────────────────────────────────────
  'about.kicker':       { en: 'About',    fr: 'À propos', es: 'Acerca',    ht: 'Sou' },
  'about.role':         { en: 'Founder & Lead Developer', fr: 'Fondateur & Développeur Principal', es: 'Fundador & Desarrollador Principal', ht: 'Fondatè & Devlopè Prensipal' },
  'about.location':     { en: 'Port-au-Prince, Haiti', fr: 'Port-au-Prince, Haïti', es: 'Puerto Príncipe, Haití', ht: 'Pòtoprens, Ayiti' },
  'about.est':          { en: 'Est. 2023', fr: 'Fondé 2023', es: 'Fundado 2023', ht: 'Kòmanse 2023' },
  'about.bio.lead':     {
    en: 'Founder & Lead Developer, video editor, and graphic designer. I built the Maurinex ecosystem.',
    fr: 'Fondateur & Développeur Principal, monteur vidéo et graphiste. J\'ai construit l\'écosystème Maurinex.',
    es: 'Fundador y Desarrollador Principal, editor de vídeo y diseñador gráfico. Yo construí el ecosistema Maurinex.',
    ht: 'Fondatè & Devlopè Prensipal, editè videyo, ak deziyen grafik. Mwen te bati ekosistèm Maurinex la.',
  },
  'about.bio.body':     {
    en: '3 years of experience shipping web platforms, video systems, broadcast tools, and brand identities. Everything handled directly by me — my services reflect you.',
    fr: '3 ans d\'expérience dans la livraison de plateformes web, systèmes vidéo, outils de diffusion et identités de marque. Tout est géré directement par moi — mes services vous reflètent.',
    es: '3 años de experiencia lanzando plataformas web, sistemas de video, herramientas de transmisión e identidades de marca. Todo gestionado directamente por mí — mis servicios te reflejan.',
    ht: '3 zan eksperyans nan livrasyon platfòm entènèt, sistèm videyo, zouti difizyon, ak idantite mak. Tout bagay jere dirèkteman pa mwen — sèvis mwen yo reflete ou.',
  },
  'about.stat.projects':   { en: 'Projects Shipped',  fr: 'Projets Livrés',   es: 'Proyectos Entregados', ht: 'Pwojè Livré' },
  'about.stat.years':      { en: 'Years Experience',  fr: 'Années d\'Expérience', es: 'Años de Experiencia', ht: 'Ane Eksperyans' },
  'about.stat.access':     { en: 'Direct Access',     fr: 'Accès Direct',     es: 'Acceso Directo',       ht: 'Aksè Dirèk' },

  // ── HOW WE WORK ───────────────────────────────────────────────────────────
  'how.kicker':     { en: 'Process',     fr: 'Processus',  es: 'Proceso',   ht: 'Pwosesis' },
  'how.title':      { en: 'How we work', fr: 'Notre méthode', es: 'Cómo trabajamos', ht: 'Kouman nou travay' },

  'how.step1.title': { en: 'You reach out',    fr: 'Vous nous contactez',  es: 'Tú te comunicas',   ht: 'Ou kontakte nou' },
  'how.step1.body':  {
    en: 'Send a message via WhatsApp or email. Describe what you need. We respond within 24 hours.',
    fr: 'Envoyez un message via WhatsApp ou email. Décrivez vos besoins. Nous répondons sous 24 heures.',
    es: 'Envía un mensaje por WhatsApp o correo. Describe lo que necesitas. Respondemos en 24 horas.',
    ht: 'Voye yon mesaj via WhatsApp oswa imèl. Dekri sa ou bezwen. Nou reponn nan 24 èdtan.',
  },
  'how.step1.accent': { en: 'WhatsApp · Email', fr: 'WhatsApp · Email', es: 'WhatsApp · Email', ht: 'WhatsApp · Imèl' },

  'how.step2.title': { en: 'We scope it',    fr: 'On cadre le projet',  es: 'Definimos el alcance',  ht: 'Nou defini pwojè a' },
  'how.step2.body':  {
    en: "We align on deliverables, timeline, and the right service tier — Starter or Premium. You'll know exactly what you're getting before anything moves.",
    fr: "Nous alignons les livrables, le calendrier et le bon niveau de service — Starter ou Premium. Vous saurez exactement ce que vous obtenez avant tout démarrage.",
    es: "Acordamos entregables, plazos y el nivel de servicio adecuado — Starter o Premium. Sabrás exactamente qué recibirás antes de comenzar.",
    ht: "Nou akòde sou livrab yo, orè a, ak nivo sèvis ki kòrèk la — Starter oswa Premium. Ou pral konnen egzakteman sa ou ap resevwa anvan nenpòt bagay kòmanse.",
  },
  'how.step2.accent': { en: 'Starter Pack · Premium Pack', fr: 'Pack Starter · Pack Premium', es: 'Pack Starter · Pack Premium', ht: 'Pack Starter · Pack Premium' },

  'how.step3.title': { en: 'You pay to start',  fr: 'Vous payez pour démarrer',  es: 'Pagas para empezar',  ht: 'Ou peye pou kòmanse' },
  'how.step3.body':  {
    en: 'Payment via MonCash or NatCash. A deposit unlocks the production window. Remaining balance on delivery.',
    fr: 'Paiement via MonCash ou NatCash. Un acompte ouvre la fenêtre de production. Le solde restant est dû à la livraison.',
    es: 'Pago via MonCash o NatCash. Un depósito abre la ventana de producción. El saldo restante se paga en la entrega.',
    ht: 'Peman via MonCash oswa NatCash. Yon depozit debloke fenèt pwodiksyon an. Rès balans la peye sou livrezon.',
  },
  'how.step3.accent': { en: 'MonCash · NatCash', fr: 'MonCash · NatCash', es: 'MonCash · NatCash', ht: 'MonCash · NatCash' },

  'how.step4.title': { en: 'We build & deliver',  fr: 'On construit & livre',  es: 'Construimos y entregamos',  ht: 'Nou bati & livre' },
  'how.step4.body':  {
    en: 'Fast feedback loops. You review, request revisions within your tier, and we ship a clean handoff.',
    fr: 'Boucles de retour rapides. Vous révisez, demandez des modifications dans votre forfait, et nous livrons un transfert propre.',
    es: 'Ciclos de retroalimentación rápidos. Revisas, solicitas cambios dentro de tu nivel, y entregamos una transferencia limpia.',
    ht: 'Sik retouayisman rapid. Ou revize, mande chanjman nan nivo ou a, epi nou livre yon transfè pwòp.',
  },
  'how.step4.accent': { en: 'Revisions · Clean Handoff', fr: 'Révisions · Livraison Nette', es: 'Revisiones · Entrega Limpia', ht: 'Révizyon · Livrezon Pwòp' },

  // ── SERVICES ──────────────────────────────────────────────────────────────
  'svc.kicker':         { en: 'What we offer',    fr: 'Ce que nous offrons', es: 'Lo que ofrecemos', ht: 'Sa nou ofri' },
  'svc.title':          { en: 'Service Portals',  fr: 'Portails de services', es: 'Portales de servicios', ht: 'Pòtay Sèvis' },
  'svc.tap':            { en: 'TAP TO VIEW TIERS', fr: 'VOIR LES OFFRES', es: 'VER NIVELES', ht: 'WETE POU WÈOFRANN' },
  'svc.back':           { en: '← Back',           fr: '← Retour',        es: '← Volver',     ht: '← Tounen' },
  'svc.badge.premium':  { en: '✦ Best Value',      fr: '✦ Meilleur Choix', es: '✦ Mejor Valor', ht: '✦ Pi bon Valè' },
  'svc.tier.select':    { en: 'Select Tier',       fr: 'Choisir l\'offre', es: 'Elegir nivel', ht: 'Chwazi Nivo' },

  // Services data — titles and taglines
  'svc.web.title':    { en: 'Web & Identity',      fr: 'Web & Identité',       es: 'Web e Identidad',       ht: 'Web & Idantite' },
  'svc.web.tagline':  { en: 'Built to reflect your identity', fr: 'Construit ensemble. Ça se voit.', es: 'Construido juntos. Se nota.', ht: 'Bati ansanm. Sa parèt.' },
  'svc.video.title':  { en: 'Video Editing',        fr: 'Montage Vidéo',        es: 'Edición de Video',      ht: 'Montaj Videyo' },
  'svc.video.tagline':{ en: 'Cuts that hold attention.', fr: 'Des coupes qui captent l\'attention.', es: 'Cortes que retienen la atención.', ht: 'Koup ki kenbe atansyon.' },
  'svc.stream.title': { en: 'Streaming Setup',      fr: 'Configuration Stream', es: 'Configuración Stream',  ht: 'Konfigirasyon Stream' },
  'svc.stream.tagline':{ en: 'Go live without the guesswork.', fr: 'Diffusez sans les incertitudes.', es: 'Transmite sin conjeturas.', ht: 'Ale live san pwoblèm.' },
  'svc.tech.title':   { en: 'Tech Support',         fr: 'Support Technique',    es: 'Soporte Técnico',       ht: 'Sipò Teknik' },
  'svc.tech.tagline': { en: 'Systems that stay running.', fr: 'Des systèmes qui restent opérationnels.', es: 'Sistemas que siguen funcionando.', ht: 'Sistèm ki kontinye mache.' },
  'svc.media.title':   { en: 'MAURINEX MEDIA SETUP', fr: 'MAURINEX MEDIA SETUP',  es: 'MAURINEX MEDIA SETUP',  ht: 'MAURINEX MEDIA SETUP' },
  'svc.media.tagline': { en: 'Architecting Your Digital Presence.', fr: 'Architecture de votre présence numérique.', es: 'Arquitectando tu presencia digital.', ht: 'Achitekti prezans dijital ou.' },

  'svc.badge.fullPlatform': { en: '⬡ Full Platform', fr: '⬡ Plateforme Complète', es: '⬡ Plataforma Completa', ht: '⬡ Plas Platfòm' },
  'svc.tier.label.single': { en: 'TIER', fr: 'NIVEAU', es: 'NIVEL', ht: 'NIVO' },
  'svc.tier.label.multiple': { en: 'TIERS', fr: 'NIVEAUX', es: 'NIVELES', ht: 'NIVO' },
  'svc.tier.includes': { en: 'includes', fr: 'comprend', es: 'incluye', ht: 'gen ladan' },
  'svc.tier.listLabel.default': { en: "What's included", fr: 'Ce qui est inclus', es: 'Lo que se incluye', ht: 'Sa ki enkli' },
  'svc.tier.listLabel.alsoIncludes': { en: 'Also includes', fr: 'Comprend aussi', es: 'También incluye', ht: 'Gen ladan tou' },

  'svc.web.tier1.name': {
    en: 'Brand Foundation',
    fr: 'Fondation de marque',
    es: 'Fundación de marca',
    ht: 'Fondasyon mak',
  },
  'svc.web.tier1.desc': {
    en: 'Start Building Your Brand',
    fr: 'Commencez à construire votre marque',
    es: 'Empieza a construir tu marca',
    ht: 'Kòmanse bati mak ou',
  },
  'svc.web.tier1.features': {
    en: [
      'Brand naming options tailored to your vision',
      'Logo design + variants',
      'Color palette (HEX/RGB/CMYK)',
      'Typography selection and hierarchy',
      'Instagram, TikTok, Facebook — created and linked to your email & WhatsApp',
    ],
    fr: [
      'Options de nommage de marque adaptées à votre vision',
      'Conception de logo + variantes',
      'Palette de couleurs (HEX/RGB/CMJN)',
      'Sélection et hiérarchie typographique',
      'Instagram, TikTok, Facebook — créés et reliés à votre email & WhatsApp',
    ],
    es: [
      'Opciones de nombre de marca adaptadas a tu visión',
      'Diseño de logotipo + variantes',
      'Paleta de colores (HEX/RGB/CMYK)',
      'Selección tipográfica y jerarquía',
      'Instagram, TikTok, Facebook — creados y enlazados a tu email y WhatsApp',
    ],
    ht: [
      'Opsyon non mak adapte ak vizyon ou',
      'Kreye logo + varyant',
      'Palèt koulè (HEX/RGB/CMYK)',
      'Chwazi tipografi ak hierachi',
      'Instagram, TikTok, Facebook — kreye epi konekte ak imel ou & WhatsApp',
    ],
  },
  'svc.web.tier2.name': {
    en: 'Web + Identity',
    fr: 'Web + Identité',
    es: 'Web e Identidad',
    ht: 'Web + Idantite',
  },
  'svc.web.tier2.desc': {
    en: 'Take Your Brand to the Next Level.',
    fr: 'Portez votre marque au niveau supérieur.',
    es: 'Lleva tu marca al siguiente nivel.',
    ht: 'Pran mak ou nan pwochen nivo.',
  },
  'svc.web.tier2.inherit': {
    en: 'Everything in Brand Foundation',
    fr: 'Tout ce qui est dans la Fondation de marque',
    es: 'Todo lo que incluye Fundación de marca',
    ht: 'Tout sa ki nan Fondasyon mak la',
  },
  'svc.web.tier2.features': {
    en: [
      'Static landing page built around your identity',
      'Mobile-responsive design',
      'Clean UI/UX',
      'Contact integration',
      'Lightweight backend',
    ],
    fr: [
      'Page de destination statique construite autour de votre identité',
      'Design mobile responsive',
      'Interface claire et expérience utilisateur fluide',
      'Intégration de contact',
      'Backend léger',
    ],
    es: [
      'Página de destino estática construida alrededor de tu identidad',
      'Diseño adaptado a móviles',
      'Interfaz limpia y experiencia de usuario clara',
      'Integración de contacto',
      'Backend ligero',
    ],
    ht: [
      'Page aterisaj estatik bati sou idantite ou',
      'Desen reponn pou mobil',
      'UI pwòp ak eksperyans itilizatè klè',
      'Entègasyon kontak',
      'Backend lejè',
    ],
  },
  'svc.web.tier3.name': {
    en: 'Full Platform',
    fr: 'Plateforme complète',
    es: 'Plataforma completa',
    ht: 'Platfòm konplè',
  },
  'svc.web.tier3.desc': {
    en: 'Your brand, Handled. Everything, Represented.',
    fr: 'Votre marque, gérée. Tout, représenté.',
    es: 'Tu marca, gestionada. Todo, representado.',
    ht: 'Mak ou, jere. Tout bagay, reprezante.',
  },
  'svc.web.tier3.inherit': {
    en: 'Everything in Web + Identity',
    fr: 'Tout ce qui est dans Web + Identité',
    es: 'Todo lo que incluye Web e Identidad',
    ht: 'Tout sa ki nan Web + Idantite',
  },
  'svc.web.tier3.features': {
    en: [
      'Maurinex Site Management',
      'Auto DMs configured all platforms',
      'Banner templates — all formats',
      'User authentication + accounts',
      'Dynamic content + data storage',
      'Product store + payment processing',
      'Brand PDF — guidelines + tech handoff',
      'YouTube, Twitch, X — setup + linked',
    ],
    fr: [
      'Gestion de site Maurinex',
      'DM automatiques configurés sur toutes les plateformes',
      'Modèles de bannière — tous formats',
      'Authentification utilisateur + comptes',
      'Contenu dynamique + stockage de données',
      'Boutique produit + traitement des paiements',
      'PDF de marque — directives + transfert technique',
      'YouTube, Twitch, X — configurés et liés',
    ],
    es: [
      'Gestión de sitio Maurinex',
      'DM automáticos configurados en todas las plataformas',
      'Plantillas de banner — todos los formatos',
      'Autenticación de usuario + cuentas',
      'Contenido dinámico + almacenamiento de datos',
      'Tienda de productos + procesamiento de pagos',
      'PDF de marca — directrices + entrega técnica',
      'YouTube, Twitch, X — configurados y enlazados',
    ],
    ht: [
      'Jesyon sit Maurinex',
      'DM otomatik konfigire sou tout platfòm',
      'Modèl banyè — tout fòma',
      'Otentifikasyon itilizatè + kont',
      'Kontni dinamik + depo done',
      'Boutik pwodwi + peman sou entènèt',
      'PDF mak — gid + remet teknik',
      'YouTube, Twitch, X — mete kanpe e konekte',
    ],
  },

  'svc.video.tier1.name': {
    en: 'Starter Pack',
    fr: 'Pack de démarrage',
    es: 'Paquete inicial',
    ht: 'Pake Demaraj',
  },
  'svc.video.tier1.desc': {
    en: 'Clean edit for straightforward content.',
    fr: 'Montage propre pour un contenu simple.',
    es: 'Edición limpia para contenido directo.',
    ht: 'Editaj pwòp pou kontni senp.',
  },
  'svc.video.tier1.features': {
    en: [
      'Output: 30s – 5m edits | Source Footage: 10–15m limits',
      'Single-camera edit: Tight narrative pacing.',
      'Color grading: Balanced skin tones and contrast.',
      'Audio cleanup: Noise reduction and volume leveling.',
      'Basic titles: Minimal lower thirds and text.',
      'Single format: Standard widescreen (16:9) export.',
      'Extraction cap: Maximum 2 final edits per file.',
      'Flat-rate billing: Based on footage processed, not used.',
      'Revision window: 2 rounds of edits or swaps.',
    ],
    fr: [
      'Sortie : montages de 30s à 5m | Source : 10–15m maximum',
      'Montage caméra unique : rythme narratif serré.',
      'Etalonnage des couleurs : tons équilibrés et contraste.',
      'Nettoyage audio : réduction du bruit et nivellement du volume.',
      'Titres basiques : bas de page minimal et texte simple.',
      'Format unique : export 16:9 standard.',
      'Limite : maximum 2 montages finaux par fichier.',
      'Facturation forfaitaire : selon les images traitées, pas utilisées.',
      'Deux cycles de révision ou remplacements inclus.',
    ],
    es: [
      'Salida: ediciones de 30s a 5m | Metraje fuente: 10–15m máximo',
      'Edición de cámara única: ritmo narrativo ajustado.',
      'Color grading: tonos equilibrados y contraste.',
      'Limpieza de audio: reducción de ruido y nivelación de volumen.',
      'Títulos básicos: créditos mínimos y texto simple.',
      'Formato único: exportación estándar 16:9.',
      'Límite de extracción: máximo 2 ediciones finales por archivo.',
      'Tarifa fija: basada en metraje procesado, no en usado.',
      'Ventana de revisión: 2 rondas de ediciones o cambios.',
    ],
    ht: [
      'Sòti: edit 30s – 5m | Materyèl sous: limit 10–15m',
      'Edit kamera sèl: rit naratif sere.',
      'Koreksyon koulè: balans po ak kontrast.',
      'Netwayaj odyo: rediksyon bri ak nivo volim.',
      'Tit debaz: tit anba minim ak tèks senp.',
      'Yon sèl fòma: ekspòtasyon 16:9 estanda.',
      'Kapasite ekstraksyon: maks 2 edit final pa dosye.',
      'Pri fikse: baze sou materyèl trete, pa itilize.',
      'Fenèt revizyon: 2 wonn edit oswa chanjman.',
    ],
  },
  'svc.video.tier2.name': {
    en: 'Premium Pack',
    fr: 'Pack Premium',
    es: 'Paquete Premium',
    ht: 'Pake Premium',
  },
  'svc.video.tier2.desc': {
    en: 'Full production for brand-facing content.',
    fr: 'Production complète pour du contenu orienté marque.',
    es: 'Producción total para contenido de marca.',
    ht: 'Pwodiksyon konplè pou kontni mak.',
  },
  'svc.video.tier2.inherit': {
    en: 'Premium upgrades to all core editing features',
    fr: 'Le premium améliore toutes les fonctions d’édition de base',
    es: 'Premium mejora todas las funciones de edición principales',
    ht: 'Premium amelyore tout karakteristik editaj debaz yo',
  },
  'svc.video.tier2.features': {
    en: [
      'Output: 10m – 30m edits | Source Footage: Uncapped limits',
      'Maurinex Editor for Hire Management',
      'Production: Multi-cam synchronization with high-pacing retention cuts.',
      'Enhancements: Bespoke motion graphics, cinematic sound design, and SFX.',
      'Delivery: Multi-format exports (16:9, 9:16, 1:1) and branded PDF vault.',
      'Adjustments: 3 rounds of creative revisions and segment swaps included.',
    ],
    fr: [
      'Sortie : montages de 10m à 30m | Source : limites illimitées',
      'Gestion des éditeurs Maurinex pour location',
      'Production : synchronisation multi-caméras avec coupes à fort impact.',
      'Améliorations : motion design sur mesure, son cinématographique et SFX.',
      'Livraison : exports multi-format (16:9, 9:16, 1:1) et coffre PDF de marque.',
      'Ajustements : 3 rondes de révisions créatives et changements de segment inclus.',
    ],
    es: [
      'Salida: ediciones de 10m a 30m | Metraje fuente: límites ilimitados',
      'Editor Maurinex para gestión por encargo',
      'Producción: sincronización multi-cam con cortes de retención dinámicos.',
      'Mejoras: motion graphics a medida, sonido cinematográfico y SFX.',
      'Entrega: exportaciones multi-formato (16:9, 9:16, 1:1) y bóveda PDF de marca.',
      'Ajustes: 3 rondas de revisiones creativas y cambios de segmento incluidos.',
    ],
    ht: [
      'Sòti: edit 10m – 30m | Materyèl sous: limit san plafon',
      'Maurinex Editè pou jesyon pou lwe',
      'Pwodiksyon: senkronizasyon multip-kam ak koupe retansyon wo.',
      'Amelyorasyon: mouvman grafik pèsonalize, son sinematografik ak SFX.',
      'Livrezon: ekspòtasyon plizyè fòma (16:9, 9:16, 1:1) ak vòlè PDF mak.',
      'Ajisteman: 3 wonn revizyon kreyatif ak chanjman seksyon enkli.',
    ],
  },

  'svc.media.tier1.name': {
    en: 'Entry',
    fr: 'Entrée',
    es: 'Entrada',
    ht: 'Antre',
  },
  'svc.media.tier1.desc': {
    en: 'Lightweight media operations for ongoing live presence.',
    fr: 'Opérations médias légères pour une présence live continue.',
    es: 'Operaciones de medios ligeras para una presencia en vivo continua.',
    ht: 'Operasyon medya lejè pou prezans live k ap kontinye.',
  },
  'svc.media.tier1.features': {
    en: [
      'Up to 2 streams/week',
      'Remote live supervision',
      'Full post-stream edited video',
      'Thumbnails per stream',
      'Basic stream overlay setup',
    ],
    fr: [
      'Jusqu’à 2 streams/semaine',
      'Supervision live à distance',
      'Vidéo complète éditée après stream',
      'Miniatures par stream',
      'Configuration de superposition de stream basique',
    ],
    es: [
      'Hasta 2 transmisiones/semana',
      'Supervisión en vivo remota',
      'Vídeo completo editado después del stream',
      'Miniaturas por stream',
      'Configuración básica de superposición de stream',
    ],
    ht: [
      'Jiska 2 stream/semèn',
      'Sipèvizyon live a distans',
      'Videyo edit apre stream',
      'Thumbnail pou chak stream',
      'Mete overlay stream debaz',
    ],
  },
  'svc.media.tier2.name': {
    en: 'Standard',
    fr: 'Standard',
    es: 'Estándar',
    ht: 'Estanda',
  },
  'svc.media.tier2.desc': {
    en: 'Full-service stream management, multi-platform execution, and short-form distribution.',
    fr: 'Gestion complète de stream, exécution multi-plateformes et distribution de courts formats.',
    es: 'Gestión completa de stream, ejecución multiplataforma y distribución de formatos cortos.',
    ht: 'Jesyon stream konplè, ekzekisyon sou plizyè platfòm, ak distribisyon kout.',
  },
  'svc.media.tier2.inherit': {
    en: 'Everything in Entry',
    fr: 'Tout ce qui est dans Entrée',
    es: 'Todo lo que incluye Entrada',
    ht: 'Tout sa ki nan Antre',
  },
  'svc.media.tier2.features': {
    en: [
      'Up to 4 streams/week managed live',
      'Multi-platform streaming distribution',
      '3 high-retention short-form clips per stream (Reels/Shorts)',
      'Custom engineered thumbnails & broadcast graphics',
      'Complete feed scheduling & automated publishing (Buffer)',
    ],
    fr: [
      'Jusqu’à 4 streams/semaine en direct gérés',
      'Distribution de streaming multi-plateformes',
      '3 clips courts à haute rétention par stream (Reels/Shorts)',
      'Miniatures et graphiques de diffusion conçus sur mesure',
      'Planification complète et publication automatisée (Buffer)',
    ],
    es: [
      'Hasta 4 transmisiones/semana gestionadas en vivo',
      'Distribución de streaming multiplataforma',
      '3 clips cortos de alta retención por stream (Reels/Shorts)',
      'Miniaturas personalizadas y gráficos de emisión',
      'Programación completa y publicación automatizada (Buffer)',
    ],
    ht: [
      'Jiska 4 stream/semèn jere live',
      'Distribisyon streaming sou plizyè platfòm',
      '3 clip kout segondè retansyon pa stream (Reels/Shorts)',
      'Thumbnail ak grafik difizyon pèsonalize',
      'Orè feed konplè ak piblikasyon otomatik (Buffer)',
    ],
  },
  'svc.media.tier3.name': {
    en: 'Advanced',
    fr: 'Avancé',
    es: 'Avanzado',
    ht: 'Avanse',
  },
  'svc.media.tier3.desc': {
    en: 'Maurinex For Hire — Your dedicated, end-to-end media department.',
    fr: 'Maurinex à louer — votre département média dédié de bout en bout.',
    es: 'Maurinex en alquiler — tu departamento de medios dedicado de extremo a extremo.',
    ht: 'Maurinex pou lwe — depatman medya dedye w soti nan kòmansman pou rive nan fen.',
  },
  'svc.media.tier3.inherit': {
    en: 'Everything in Standard',
    fr: 'Tout ce qui est dans Standard',
    es: 'Todo lo que incluye Estándar',
    ht: 'Tout sa ki nan Estanda',
  },
  'svc.media.tier3.features': {
    en: [
      'Uncapped weekly streaming allocations',
      'Remote live supervision / On-set in-person production',
      'Advanced multi-platform stream routing',
      'Complete post-stream master edits + infinite short-form cuts',
      'Full bespoke branding suite (overlays, intros, custom graphics)',
      '3 Months MaurAIR License/Integration (Free Trial)',
      'Full 30-day content calendar strategy & automated publishing',
      'Priority 24/7 support & response times',
    ],
    fr: [
      'Allocations de streaming hebdomadaires illimitées',
      'Supervision live à distance / production en personne sur site',
      'Routage multi-plateformes avancé',
      'Montages finaux post-stream + coupes courtes illimitées',
      'Suite complète de branding sur mesure (overlays, intros, graphiques)',
      '3 mois de licence/intégration MaurAIR (essai gratuit)',
      'Stratégie de calendrier de contenu de 30 jours + publication automatisée',
      'Support prioritaire 24/7 et temps de réponse',
    ],
    es: [
      'Asignaciones semanales de streaming sin límite',
      'Supervisión en vivo remota / producción presencial en set',
      'Enrutamiento multiplataforma avanzado',
      'Ediciones maestras post-stream completas + cortes cortos infinitos',
      'Suite completa de marca a medida (overlays, intros, gráficos)',
      '3 meses de licencia/integración MaurAIR (prueba gratuita)',
      'Estrategia de calendario de contenido de 30 días + publicación automatizada',
      'Soporte prioritario 24/7 y tiempos de respuesta',
    ],
    ht: [
      'Alokasyon streaming chak semèn san limit',
      'Sipèvizyon live aleka / pwodiksyon sou plas',
      'Routaj avanse sou plizyè platfòm',
      'Edit final apre stream + koupe kout enfini',
      'Suite branding pèsonalize konplè (overlays, intros, grafik)',
      '3 mwa lisans/integrasyon MaurAIR (esè gratis)',
      'Estrateji kalandriye kontni 30 jou + piblikasyon otomatik',
      'Sipò priyoritè 24/7 ak tan repons',
    ],
  },

  'svc.stream.tier1.name': {
    en: 'Solo Stream',
    fr: 'Flux solo',
    es: 'Transmisión solo',
    ht: 'Kouran Solo',
  },
  'svc.stream.tier1.desc': {
    en: 'One person, one setup, go live across all platforms.',
    fr: 'Une personne, une configuration, diffusez sur toutes les plateformes.',
    es: 'Una persona, una configuración, transmite en todas las plataformas.',
    ht: 'Yon sèl moun, yon sèl konfigirasyon, ale live sou tout platfòm yo.',
  },
  'svc.stream.tier1.features': {
    en: [
      'Remote live supervision',
      'Gear assessment and setup evaluation',
      'OBS/Wirecast installation and configuration',
      'Camera and audio signal calibration',
      'Live platform connection (Restream)',
      'Full signal routing.',
    ],
    fr: [
      'Supervision live à distance',
      'Évaluation de l’équipement et de la configuration',
      'Installation et configuration OBS/Wirecast',
      'Calibration du signal caméra et audio',
      'Connexion plateforme live (Restream)',
      'Routage complet du signal.',
    ],
    es: [
      'Supervisión en vivo remota',
      'Evaluación de equipo y configuración',
      'Instalación y configuración de OBS/Wirecast',
      'Calibración de señal de cámara y audio',
      'Conexión de plataforma en vivo (Restream)',
      'Enrutamiento completo de señal.',
    ],
    ht: [
      'Sipèvizyon live a distans',
      'Evalyasyon ekipman ak konfigirasyon',
      'Enstalasyon ak konfigirasyon OBS/Wirecast',
      'Kalkilasyon siyal kamera ak odyo',
      'Koneksyon platfòm live (Restream)',
      'Routaj konplè siyal.',
    ],
  },
  'svc.stream.tier2.name': {
    en: 'Full Broadcast',
    fr: 'Diffusion complète',
    es: 'Transmisión completa',
    ht: 'Difizyon konplè',
  },
  'svc.stream.tier2.desc': {
    en: 'Full show infrastructure for 2+ creators.',
    fr: 'Infrastructure complète de spectacle pour 2+ créateurs.',
    es: 'Infraestructura completa de espectáculo para 2+ creadores.',
    ht: 'Enfrastrikti emisyon konplè pou 2+ kreyatè.',
  },
  'svc.stream.tier2.inherit': {
    en: 'Everything in Solo Stream',
    fr: 'Tout ce qui est dans Flux solo',
    es: 'Todo lo que incluye Transmisión solo',
    ht: 'Tout sa ki nan Kouran Solo',
  },
  'svc.stream.tier2.features': {
    en: [
      'Weekly',
      'Maurinex Live Stream Management',
      '1 Month MaurAIR License/Integration (Free Trial)',
      'Branded PDF: Secure digital vault for credentials, keys, assets, and MaurAIR data.',
    ],
    fr: [
      'Hebdomadaire',
      'Gestion de streaming en direct Maurinex',
      'Licence/Intégration MaurAIR 1 mois (essai gratuit)',
      'PDF de marque : coffre numérique sécurisé pour identifiants, clés, actifs et données MaurAIR.',
    ],
    es: [
      'Semanal',
      'Gestión de transmisión en vivo Maurinex',
      'Licencia/Integración MaurAIR 1 mes (prueba gratuita)',
      'PDF de marca: bóveda digital segura para credenciales, claves, activos y datos MaurAIR.',
    ],
    ht: [
      'Chak semèn',
      'Jesyon stream live Maurinex',
      '1 mwa lisans/integrasyon MaurAIR (esè gratis)',
      'PDF mak: sèk dijital sekirite pou kalifikasyon, kle, resous ak done MaurAIR.',
    ],
  },

  'svc.tech.tier1.name': {
    en: 'Full System Checkup',
    fr: 'Bilan complet du système',
    es: 'Revisión completa del sistema',
    ht: 'Tcheke sistèm konplè',
  },
  'svc.tech.tier1.desc': {
    en: 'Hardware assessment + software optimization. Scoped per issue — simple fixes billed lower, full assessments higher.',
    fr: 'Évaluation du matériel + optimisation logicielle. Tarification selon le problème — réparations simples moins chères, évaluations complètes plus élevées.',
    es: 'Evaluación de hardware + optimización de software. Tarifado por problema — arreglos simples más baratos, evaluaciones completas más altas.',
    ht: 'Evalyasyon pyès ki nan konpitè + optimize lojisyèl. Prè selon pwoblèm — repare senp pi bon mache, evalyasyon konplè pi chè.',
  },
  'svc.tech.tier1.features': {
    en: [
      'Hardware health assessment — CPU, RAM, GPU, battery, storage',
      'Driver and OS updates',
      'Bloatware removal and app cleanup',
      'Maurinex recommendations for your workflow',
      'Browser and software optimization',
      'Quality of life improvements',
      'Branded PDF — full hardware report + software changes + recommendations',
      '1 free remote follow-up session included',
    ],
    fr: [
      'Évaluation de l’état du matériel — CPU, RAM, GPU, batterie, stockage',
      'Mises à jour des pilotes et du système d’exploitation',
      'Suppression de bloatware et nettoyage des applications',
      'Recommandations Maurinex pour votre flux de travail',
      'Optimisation du navigateur et du logiciel',
      'Améliorations de la qualité de vie',
      'PDF de marque — rapport complet sur le matériel + changements logiciels + recommandations',
      '1 session de suivi à distance gratuite incluse',
    ],
    es: [
      'Evaluación de salud del hardware — CPU, RAM, GPU, batería, almacenamiento',
      'Actualizaciones de controladores y SO',
      'Eliminación de bloatware y limpieza de apps',
      'Recomendaciones Maurinex para tu flujo de trabajo',
      'Optimización de navegador y software',
      'Mejoras en la calidad de vida',
      'PDF de marca — informe completo de hardware + cambios de software + recomendaciones',
      '1 sesión de seguimiento remoto gratuita incluida',
    ],
    ht: [
      'Evalyasyon sante pyès ki nan konpitè — CPU, RAM, GPU, batri, depo',
      'Mizajou chofè ak sistèm operasyon',
      'Retire bloatware ak netwaye app',
      'Rekòmandasyon Maurinex pou workflow ou',
      'Optimize navigatè ak lojisyèl',
      'Amelyorasyon kalite lavi',
      'PDF mak — rapò pyès ki nan konpitè konplè + chanjman lojisyèl + rekòmandasyon',
      '1 sesyon swivi adistans gratis enkli',
    ],
  },

  // ── PAYMENT ───────────────────────────────────────────────────────────────
  'pay.sendLabel':        { en: 'Send Payment',         fr: 'Envoyer le paiement',   es: 'Enviar pago',           ht: 'Voye Peman' },
  'pay.note':             { en: 'Include your name in note', fr: 'Inclure votre nom dans la note', es: 'Incluir tu nombre en la nota', ht: 'Mete non ou nan nòt la' },
  'pay.procedure.title':  { en: 'Payment Procedure',    fr: 'Procédure de paiement', es: 'Procedimiento de pago',  ht: 'Pwosedi Peman' },
  'pay.phase1.title':     { en: 'Transfer Funds',       fr: 'Transférer les fonds',  es: 'Transferir fondos',      ht: 'Transfere Lajan' },
  'pay.phase1.body':      {
    en: 'Send payment via MonCash or NatCash to our official accounts.',
    fr: 'Envoyez le paiement via MonCash ou NatCash à nos comptes officiels.',
    es: 'Envía el pago via MonCash o NatCash a nuestras cuentas oficiales.',
    ht: 'Voye peman via MonCash oswa NatCash nan kont ofisyèl nou yo.',
  },
  'pay.phase2.title':     { en: 'Verify Receipt',       fr: 'Confirmer la réception', es: 'Verificar recibo',      ht: 'Verifye Resi' },
  'pay.phase2.body':      {
    en: 'Send a screenshot to WhatsApp: +509 46056792 or email us.',
    fr: 'Envoyez une capture d\'écran sur WhatsApp : +509 46056792 ou par email.',
    es: 'Envía una captura de pantalla a WhatsApp: +509 46056792 o por correo.',
    ht: 'Voye yon ekran kapti sou WhatsApp: +509 46056792 oswa imèl nou.',
  },
  'pay.phase3.title':     { en: 'Lock in Window',       fr: 'Réserver la fenêtre',   es: 'Reservar ventana',       ht: 'Bloke Fenèt la' },
  'pay.phase3.body':      {
    en: 'Once verified, your project is officially queued in our production calendar.',
    fr: 'Une fois confirmé, votre projet est officiellement dans notre calendrier de production.',
    es: 'Una vez verificado, tu proyecto queda en nuestro calendario de producción.',
    ht: 'Yon fwa verifye, pwojè ou a ofisyèlman nan kalandriye pwodiksyon nou an.',
  },

  // ── WORK SECTION ──────────────────────────────────────────────────────────
  'work.kicker':      { en: 'Portfolio',           fr: 'Portfolio',         es: 'Portafolio',          ht: 'Pòtfòlyo' },
  'work.title':       { en: "Things I've built",   fr: 'Ce que j\'ai construit', es: 'Lo que he construido', ht: 'Sa mwen te bati' },
  'work.teaser':      {
    en: 'A growing record of shipped platforms, tools, and identities.',
    fr: 'Un bilan croissant de plateformes, d\'outils et d\'identités livrés.',
    es: 'Un historial creciente de plataformas, herramientas e identidades entregadas.',
    ht: 'Yon dosye k ap grandi de platfòm, zouti, ak idantite livré.',
  },
  'work.viewAll':     { en: 'View all work',        fr: 'Voir tous les travaux', es: 'Ver todo el trabajo', ht: 'Wè tout travay' },
  'work.caseStudy':   { en: 'View case study',      fr: 'Voir l\'étude de cas', es: 'Ver caso de estudio', ht: 'Wè etid ka' },

  // Work card tags
  'work.tag.mccee':     { en: 'Editorial institution website', fr: 'Site institutionnel éditorial', es: 'Sitio editorial institucional', ht: 'Sit enstitisyon editorial' },
  'work.tag.maurair':   { en: 'Full-stack booking platform',   fr: 'Plateforme de réservation',    es: 'Plataforma de reservas',        ht: 'Platfòm rezèvasyon konplè' },
  'work.tag.mauricelle':{ en: 'Brand identity & web',          fr: 'Identité de marque & web',     es: 'Identidad de marca & web',      ht: 'Idantite mak & entènèt' },

  // ── CTA / CONTACT SECTION ─────────────────────────────────────────────────
  'cta.kicker':       { en: 'Ready?',              fr: 'Prêt ?',            es: '¿Listo?',             ht: 'Prè?' },
  'cta.title':        { en: "Let's build something.", fr: 'Construisons quelque chose.', es: 'Construyamos algo.', ht: 'Ann bati yon bagay.' },
  'cta.body':         {
    en: 'Describe your idea — then choose how to reach me.',
    fr: 'Décrivez votre idée — puis choisissez comment me contacter.',
    es: 'Describe tu idea — luego elige cómo contactarme.',
    ht: 'Dekri lide ou a — epi chwazi kouman pou kontakte mwen.',
  },
  'cta.form.channel': { en: 'Form & Email',         fr: 'Formulaire & Email', es: 'Formulario & Correo', ht: 'Fòmilè & Imèl' },
  'cta.form.title':   { en: 'Contact Form',          fr: 'Formulaire de contact', es: 'Formulario de contacto', ht: 'Fòmilè Kontak' },
  'cta.form.desc':    {
    en: 'Describe your project — scope, timeline, budget.',
    fr: 'Décrivez votre projet — périmètre, calendrier, budget.',
    es: 'Describe tu proyecto — alcance, plazos, presupuesto.',
    ht: 'Dekri pwojè ou a — kantite travay, orè, bidjè.',
  },
  'cta.form.open':    { en: 'Open portal',           fr: 'Ouvrir le portail', es: 'Abrir portal',        ht: 'Ouvri pòtay' },
  'cta.wa.channel':   { en: 'Instant Message',        fr: 'Message instantané', es: 'Mensaje instantáneo', ht: 'Mesaj Enstantane' },
  'cta.wa.title':     { en: 'WhatsApp',               fr: 'WhatsApp',          es: 'WhatsApp',            ht: 'WhatsApp' },
  'cta.wa.desc':      {
    en: 'Fast reply. Opens with your message pre-filled.',
    fr: 'Réponse rapide. S\'ouvre avec votre message pré-rempli.',
    es: 'Respuesta rápida. Se abre con tu mensaje precargado.',
    ht: 'Repons rapid. Ouvri ak mesaj ou a deja ranpli.',
  },
  'cta.wa.open':      { en: 'Open chat',              fr: 'Ouvrir le chat',    es: 'Abrir chat',          ht: 'Ouvri chat' },
  'cta.social.label': { en: 'or find me on',          fr: 'ou retrouvez-moi sur', es: 'o encuéntrame en', ht: 'oswa jwenn mwen sou' },

  // ── FOOTER ────────────────────────────────────────────────────────────────
  'footer.blurb':     {
    en: 'Portfolio-first digital services. Clear offers, clean execution, fast turnaround.',
    fr: 'Services numériques axés sur le portfolio. Offres claires, exécution nette, délais rapides.',
    es: 'Servicios digitales orientados al portafolio. Propuestas claras, ejecución limpia, entrega rápida.',
    ht: 'Sèvis dijital ki pran pòtfòlyo kòm baz. Òf klè, ekzekisyon pwòp, livrezon rapid.',
  },
  'footer.nav.title':  { en: 'Navigate',   fr: 'Navigation', es: 'Navegar',  ht: 'Navige' },
  'footer.legal.title':{ en: 'Legal',      fr: 'Légal',      es: 'Legal',    ht: 'Legal' },
  'footer.legal.privacy':{ en: 'Privacy',  fr: 'Confidentialité', es: 'Privacidad', ht: 'Vi Prive' },
  'footer.legal.terms':  { en: 'Terms',    fr: 'Conditions', es: 'Términos', ht: 'Kondisyon' },
  'footer.social.title': { en: 'Social',   fr: 'Réseaux',    es: 'Redes',    ht: 'Rezo' },
  'footer.copy':      {
    en: '© 2026 Maurinex · Delmas, Haiti · All rights reserved.',
    fr: '© 2026 Maurinex · Delmas, Haïti · Tous droits réservés.',
    es: '© 2026 Maurinex · Delmas, Haití · Todos los derechos reservados.',
    ht: '© 2026 Maurinex · Delmas, Ayiti · Tout dwa rezève.',
  },

  // ── CONTACT PAGE ──────────────────────────────────────────────────────────
  'contact.kicker':   { en: 'Ready?',    fr: 'Prêt ?',  es: '¿Listo?', ht: 'Prè?' },
  'contact.title':    { en: "Let's build something.", fr: 'Construisons quelque chose.', es: 'Construyamos algo.', ht: 'Ann bati yon bagay.' },
  'contact.body':     {
    en: 'Describe your idea — then choose how to send it.',
    fr: 'Décrivez votre idée — puis choisissez comment l\'envoyer.',
    es: 'Describe tu idea — luego elige cómo enviarla.',
    ht: 'Dekri lide ou a — epi chwazi kouman pou voye li.',
  },
  'contact.sent.title': { en: 'Message received.',     fr: 'Message reçu.',        es: 'Mensaje recibido.',     ht: 'Mesaj resevwa.' },
  'contact.sent.sub':   {
    en: "We'll get back to you within 24 hours.",
    fr: 'Nous vous répondrons sous 24 heures.',
    es: 'Te responderemos en 24 horas.',
    ht: 'Nou pral reponn ou nan 24 èdtan.',
  },
  'contact.field.name':    { en: 'Name',    fr: 'Nom',     es: 'Nombre',  ht: 'Non' },
  'contact.field.email':   { en: 'Email',   fr: 'Email',   es: 'Correo',  ht: 'Imèl' },
  'contact.field.phone':   { en: 'Phone',   fr: 'Téléphone', es: 'Teléfono', ht: 'Telefòn' },
  'contact.field.service': { en: 'Service', fr: 'Service', es: 'Servicio', ht: 'Sèvis' },
  'contact.field.message': { en: 'Message', fr: 'Message', es: 'Mensaje', ht: 'Mesaj' },
  'contact.placeholder.name':    { en: 'Name',               fr: 'Nom',                es: 'Nombre',           ht: 'Non ou' },
  'contact.placeholder.email':   { en: 'hello@example.com',  fr: 'bonjour@exemple.com', es: 'hola@ejemplo.com', ht: 'bonjou@egzanp.com' },
  'contact.placeholder.phone':   { en: '+1 (555) 555-5555',  fr: '+33 6 12 34 56 78',   es: '+34 612 34 56 78', ht: '+509 46 00 0000' },
  'contact.placeholder.message': {
    en: 'Describe your idea — scope, timeline, budget…',
    fr: 'Décrivez votre idée — périmètre, calendrier, budget…',
    es: 'Describe tu idea — alcance, plazo, presupuesto…',
    ht: 'Dekri lide ou a — kantite travay, orè, bidjè…',
  },
  'contact.service.placeholder': { en: 'Select a service…', fr: 'Choisir un service…', es: 'Selecciona un servicio…', ht: 'Chwazi yon sèvis…' },
  'contact.service.web':    { en: 'Web & Identity',    fr: 'Web & Identité',       es: 'Web e Identidad',       ht: 'Web & Idantite' },
  'contact.service.video':  { en: 'Video Editing',     fr: 'Montage Vidéo',        es: 'Edición de Video',      ht: 'Montaj Videyo' },
  'contact.service.stream': { en: 'Streaming Setup',   fr: 'Configuration Stream', es: 'Configuración Stream',  ht: 'Konfigirasyon Stream' },
  'contact.service.tech':   { en: 'Tech Support',      fr: 'Support Technique',    es: 'Soporte Técnico',       ht: 'Sipò Teknik' },
  'contact.service.other':  { en: 'Other',             fr: 'Autre',                es: 'Otro',                  ht: 'Lòt' },
  'contact.send.divider.typing': { en: 'send via',     fr: 'envoyer via',          es: 'enviar via',            ht: 'voye via' },
  'contact.send.divider.idle':   { en: 'or find me on', fr: 'ou retrouvez-moi sur', es: 'o encuéntrame en',    ht: 'oswa jwenn mwen sou' },
  'contact.send.email':    { en: 'Send via Email',    fr: 'Envoyer par Email',    es: 'Enviar por correo',     ht: 'Voye pa Imèl' },
  'contact.send.sending':  { en: 'Sending…',          fr: 'Envoi en cours…',      es: 'Enviando…',             ht: 'Ap voye…' },
  'contact.send.whatsapp': { en: 'Send via WhatsApp', fr: 'Envoyer via WhatsApp', es: 'Enviar via WhatsApp',   ht: 'Voye via WhatsApp' },

  // ── LEGAL PAGES ───────────────────────────────────────────────────────────
  'legal.privacy.kicker':  { en: 'Legal · Privacy',   fr: 'Légal · Confidentialité', es: 'Legal · Privacidad', ht: 'Legal · Vi Prive' },
  'legal.privacy.title':   { en: 'Privacy Policy',    fr: 'Politique de confidentialité', es: 'Política de Privacidad', ht: 'Politik Vi Prive' },
  'legal.terms.kicker':    { en: 'Legal · Terms',     fr: 'Légal · Conditions',       es: 'Legal · Términos',   ht: 'Legal · Kondisyon' },
  'legal.terms.title':     { en: 'Terms of Service',  fr: 'Conditions Générales',     es: 'Términos de Servicio', ht: 'Kondisyon Sèvis' },
  'legal.updated':         { en: 'Last updated: April 2026', fr: 'Dernière mise à jour : Avril 2026', es: 'Última actualización: Abril 2026', ht: 'Dènye mizajou: Avril 2026' },
  'legal.also.terms':      { en: 'Also read our Terms →',         fr: 'Lire aussi nos Conditions →',       es: 'Lee también nuestros Términos →', ht: 'Li tou Kondisyon nou yo →' },
  'legal.also.privacy':    { en: 'Also read our Privacy Policy →', fr: 'Lire aussi notre Politique →',     es: 'Lee también nuestra Política →',  ht: 'Li tou Politik Vi Prive nou an →' },

  // ── WORK PAGE ─────────────────────────────────────────────────────────────
  'workpage.eyebrow':      { en: 'Selected Work',       fr: 'Travaux Sélectionnés', es: 'Trabajos Seleccionados', ht: 'Travay Chwazi' },
  'workpage.title':        { en: "Things\nI've built.", fr: "Ce que\nj'ai construit.", es: "Lo que\nhe construido.", ht: "Sa mwen\nte bati." },
  'workpage.subtitle':     {
    en: 'A growing record of shipped platforms, tools, and identities — each one handled end-to-end.',
    fr: 'Un bilan croissant de plateformes, d\'outils et d\'identités livrés — chacun géré de bout en bout.',
    es: 'Un historial creciente de plataformas, herramientas e identidades entregadas — cada una gestionada de extremo a extremo.',
    ht: 'Yon dosye k ap grandi de platfòm, zouti, ak idantite livré — chak youn jere depi kòmansman jiska lafen.',
  },
  'workpage.stat.projects': { en: 'Projects',     fr: 'Projets',     es: 'Proyectos',  ht: 'Pwojè' },
  'workpage.stat.years':    { en: 'Years Active', fr: 'Années actif', es: 'Años activo', ht: 'Ane Aktif' },
  'workpage.stat.access':   { en: 'Direct Access', fr: 'Accès Direct', es: 'Acceso Directo', ht: 'Aksè Dirèk' },
  'workpage.more':          { en: 'More work shipping soon.', fr: 'Plus de travaux bientôt.', es: 'Más trabajos pronto.', ht: 'Plis travay ap vini byento.' },
  'workpage.start':         { en: 'Start a project →', fr: 'Démarrer un projet →', es: 'Iniciar un proyecto →', ht: 'Kòmanse yon pwojè →' },
};
