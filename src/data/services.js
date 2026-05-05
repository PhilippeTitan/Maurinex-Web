import WebDevImg from '../assets/img/services/Web Development.webp';
import VideoEditImg from '../assets/img/services/Video Editing.webp';
import BrandImg from '../assets/img/services/Brand & Identity.jpeg';
import StreamImg from '../assets/img/services/Streaming Setup.webp';
import TechImg from '../assets/img/services/Tech Support.webp';
import MeImg from '../assets/img/services/Me.webp';

export const SERVICES = [
  {
    id: 'web',
    icon: '⬡',
    title: 'Web & Identity',
    tagline: 'Built together. Looks like it.',
    image: WebDevImg,
    tiers: [
      {
        name: 'Brand Only',
        price: 'Starter',
        priceRange: '$80 – $200',
        desc: 'You need an identity. No site yet.',
        features: [
          'Brand naming options tailored to your vision',
          'Logo design + variants',
          'Color palette (HEX/RGB/CMYK)',
          'Typography selection and hierarchy',
          'Instagram, TikTok, Facebook — created and linked to your email & WhatsApp',
        ],
      },
      {
        name: 'Web + Identity',
        price: 'Starter Bundle',
        priceRange: '$350 – $600',
        desc: 'Brand and site built together from zero.',
        inheritLabel: 'Everything in Brand Only',
        features: [
          'Static landing page built around your identity',
          'Mobile-responsive design',
          'Clean UI/UX',
          'Contact integration',
          'Lightweight backend',
        ],
        highlight: true,
      },
      {
        name: 'Full Platform',
        price: 'Premium',
        priceRange: '$1,000 – $3,000+',
        desc: 'A complete brand ecosystem and a site that actually does something.',
        phoenix: true,
        inheritLabel: 'Everything in Web + Identity',
        features: [
          'YouTube, Twitch, X — setup + linked',
          'Auto DMs configured all platforms',
          'Banner templates — all formats',
          'User authentication + accounts',
          'Dynamic content + data storage',
          'Product store + payment processing',
          'Brand PDF — guidelines + tech handoff',
        ],
      },
    ],
  },
  {
    id: 'video',
    icon: '◈',
    title: 'Video Editing',
    tagline: 'Cuts that hold attention.',
    image: VideoEditImg,
    tiers: [
      {
        name: 'Starter Pack',
        price: 'Starter',
        priceRange: '$150 – $400',
        desc: 'Clean edit for straightforward content.',
        features: [
          'Footage selection and organization',
          'Single camera edit',
          'Color grading and correction',
          'Audio cleanup and leveling',
          'Basic titles and lower thirds',
          'Single format export (16:9)',
        ],
      },
      {
        name: 'Premium Pack',
        price: 'Premium',
        priceRange: '$400 – $900',
        desc: 'Full production for brand-facing content.',
        features: [
          'Everything in Starter Pack',
          'Multi-camera synchronization',
          'Custom motion graphics and animated elements',
          'Advanced sound design and SFX',
          'Multi-format export (16:9, 9:16, 1:1)',
          'Pacing and retention optimization',
          'Branded PDF — full project breakdown + delivery notes',
        ],
        highlight: true,
      },
    ],
  },
  {
    id: 'stream',
    icon: '◉',
    title: 'Streaming Setup',
    tagline: 'Go live without the guesswork.',
    image: StreamImg,
    tiers: [
      {
        name: 'Solo Stream',
        price: 'Starter',
        priceRange: '$140 – $180',
        desc: 'One person, one setup, go live across all platforms.',
        features: [
          'Gear assessment and setup evaluation',
          'OBS installation and configuration',
          'Camera and audio signal calibration',
          'Live platform connection (YouTube, Twitch, Facebook, etc.)',
          'Full signal routing — mic, cam, audio, PC all working together',
        ],
      },
      {
        name: 'Full Broadcast',
        price: 'Premium',
        priceRange: '$300 – $500',
        desc: 'Full show infrastructure for 2+ creators.',
        features: [
          'Everything in Solo Stream',
          'Multi-camera and microphone routing',
          'Co-host signal configuration',
          'Scene design and switching logic',
          'MaurAIR integration — auto recording, file renaming, organized by name/date/time',
          'Branded PDF — full setup documentation + tips to level up',
        ],
        highlight: true,
      },
    ],
  },
  {
    id: 'tech',
    icon: '⬢',
    title: 'Tech Support',
    tagline: 'Systems that stay running.',
    image: TechImg,
    tiers: [
      {
        name: 'Full System Checkup',
        price: 'Premium',
        priceRange: '$100 – $200',
        desc: 'Hardware assessment + software optimization, all in one.',
        features: [
          'Hardware health assessment — CPU, RAM, GPU, battery, storage',
          'Driver and OS updates',
          'Bloatware removal and app cleanup',
          'Right apps installed for your workflow',
          'Browser and software optimization',
          'Quality of life improvements',
          'Branded PDF — full hardware report + software changes + recommendations',
          '1 free remote follow-up session included',
        ],
        highlight: true,
      },
    ],
  },
];
