// ─────────────────────────────────────────────────────────────────────────────
// SERVICE COPY — single source of truth for customer-facing service text.
//
// English is the canonical business copy and is reproduced verbatim from the
// service catalogue. FR must preserve every price, limit, duration,
// revision count and billing basis exactly — see the conditions register in
// docs/architecture/PHASE-C-CHECKLIST.md.
//
// Key shape:
//   svc.<serviceId>.title|tagline
//   svc.<serviceId>.tier<n>.name|price|desc|inherit|f.<k>
//
// Do not add a locale-shortcut. A missing locale is a build error.
// ─────────────────────────────────────────────────────────────────────────────

export const SERVICE_STRINGS = {

  // svc.web
  'svc.web.title': { en: "Web & Identity", fr: "Web & Identité" },
  'svc.web.tagline': {
    en: "Built to reflect your identity",
    fr: "Construit ensemble. Ça se voit.",

  },
  'svc.web.tier1.name': { en: "Brand Foundation", fr: "Fondation de marque" },
  'svc.web.tier1.desc': {
    en: "Start Building Your Brand",
    fr: "Commencez à construire votre marque",

  },
  'svc.web.tier1.price': { en: "Starter", fr: "Démarrage" },
  'svc.web.tier1.f.1': {
    en: "Brand naming options tailored to your vision",
    fr: "Options de nommage de marque adaptées à votre vision",

  },
  'svc.web.tier1.f.2': {
    en: "Logo design + variants",
    fr: "Conception de logo + variantes",

  },
  'svc.web.tier1.f.3': {
    en: "Color palette (HEX/RGB/CMYK)",
    fr: "Palette de couleurs (HEX/RGB/CMJN)",

  },
  'svc.web.tier1.f.4': {
    en: "Typography selection and hierarchy",
    fr: "Sélection et hiérarchie typographique",

  },
  'svc.web.tier1.f.5': {
    en: "Instagram, TikTok, Facebook — created and linked to your email & WhatsApp",
    fr: "Instagram, TikTok, Facebook — créés et reliés à votre email & WhatsApp",

  },
  'svc.web.tier2.name': { en: "Web + Identity", fr: "Web + Identité" },
  'svc.web.tier2.desc': {
    en: "Take Your Brand to the Next Level.",
    fr: "Portez votre marque au niveau supérieur.",

  },
  'svc.web.tier2.inherit': {
    en: "Everything in Brand Foundation",
    fr: "Tout ce qui est dans la Fondation de marque",

  },
  'svc.web.tier2.price': { en: "Starter Bundle", fr: "Formule de démarrage" },
  'svc.web.tier2.f.1': {
    en: "Static landing page built around your identity",
    fr: "Page de destination statique construite autour de votre identité",

  },
  'svc.web.tier2.f.2': { en: "Mobile-responsive design", fr: "Design mobile responsive" },
  'svc.web.tier2.f.3': {
    en: "Clean UI/UX",
    fr: "Interface claire et expérience utilisateur fluide",

  },
  'svc.web.tier2.f.4': { en: "Contact integration", fr: "Intégration de contact" },
  'svc.web.tier2.f.5': { en: "Lightweight backend", fr: "Backend léger" },
  'svc.web.tier3.name': { en: "Full Platform", fr: "Plateforme complète" },
  'svc.web.tier3.desc': {
    en: "Your brand, Handled. Everything, Represented.",
    fr: "Votre marque, gérée. Tout, représenté.",

  },
  'svc.web.tier3.inherit': {
    en: "Everything in Web + Identity",
    fr: "Tout ce qui est dans Web + Identité",

  },
  'svc.web.tier3.price': { en: "Premium", fr: "Premium" },
  'svc.web.tier3.f.1': { en: "Maurinex Site Management", fr: "Gestion de site Maurinex" },
  'svc.web.tier3.f.2': {
    en: "Auto DMs configured all platforms",
    fr: "DM automatiques configurés sur toutes les plateformes",

  },
  'svc.web.tier3.f.3': {
    en: "Banner templates — all formats",
    fr: "Modèles de bannière — tous formats",

  },
  'svc.web.tier3.f.4': {
    en: "User authentication + accounts",
    fr: "Authentification utilisateur + comptes",

  },
  'svc.web.tier3.f.5': {
    en: "Dynamic content + data storage",
    fr: "Contenu dynamique + stockage de données",

  },
  'svc.web.tier3.f.6': {
    en: "Product store + payment processing",
    fr: "Boutique produit + traitement des paiements",

  },
  'svc.web.tier3.f.7': {
    en: "Brand PDF — guidelines + tech handoff",
    fr: "PDF de marque — directives + transfert technique",

  },
  'svc.web.tier3.f.8': {
    en: "YouTube, Twitch, X — setup + linked",
    fr: "YouTube, Twitch, X — configurés et liés",

  },

  // svc.video
  'svc.video.title': { en: "Video Editing", fr: "Montage Vidéo" },
  'svc.video.tagline': {
    en: "Cuts that hold attention.",
    fr: "Des coupes qui captent l'attention.",

  },
  'svc.video.tier1.name': { en: "Starter Pack", fr: "Pack de démarrage" },
  'svc.video.tier1.desc': {
    en: "Clean edit for straightforward content.",
    fr: "Montage propre pour un contenu simple.",

  },
  'svc.video.tier1.price': { en: "Starter", fr: "Démarrage" },
  'svc.video.tier1.f.1': {
    en: "Output: 30s – 5m edits | Source Footage: 10–15m limits",
    fr: "Sortie : montages de 30s à 5m | Source : 10–15m maximum",

  },
  'svc.video.tier1.f.2': {
    en: "Single-camera edit: Tight narrative pacing.",
    fr: "Montage caméra unique : rythme narratif serré.",

  },
  'svc.video.tier1.f.3': {
    en: "Color grading: Balanced skin tones and contrast.",
    fr: "Etalonnage des couleurs : tons équilibrés et contraste.",

  },
  'svc.video.tier1.f.4': {
    en: "Audio cleanup: Noise reduction and volume leveling.",
    fr: "Nettoyage audio : réduction du bruit et nivellement du volume.",

  },
  'svc.video.tier1.f.5': {
    en: "Basic titles: Minimal lower thirds and text.",
    fr: "Titres basiques : bas de page minimal et texte simple.",

  },
  'svc.video.tier1.f.6': {
    en: "Single format: Standard widescreen (16:9) export.",
    fr: "Format unique : export 16:9 standard.",

  },
  'svc.video.tier1.f.7': {
    en: "Extraction cap: Maximum 2 final edits per file.",
    fr: "Limite : maximum 2 montages finaux par fichier.",

  },
  'svc.video.tier1.f.8': {
    en: "Flat-rate billing: Based on footage processed, not used.",
    fr: "Facturation forfaitaire : selon les images traitées, pas utilisées.",

  },
  'svc.video.tier1.f.9': {
    en: "Revision window: 2 rounds of edits or swaps.",
    fr: "Deux cycles de révision ou remplacements inclus.",

  },
  'svc.video.tier2.name': { en: "Premium Pack", fr: "Pack Premium" },
  'svc.video.tier2.desc': {
    en: "Full production for brand-facing content.",
    fr: "Production complète pour du contenu orienté marque.",

  },
  'svc.video.tier2.inherit': {
    en: "Premium upgrades to all core editing features",
    fr: "Le premium améliore toutes les fonctions d’édition de base",

  },
  'svc.video.tier2.price': { en: "Premium", fr: "Premium" },
  'svc.video.tier2.f.1': {
    en: "Output: 10m – 30m edits | Source Footage: Uncapped limits",
    fr: "Sortie : montages de 10m à 30m | Source : limites illimitées",

  },
  'svc.video.tier2.f.2': {
    en: "Maurinex Editor for Hire Management",
    fr: "Gestion des éditeurs Maurinex pour location",

  },
  'svc.video.tier2.f.3': {
    en: "Production: Multi-cam synchronization with high-pacing retention cuts.",
    fr: "Production : synchronisation multi-caméras avec coupes à fort impact.",

  },
  'svc.video.tier2.f.4': {
    en: "Enhancements: Bespoke motion graphics, cinematic sound design, and SFX.",
    fr: "Améliorations : motion design sur mesure, son cinématographique et SFX.",

  },
  'svc.video.tier2.f.5': {
    en: "Delivery: Multi-format exports (16:9, 9:16, 1:1) and branded PDF vault.",
    fr: "Livraison : exports multi-format (16:9, 9:16, 1:1) et coffre PDF de marque.",

  },
  'svc.video.tier2.f.6': {
    en: "Adjustments: 3 rounds of creative revisions and segment swaps included.",
    fr: "Ajustements : 3 rondes de révisions créatives et changements de segment inclus.",

  },

  // svc.media-management
  'svc.media-management.title': { en: "MAURINEX MEDIA SETUP", fr: "MAURINEX MEDIA SETUP" },
  'svc.media-management.tagline': {
    en: "Architecting Your Digital Presence.",
    fr: "Architecture de votre présence numérique.",

  },
  'svc.media-management.tier1.name': { en: "Entry", fr: "Entrée" },
  'svc.media-management.tier1.desc': {
    en: "Lightweight media operations for ongoing live presence.",
    fr: "Opérations médias légères pour une présence live continue.",

  },
  'svc.media-management.tier1.price': { en: "Entry", fr: "Entrée" },
  'svc.media-management.tier1.f.1': { en: "Up to 2 streams/week", fr: "Jusqu’à 2 streams/semaine" },
  'svc.media-management.tier1.f.2': {
    en: "Remote live supervision",
    fr: "Supervision live à distance",

  },
  'svc.media-management.tier1.f.3': {
    en: "Full post-stream edited video",
    fr: "Vidéo complète éditée après stream",

  },
  'svc.media-management.tier1.f.4': { en: "Thumbnails per stream", fr: "Miniatures par stream" },
  'svc.media-management.tier1.f.5': {
    en: "Basic stream overlay setup",
    fr: "Configuration de superposition de stream basique",

  },
  'svc.media-management.tier2.name': { en: "Standard", fr: "Standard" },
  'svc.media-management.tier2.desc': {
    en: "Full-service stream management, multi-platform execution, and short-form distribution.",
    fr: "Gestion complète de stream, exécution multi-plateformes et distribution de courts formats.",

  },
  'svc.media-management.tier2.inherit': { en: "Everything in Entry", fr: "Tout ce qui est dans Entrée" },
  'svc.media-management.tier2.price': { en: "Standard", fr: "Standard" },
  'svc.media-management.tier2.f.1': {
    en: "Up to 4 streams/week managed live",
    fr: "Jusqu’à 4 streams/semaine en direct gérés",

  },
  'svc.media-management.tier2.f.2': {
    en: "Multi-platform streaming distribution",
    fr: "Distribution de streaming multi-plateformes",

  },
  'svc.media-management.tier2.f.3': {
    en: "3 high-retention short-form clips per stream (Reels/Shorts)",
    fr: "3 clips courts à haute rétention par stream (Reels/Shorts)",

  },
  'svc.media-management.tier2.f.4': {
    en: "Custom engineered thumbnails & broadcast graphics",
    fr: "Miniatures et graphiques de diffusion conçus sur mesure",

  },
  'svc.media-management.tier2.f.5': {
    en: "Complete feed scheduling & automated publishing (Buffer)",
    fr: "Planification complète et publication automatisée (Buffer)",

  },
  'svc.media-management.tier3.name': { en: "Advanced", fr: "Avancé" },
  'svc.media-management.tier3.desc': {
    en: "Maurinex For Hire — Your dedicated, end-to-end media department.",
    fr: "Maurinex à louer — votre département média dédié de bout en bout.",

  },
  'svc.media-management.tier3.inherit': {
    en: "Everything in Standard",
    fr: "Tout ce qui est dans Standard",

  },
  'svc.media-management.tier3.price': { en: "Advanced", fr: "Avancé" },
  'svc.media-management.tier3.f.1': {
    en: "Uncapped weekly streaming allocations",
    fr: "Allocations de streaming hebdomadaires illimitées",

  },
  'svc.media-management.tier3.f.2': {
    en: "Remote live supervision / On-set in-person production",
    fr: "Supervision live à distance / production en personne sur site",

  },
  'svc.media-management.tier3.f.3': {
    en: "Advanced multi-platform stream routing",
    fr: "Routage multi-plateformes avancé",

  },
  'svc.media-management.tier3.f.4': {
    en: "Complete post-stream master edits + infinite short-form cuts",
    fr: "Montages finaux post-stream + coupes courtes illimitées",

  },
  'svc.media-management.tier3.f.5': {
    en: "Full bespoke branding suite (overlays, intros, custom graphics)",
    fr: "Suite complète de branding sur mesure (overlays, intros, graphiques)",

  },
  'svc.media-management.tier3.f.6': {
    en: "3 Months MaurAIR License/Integration (Free Trial)",
    fr: "3 mois de licence/intégration MaurAIR (essai gratuit)",

  },
  'svc.media-management.tier3.f.7': {
    en: "Full 30-day content calendar strategy & automated publishing",
    fr: "Stratégie de calendrier de contenu de 30 jours + publication automatisée",

  },
  'svc.media-management.tier3.f.8': {
    en: "Priority 24/7 support & response times",
    fr: "Support prioritaire 24/7 et temps de réponse",

  },

  // svc.stream
  'svc.stream.title': { en: "Streaming Setup", fr: "Configuration Stream" },
  'svc.stream.tagline': {
    en: "Go live without the guesswork.",
    fr: "Diffusez sans les incertitudes.",

  },
  'svc.stream.tier1.name': { en: "Solo Stream", fr: "Flux solo" },
  'svc.stream.tier1.desc': {
    en: "One person, one setup, go live across all platforms.",
    fr: "Une personne, une configuration, diffusez sur toutes les plateformes.",

  },
  'svc.stream.tier1.price': { en: "Starter", fr: "Démarrage" },
  'svc.stream.tier1.f.1': {
    en: "Remote live supervision",
    fr: "Supervision live à distance",

  },
  'svc.stream.tier1.f.2': {
    en: "Gear assessment and setup evaluation",
    fr: "Évaluation de l’équipement et de la configuration",

  },
  'svc.stream.tier1.f.3': {
    en: "OBS/Wirecast installation and configuration",
    fr: "Installation et configuration OBS/Wirecast",

  },
  'svc.stream.tier1.f.4': {
    en: "Camera and audio signal calibration",
    fr: "Calibration du signal caméra et audio",

  },
  'svc.stream.tier1.f.5': {
    en: "Live platform connection (Restream)",
    fr: "Connexion plateforme live (Restream)",

  },
  'svc.stream.tier1.f.6': {
    en: "Full signal routing.",
    fr: "Routage complet du signal.",

  },
  'svc.stream.tier2.name': { en: "Full Broadcast", fr: "Diffusion complète" },
  'svc.stream.tier2.desc': {
    en: "Full show infrastructure for 2+ creators.",
    fr: "Infrastructure complète de spectacle pour 2+ créateurs.",

  },
  'svc.stream.tier2.inherit': {
    en: "Everything in Solo Stream",
    fr: "Tout ce qui est dans Flux solo",

  },
  'svc.stream.tier2.price': { en: "Premium", fr: "Premium" },
  'svc.stream.tier2.f.1': { en: "Weekly", fr: "Hebdomadaire" },
  'svc.stream.tier2.f.2': {
    en: "Maurinex Live Stream Management",
    fr: "Gestion de streaming en direct Maurinex",

  },
  'svc.stream.tier2.f.3': {
    en: "1 Month MaurAIR License/Integration (Free Trial)",
    fr: "Licence/Intégration MaurAIR 1 mois (essai gratuit)",

  },
  'svc.stream.tier2.f.4': {
    en: "Branded PDF: Secure digital vault for credentials, keys, assets, and MaurAIR data.",
    fr: "PDF de marque : coffre numérique sécurisé pour identifiants, clés, actifs et données MaurAIR.",

  },

  // svc.tech
  'svc.tech.title': { en: "Tech Support", fr: "Support Technique" },
  'svc.tech.tagline': {
    en: "Systems that stay running.",
    fr: "Des systèmes qui restent opérationnels.",

  },
  'svc.tech.tier1.name': { en: "Full System Checkup", fr: "Bilan complet du système" },
  'svc.tech.tier1.desc': {
    en: "Hardware assessment + software optimization. Scoped per issue — simple fixes billed lower, full assessments higher.",
    fr: "Évaluation du matériel + optimisation logicielle. Tarification selon le problème — réparations simples moins chères, évaluations complètes plus élevées.",

  },
  'svc.tech.tier1.price': { en: "Premium", fr: "Premium" },
  'svc.tech.tier1.f.1': {
    en: "Hardware health assessment — CPU, RAM, GPU, battery, storage",
    fr: "Évaluation de l’état du matériel — CPU, RAM, GPU, batterie, stockage",

  },
  'svc.tech.tier1.f.2': {
    en: "Driver and OS updates",
    fr: "Mises à jour des pilotes et du système d’exploitation",

  },
  'svc.tech.tier1.f.3': {
    en: "Bloatware removal and app cleanup",
    fr: "Suppression de bloatware et nettoyage des applications",

  },
  'svc.tech.tier1.f.4': {
    en: "Maurinex recommendations for your workflow",
    fr: "Recommandations Maurinex pour votre flux de travail",

  },
  'svc.tech.tier1.f.5': {
    en: "Browser and software optimization",
    fr: "Optimisation du navigateur et du logiciel",

  },
  'svc.tech.tier1.f.6': {
    en: "Quality of life improvements",
    fr: "Améliorations de la qualité de vie",

  },
  'svc.tech.tier1.f.7': {
    en: "Branded PDF — full hardware report + software changes + recommendations",
    fr: "PDF de marque — rapport complet sur le matériel + changements logiciels + recommandations",

  },
  'svc.tech.tier1.f.8': {
    en: "1 free remote follow-up session included",
    fr: "1 session de suivi à distance gratuite incluse",

  },
};
