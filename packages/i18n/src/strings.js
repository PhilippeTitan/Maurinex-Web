// ─────────────────────────────────────────────────────────────────────────────
// UI STRINGS — navigation, sections, pages, buttons, legal text.
// Service catalogue copy lives in ./services.js (SERVICE_STRINGS).
// Every key must exist in both supported locales; ./validate.js enforces it.
// ─────────────────────────────────────────────────────────────────────────────

export const UI_STRINGS = {

  // nav
  'nav.home': { en: "Home", fr: "Accueil" },
  'nav.about': { en: "About", fr: "À propos" },
  'nav.work': { en: "Work", fr: "Travaux" },
  'nav.services': { en: "Services", fr: "Services" },
  'nav.how': { en: "How It Works", fr: "Comment ça marche" },
  'nav.contact': { en: "Contact", fr: "Contact" },
  'nav.cta': { en: "Get Started", fr: "Commencer" },

  // black screen reset controls
  'common.skipToContent': { en: "Skip to main content", fr: "Aller au contenu principal" },
  'common.language': { en: "Language", fr: "Langue" },
  'theme.switchToLight': { en: "Switch to light theme", fr: "Passer au thème clair" },
  'theme.switchToDark': { en: "Switch to dark theme", fr: "Passer au thème sombre" },
  'common.notFound': { en: "Not found", fr: "Introuvable" },
  'common.returnHome': { en: "Return home", fr: "Retour à l'accueil" },

  // ui
  'ui.back': { en: "Back", fr: "Retour" },
  'ui.buy': { en: "Buy", fr: "Acheter" },
  'ui.startingAt': { en: "Starting at", fr: "À partir de" },
  'ui.tier': { en: "Tier", fr: "Niveau" },

  // hero
  'hero.tagline.word1': { en: "SERVICES", fr: "SERVICES" },
  'hero.tagline.word2': { en: "THAT", fr: "QUI" },
  'hero.tagline.word3': { en: "REFLECT", fr: "REFLÈTENT" },
  'hero.scroll': { en: "Scroll", fr: "Défiler" },
  'hero.btn.services': { en: "SERVICES", fr: "SERVICES" },

  // about
  'about.kicker': { en: "About", fr: "À propos" },
  'about.role': {
    en: "Founder & Lead Developer",
    fr: "Fondateur & Développeur Principal",

  },
  'about.location': { en: "Port-au-Prince, Haiti", fr: "Port-au-Prince, Haïti" },
  'about.est': { en: "Est. 2023", fr: "Fondé 2023" },
  'about.bio.lead': {
    en: "Founder & Lead Developer, video editor, and graphic designer. I built the Maurinex ecosystem.",
    fr: "Fondateur & Développeur Principal, monteur vidéo et graphiste. J'ai construit l'écosystème Maurinex.",

  },
  'about.bio.body': {
    en: "3 years of experience shipping web platforms, video systems, broadcast tools, and brand identities. Everything handled directly by me — my services reflect you.",
    fr: "3 ans d'expérience dans la livraison de plateformes web, systèmes vidéo, outils de diffusion et identités de marque. Tout est géré directement par moi — mes services vous reflètent.",

  },
  'about.stat.projects': { en: "Projects Shipped", fr: "Projets Livrés" },
  'about.stat.years': { en: "Years Experience", fr: "Années d'Expérience" },
  'about.stat.access': { en: "Direct Access", fr: "Accès Direct" },

  // company first about presentation
  'about.identity.label': { en: "Digital solutions", fr: "Solutions numériques" },
  'about.identity.promise': { en: "Services that reflect the real need.", fr: "Des services adaptés au besoin réel." },
  'about.identity.descriptor': { en: "Technology · creativity · practical solutions", fr: "Technologie · création · solutions concrètes" },
  'about.overview.kicker': { en: "Explore Maurinex", fr: "Découvrir Maurinex" },
  'about.overview.company': { en: "Who we are, and the work we bring together.", fr: "Qui nous sommes et les expertises que nous réunissons." },
  'about.overview.philosophy': { en: "What Services That Reflect means in practice.", fr: "Ce que signifie concrètement Services That Reflect." },
  'about.overview.history': { en: "The experiences and milestones that shaped the company.", fr: "Les expériences et étapes qui ont façonné l'entreprise." },
  'about.overview.approach': { en: "What to expect from first conversation to handoff.", fr: "À quoi vous attendre, du premier échange au transfert." },
  'about.overview.founder': { en: "Meet the person who founded and leads Maurinex.", fr: "Découvrez la personne qui a fondé et dirige Maurinex." },
  'about.overview.open': { en: "Explore section", fr: "Explorer la section" },
  'about.overview.back': { en: "Back to About", fr: "Retour à À propos" },
  'about.company.title': { en: "About Maurinex", fr: "À propos de Maurinex" },
  'about.company.body': {
    en: "Maurinex is a digital solutions company serving individuals, businesses, and organizations. We bring technology and creative work together to solve practical problems with solutions that can adapt as needs grow.",
    fr: "Maurinex est une entreprise de solutions numériques au service des particuliers, des entreprises et des organisations. Nous réunissons technologie et création pour résoudre des problèmes concrets avec des solutions capables d'évoluer selon les besoins.",
  },
  'about.company.capabilities': {
    en: "Web and applications · design and branding · video and content · streaming and broadcast · digital media · technical assistance",
    fr: "Web et applications · design et image de marque · vidéo et contenu · streaming et diffusion · médias numériques · assistance technique",
  },
  'about.philosophy.title': { en: "Services That Reflect", fr: "Des services qui vous ressemblent" },
  'about.philosophy.body': {
    en: "A useful service reflects the client's situation, goals, resources, and stage of development. We listen first, then recommend a practical direction. The right answer may be a focused first step, an improvement to what already exists, or a larger solution when it is truly needed.",
    fr: "Un service utile reflète la situation, les objectifs, les ressources et le stade de développement du client. Nous commençons par écouter, puis nous proposons une direction concrète. La bonne réponse peut être une première étape ciblée, une amélioration de l'existant ou une solution plus complète lorsqu'elle est réellement nécessaire.",
  },
  'about.philosophy.examples': {
    en: "Start with YouTube when that is what a creator needs. Build a simple digital presence before a larger platform. Improve an existing broadcast setup before replacing it.",
    fr: "Commencer par YouTube si c'est le besoin du créateur. Créer une présence numérique simple avant une plateforme plus ambitieuse. Améliorer une installation de diffusion avant de la remplacer.",
  },
  'about.philosophy.principle': {
    en: "Quality without unnecessary complexity. Guidance that respects the client's choices and real constraints.",
    fr: "De la qualité sans complexité inutile. Des conseils qui respectent les choix et les contraintes réelles du client.",
  },
  'about.history.title': { en: "How Maurinex Came to Be", fr: "La naissance de Maurinex" },
  'about.history.foundation.title': { en: "The foundation", fr: "Les débuts" },
  'about.history.foundation.body': {
    en: "Practical problems in radio and media operations exposed repetitive manual work, coordination challenges, and opportunities for automation. Early system experiments, including OverLord and later the MaurAIR concept, grew from that need. Technical support and creative work revealed a broader goal: solve the problem behind the task.",
    fr: "Des problèmes concrets dans les opérations radio et médias ont mis en évidence les tâches manuelles répétitives, les difficultés de coordination et les possibilités d'automatisation. Les premières expérimentations, dont OverLord puis le concept MaurAIR, sont nées de ce besoin. Le soutien technique et le travail créatif ont fait émerger un objectif plus large : résoudre le problème derrière la tâche.",
  },
  'about.history.commercial.title': { en: "The first commercial milestone · 2025", fr: "Première étape commerciale · 2025" },
  'about.history.commercial.body': {
    en: "A paid creative and technical assignment showed how these skills could become a professional service. It combined understanding a client's needs, sourcing visuals, producing a promotional video, and animating a logo.",
    fr: "Une première mission rémunérée, à la fois créative et technique, a montré comment ces compétences pouvaient devenir un service professionnel. Elle réunissait la compréhension des besoins du client, la recherche de visuels, la réalisation d'une vidéo promotionnelle et l'animation d'un logo.",
  },
  'about.history.company.title': { en: "Maurinex takes shape · 2026", fr: "Maurinex prend forme · 2026" },
  'about.history.company.body': {
    en: "Maurinex developed into a company with its own identity, service direction, and digital presence. Its purpose grew beyond individual freelance tasks: deliver client solutions while developing useful products and systems.",
    fr: "Maurinex est devenue une entreprise avec sa propre identité, une orientation de services et une présence numérique. Son ambition a dépassé les missions indépendantes : apporter des solutions aux clients tout en développant des produits et systèmes utiles.",
  },
  'about.approach.title': { en: "How We Work", fr: "Notre méthode" },
  'about.approach.understand.title': { en: "Understand", fr: "Comprendre" },
  'about.approach.understand.body': { en: "We listen, identify the problem, and clarify the outcome you want.", fr: "Nous écoutons, identifions le problème et clarifions le résultat souhaité." },
  'about.approach.guide.title': { en: "Guide", fr: "Conseiller" },
  'about.approach.guide.body': { en: "We assess your situation and recommend a practical direction that fits your needs and resources.", fr: "Nous évaluons votre situation et recommandons une direction concrète, adaptée à vos besoins et à vos ressources." },
  'about.approach.execute.title': { en: "Execute", fr: "Réaliser" },
  'about.approach.execute.body': { en: "We create, build, configure, or deliver the solution we agreed on.", fr: "Nous créons, développons, configurons ou livrons la solution convenue." },
  'about.approach.empower.title': { en: "Empower", fr: "Vous rendre autonome" },
  'about.approach.empower.body': { en: "We explain the delivery and provide a useful handoff, so you can use it, maintain it, or pass it to another professional.", fr: "Nous expliquons la livraison et assurons un transfert utile pour que vous puissiez l'utiliser, l'entretenir ou la confier à un autre professionnel." },
  'about.approach.principle': {
    en: "A good delivery leaves you better equipped, not more dependent or confused.",
    fr: "Une bonne livraison vous rend plus autonome, pas plus dépendant ni plus confus.",
  },
  'about.founder.title': { en: "The Person Behind Maurinex", fr: "La personne derrière Maurinex" },
  'about.founder.name': { en: "Melchisedek Philippe Maurice", fr: "Melchisedek Philippe Maurice" },
  'about.founder.body': {
    en: "Melchisedek brings more than three years of experience in radio and media, including streaming and broadcast operations, video editing, creative production, and technical troubleshooting. His work combines practical technology with creative execution to build solutions for real problems.",
    fr: "Melchisedek possède plus de trois ans d'expérience dans la radio et les médias, notamment en streaming, en diffusion, en montage vidéo, en production créative et en dépannage technique. Son travail associe technologie pratique et réalisation créative pour répondre à des problèmes concrets.",
  },
  'about.founder.initiatives': { en: "Independent initiatives", fr: "Initiatives indépendantes" },
  'about.founder.initiatives.body': {
    en: "MaurAIR explores broadcast automation and file management. MaurMaket explores a more structured marketplace. Philippedezign is a creative identity for original artwork and graphic design. These initiatives are separate from standard Maurinex service engagements.",
    fr: "MaurAIR explore l'automatisation de la diffusion et la gestion de fichiers. MaurMaket explore un marché plus structuré. Philippedezign est une identité créative dédiée aux œuvres originales et au design graphique. Ces initiatives sont distinctes des prestations Maurinex habituelles.",
  },

  // how
  'how.kicker': { en: "Process", fr: "Processus" },
  'how.title': { en: "How we work", fr: "Notre méthode" },
  'how.step1.title': { en: "You reach out", fr: "Vous nous contactez" },
  'how.step1.body': {
    en: "Send a message via WhatsApp or email. Describe what you need. We respond within 24 hours.",
    fr: "Envoyez un message via WhatsApp ou email. Décrivez vos besoins. Nous répondons sous 24 heures.",

  },
  'how.step1.accent': { en: "WhatsApp · Email", fr: "WhatsApp · Email" },
  'how.step2.title': { en: "We scope it", fr: "On cadre le projet" },
  'how.step2.body': {
    en: "We align on deliverables, timeline, and the right service tier — Starter or Premium. You'll know exactly what you're getting before anything moves.",
    fr: "Nous alignons les livrables, le calendrier et le bon niveau de service — Starter ou Premium. Vous saurez exactement ce que vous obtenez avant tout démarrage.",

  },
  'how.step2.accent': {
    en: "Starter Pack · Premium Pack",
    fr: "Pack Starter · Pack Premium",

  },
  'how.step3.title': { en: "You pay to start", fr: "Vous payez pour démarrer" },
  'how.step3.body': {
    en: "Payment via MonCash or NatCash. A deposit unlocks the production window. Remaining balance on delivery.",
    fr: "Paiement via MonCash ou NatCash. Un acompte ouvre la fenêtre de production. Le solde restant est dû à la livraison.",

  },
  'how.step3.accent': { en: "MonCash · NatCash", fr: "MonCash · NatCash" },
  'how.step4.title': { en: "We build & deliver", fr: "On construit & livre" },
  'how.step4.body': {
    en: "Fast feedback loops. You review, request revisions within your tier, and we ship a clean handoff.",
    fr: "Boucles de retour rapides. Vous révisez, demandez des modifications dans votre forfait, et nous livrons un transfert propre.",

  },
  'how.step4.accent': {
    en: "Revisions · Clean Handoff",
    fr: "Révisions · Livraison Nette",

  },

  // svc
  'svc.kicker': { en: "What we offer", fr: "Ce que nous offrons" },
  'svc.title': { en: "Service Portals", fr: "Portails de services" },
  'svc.tap': { en: "TAP TO VIEW TIERS", fr: "VOIR LES OFFRES" },
  'svc.back': { en: "← Back", fr: "← Retour" },
  'svc.badge.premium': { en: "✦ Best Value", fr: "✦ Meilleur Choix" },
  'svc.tier.select': { en: "Select Tier", fr: "Choisir l'offre" },
  'svc.badge.fullPlatform': { en: "⬡ Full Platform", fr: "⬡ Plateforme Complète" },
  'svc.tier.label.single': { en: "TIER", fr: "NIVEAU" },
  'svc.tier.label.multiple': { en: "TIERS", fr: "NIVEAUX" },
  'svc.tier.includes': { en: "includes", fr: "comprend" },
  'svc.tier.listLabel.default': { en: "What's included", fr: "Ce qui est inclus" },
  'svc.tier.listLabel.alsoIncludes': { en: "Also includes", fr: "Comprend aussi" },

  // pay
  'pay.sendLabel': { en: "Send Payment", fr: "Envoyer le paiement" },
  'pay.note': {
    en: "Include your name in note",
    fr: "Inclure votre nom dans la note",

  },
  'pay.procedure.title': { en: "Payment Procedure", fr: "Procédure de paiement" },
  'pay.phase1.title': { en: "Transfer Funds", fr: "Transférer les fonds" },
  'pay.phase1.body': {
    en: "Send payment via MonCash or NatCash to our official accounts.",
    fr: "Envoyez le paiement via MonCash ou NatCash à nos comptes officiels.",

  },
  'pay.phase2.title': { en: "Verify Receipt", fr: "Confirmer la réception" },
  'pay.phase2.body': {
    en: "Send a screenshot to WhatsApp: +509 35446969 or email us.",
    fr: "Envoyez une capture d'écran sur WhatsApp : +509 35446969 ou par email.",

  },
  'pay.phase3.title': { en: "Lock in Window", fr: "Réserver la fenêtre" },
  'pay.phase3.body': {
    en: "Once verified, your project is officially queued in our production calendar.",
    fr: "Une fois confirmé, votre projet est officiellement dans notre calendrier de production.",

  },

  // work
  'work.kicker': { en: "Portfolio", fr: "Portfolio" },
  'work.title': { en: "Things I've built", fr: "Ce que j'ai construit" },
  'work.introTitle': { en: "Things we've built", fr: "Ce que nous avons bâti" },
  'work.project.maurair.type': { en: "Broadcast Automation", fr: "Automatisation de diffusion" },
  'work.project.maurair.desc': {
    en: "Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.",
    fr: "Application de bureau pour l'enregistrement automatique des diffusions, le renommage et la surveillance de dossiers. Conçue pour les opérateurs qui ont besoin d'un flux de capture sans friction.",

  },
  'work.project.maurair.stack.folderWatcher': { en: "Folder Watcher", fr: "Surveillance de dossiers" },
  'work.project.maurair.stack.trayUi': { en: "Tray UI", fr: "Interface de la barre système" },
  'work.project.maurtransfer.type': { en: "File Transfer Platform", fr: "Plateforme de transfert de fichiers" },
  'work.project.maurtransfer.desc': {
    en: "A file-transfer platform combined with format conversion, hosted on Cloudflare R2. It offers presigned delivery and a polished interface.",
    fr: "Une plateforme de transfert de fichiers avec conversion de formats, hébergée sur Cloudflare R2. Elle propose une livraison par liens pré-signés et une interface soignée.",

  },
  'work.project.maurtransfer.stack.conversionApi': { en: "Conversion API", fr: "API de conversion" },
  'work.project.maurtransfer.stack.presignedUrls': { en: "Presigned URLs", fr: "URL pré-signées" },
  'work.project.victoria.type': { en: "Author Website", fr: "Site web d'autrice" },
  'work.project.victoria.desc': {
    en: "Full-stack author platform with a three-theme visual system, authenticated dashboard, and long-form publishing.",
    fr: "Plateforme complète pour autrice, avec trois thèmes visuels, un tableau de bord sécurisé et la publication de textes longs.",

  },
  'work.project.mccee.type': { en: "Institution Website", fr: "Site web institutionnel" },
  'work.project.mccee.desc': {
    en: "Luxury editorial website for an entrepreneurship institution, with twelve program modules, a custom CMS, and multilingual architecture.",
    fr: "Site éditorial haut de gamme pour un institut d'entrepreneuriat, avec douze modules de programme, un CMS personnalisé et une architecture multilingue.",

  },
  'work.project.mccee.stack.programModules': { en: "12 Program Modules", fr: "12 modules de programme" },
  'work.project.mccee.stack.customCms': { en: "Custom CMS", fr: "CMS personnalisé" },
  'work.project.mccee.stack.multilingual': { en: "Multilingual", fr: "Multilingue" },
  'work.project.maurmarket.type': { en: "Marketplace Platform", fr: "Plateforme de vente en ligne" },
  'work.project.maurmarket.desc': {
    en: "Haitian marketplace with MonCash and NatCash payment integration, listings, contact tools, and local payment flows.",
    fr: "Place de marché haïtienne intégrant les paiements MonCash et NatCash, les annonces, les outils de contact et les paiements locaux.",

  },
  'work.teaser': {
    en: "A growing record of shipped platforms, tools, and identities.",
    fr: "Un bilan croissant de plateformes, d'outils et d'identités livrés.",

  },
  'work.viewAll': { en: "View all work", fr: "Voir tous les travaux" },
  'work.caseStudy': { en: "View case study", fr: "Voir l'étude de cas" },
  'work.tag.mccee': {
    en: "Editorial institution website",
    fr: "Site institutionnel éditorial",

  },
  'work.tag.maurair': {
    en: "Full-stack booking platform",
    fr: "Plateforme de réservation",

  },
  'work.tag.mauricelle': { en: "Brand identity & web", fr: "Identité de marque & web" },

  // cta
  'cta.kicker': { en: "Ready?", fr: "Prêt ?" },
  'cta.title': { en: "Let's build something.", fr: "Construisons quelque chose." },
  'cta.body': {
    en: "Describe your idea — then choose how to reach me.",
    fr: "Décrivez votre idée — puis choisissez comment me contacter.",

  },
  'cta.form.channel': { en: "Form & Email", fr: "Formulaire & Email" },
  'cta.form.title': { en: "Contact Form", fr: "Formulaire de contact" },
  'cta.form.desc': {
    en: "Describe your project — scope, timeline, budget.",
    fr: "Décrivez votre projet — périmètre, calendrier, budget.",

  },
  'cta.form.open': { en: "Open portal", fr: "Ouvrir le portail" },
  'cta.wa.channel': { en: "Instant Message", fr: "Message instantané" },
  'cta.wa.title': { en: "WhatsApp", fr: "WhatsApp" },
  'cta.wa.desc': {
    en: "Fast reply. Opens with your message pre-filled.",
    fr: "Réponse rapide. S'ouvre avec votre message pré-rempli.",

  },
  'cta.wa.open': { en: "Open chat", fr: "Ouvrir le chat" },
  'cta.social.label': { en: "or find me on", fr: "ou retrouvez-moi sur" },

  // footer
  'footer.blurb': {
    en: "Portfolio-first digital services. Clear offers, clean execution, fast turnaround.",
    fr: "Services numériques axés sur le portfolio. Offres claires, exécution nette, délais rapides.",

  },
  'footer.nav.title': { en: "Navigate", fr: "Navigation" },
  'footer.legal.title': { en: "Legal", fr: "Légal" },
  'footer.legal.privacy': { en: "Privacy", fr: "Confidentialité" },
  'footer.legal.terms': { en: "Terms", fr: "Conditions" },
  'footer.social.title': { en: "Social", fr: "Réseaux" },
  'footer.copy': {
    en: "© 2026 Maurinex · Delmas, Haiti · All rights reserved.",
    fr: "© 2026 Maurinex · Delmas, Haïti · Tous droits réservés.",

  },

  // contact
  'contact.kicker': { en: "Ready?", fr: "Prêt ?" },
  'contact.title': { en: "Let's build something.", fr: "Construisons quelque chose." },
  'contact.business.title': { en: "Business enquiries", fr: "Demandes commerciales" },
  'contact.social.title': { en: "Follow Maurinex", fr: "Suivre Maurinex" },
  'contact.whatsapp.business': { en: "WhatsApp Business", fr: "WhatsApp Business" },
  'contact.body': {
    en: "Describe your idea — then choose how to send it.",
    fr: "Décrivez votre idée — puis choisissez comment l'envoyer.",

  },
  'contact.sent.title': { en: "Message received.", fr: "Message reçu." },
  'contact.sent.sub': {
    en: "We'll get back to you within 24 hours.",
    fr: "Nous vous répondrons sous 24 heures.",

  },
  'contact.field.name': { en: "Name", fr: "Nom" },
  'contact.field.email': { en: "Email", fr: "Email" },
  'contact.field.phone': { en: "Phone", fr: "Téléphone" },
  'contact.field.service': { en: "Service", fr: "Service" },
  'contact.field.message': { en: "Message", fr: "Message" },
  'contact.placeholder.name': { en: "Name", fr: "Nom" },
  'contact.placeholder.email': { en: "hello@example.com", fr: "bonjour@exemple.com" },
  'contact.placeholder.phone': { en: "+1 (555) 555-5555", fr: "+33 6 12 34 56 78" },
  'contact.placeholder.message': {
    en: "Describe your idea — scope, timeline, budget…",
    fr: "Décrivez votre idée — périmètre, calendrier, budget…",

  },
  'contact.service.placeholder': { en: "Select a service…", fr: "Choisir un service…" },
  'contact.service.web': { en: "Web & Identity", fr: "Web & Identité" },
  'contact.service.video': { en: "Video Editing", fr: "Montage Vidéo" },
  'contact.service.stream': { en: "Streaming Setup", fr: "Configuration Stream" },
  'contact.service.tech': { en: "Tech Support", fr: "Support Technique" },
  'contact.service.other': { en: "Other", fr: "Autre" },
  'contact.send.divider.typing': { en: "send via", fr: "envoyer via" },
  'contact.send.divider.idle': { en: "or find me on", fr: "ou retrouvez-moi sur" },
  'contact.send.email': { en: "Send via Email", fr: "Envoyer par Email" },
  'contact.send.sending': { en: "Sending…", fr: "Envoi en cours…" },
  'contact.send.whatsapp': { en: "Send via WhatsApp", fr: "Envoyer via WhatsApp" },
  'contact.request.services': { en: "Choose the services you need", fr: "Choisissez les services dont vous avez besoin" },
  'contact.request.channel': { en: "Send your request with", fr: "Envoyer votre demande avec" },
  'contact.request.email': { en: "Email", fr: "Email" },
  'contact.request.whatsapp': { en: "WhatsApp", fr: "WhatsApp" },
  'contact.request.prepare': { en: "Prepare message", fr: "Préparer le message" },
  'contact.request.chooseThis': { en: "Request this service", fr: "Demander ce service" },
  'contact.request.subject': { en: "Maurinex service inquiry", fr: "Demande de service Maurinex" },
  'contact.request.and': { en: "and", fr: "et" },
  'contact.request.need': { en: "What do you need?", fr: "Quel est votre besoin ?" },
  'contact.request.intent.options': { en: "Discuss service options", fr: "Discuter des options" },
  'contact.request.intent.pricing': { en: "Ask about pricing", fr: "Demander les tarifs" },
  'contact.request.intent.tier': { en: "Ask about a tier", fr: "Demander des détails sur une offre" },
  'contact.request.intent.guidance': { en: "Help me choose", fr: "M'aider à choisir" },
  'contact.request.tier': { en: "Which tier?", fr: "Quelle offre ?" },
  'contact.request.tier.any': { en: "Compare the available tiers", fr: "Comparer les offres disponibles" },
  'contact.request.note': { en: "Add a note (optional)", fr: "Ajouter une précision (facultatif)" },
  'contact.request.note.placeholder': {
    en: "Goals, timeline, or anything else we should know…",
    fr: "Objectif, délai ou toute autre précision utile…",
  },
  'contact.request.message.options': {
    en: "Hello Maurinex, I'm interested in {services}. Could you share the available options and next steps?\n\n{note}",
    fr: "Bonjour Maurinex, je souhaite en savoir plus sur {services}. Pourriez-vous me présenter les options disponibles et les prochaines étapes ?\n\n{note}",
  },
  'contact.request.message.pricing': {
    en: "Hello Maurinex, could you share your current pricing and what is included for {services}?\n\n{note}",
    fr: "Bonjour Maurinex, pourriez-vous m'indiquer vos tarifs actuels et ce qui est inclus pour {services} ?\n\n{note}",
  },
  'contact.request.message.tier': {
    en: "Hello Maurinex, I'd like details about {tier} for {services}, including pricing and what is included.\n\n{note}",
    fr: "Bonjour Maurinex, j'aimerais en savoir plus sur {tier} pour {services}, notamment les tarifs et les prestations incluses.\n\n{note}",
  },
  'contact.request.message.tierCompare': {
    en: "Hello Maurinex, could you explain the available tiers for {services}, including pricing and what each includes?\n\n{note}",
    fr: "Bonjour Maurinex, pourriez-vous m'expliquer les offres disponibles pour {services}, avec leurs tarifs et prestations incluses ?\n\n{note}",
  },
  'contact.request.message.guidance': {
    en: "Hello Maurinex, I'm considering {services}. Could you help me choose the service and tier that best fit my needs?\n\n{note}",
    fr: "Bonjour Maurinex, j'envisage {services}. Pourriez-vous m'aider à choisir le service et l'offre les mieux adaptés à mes besoins ?\n\n{note}",
  },

  // legal
  'legal.privacy.kicker': { en: "Legal · Privacy", fr: "Légal · Confidentialité" },
  'legal.privacy.title': { en: "Privacy Policy", fr: "Politique de confidentialité" },
  'legal.terms.kicker': { en: "Legal · Terms", fr: "Légal · Conditions" },
  'legal.terms.title': { en: "Terms of Service", fr: "Conditions Générales" },
  'legal.updated': {
    en: "Last updated: April 2026",
    fr: "Dernière mise à jour : Avril 2026",

  },
  'legal.also.terms': {
    en: "Also read our Terms →",
    fr: "Lire aussi nos Conditions →",

  },
  'legal.also.privacy': {
    en: "Also read our Privacy Policy →",
    fr: "Lire aussi notre Politique →",

  },

  // workpage
  'workpage.eyebrow': { en: "Selected Work", fr: "Travaux Sélectionnés" },
  'workpage.title': { en: "Things\nI've built.", fr: "Ce que\nj'ai construit." },
  'workpage.subtitle': {
    en: "A growing record of shipped platforms, tools, and identities — each one handled end-to-end.",
    fr: "Un bilan croissant de plateformes, d'outils et d'identités livrés — chacun géré de bout en bout.",

  },
  'workpage.stat.projects': { en: "Projects", fr: "Projets" },
  'workpage.stat.years': { en: "Years Active", fr: "Années actif" },
  'workpage.stat.access': { en: "Direct Access", fr: "Accès Direct" },
  'workpage.more': { en: "More work shipping soon.", fr: "Plus de travaux bientôt." },
  'workpage.start': { en: "Start a project →", fr: "Démarrer un projet →" },
};
