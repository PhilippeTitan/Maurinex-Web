// Company facts gathered from the live site (App.jsx, ContactPage.jsx, i18n.jsx).
// Strings here are canonical brand/contact data, not marketing copy that changes
// per language — translated prose stays in packages/i18n.

export const COMPANY = {
  name: 'Maurinex',
  founder: 'Melchisedek Philippe Maurice',
  roleKey: 'about.role',          // translated string lives in i18n
  locationKey: 'about.location',  // translated string lives in i18n
  est: 'Est. 2023',
  timezone: 'America/Port-au-Prince',
  email: 'maurinexus.contact@gmail.com',
  whatsapp: {
    display: '+509 46 05 6792',
    number: '50946056792',
    url: 'https://wa.me/50946056792',
  },
  social: {
    // NOTE: the live site links Instagram to href="#" — no real profile URL exists yet.
    instagram: { handle: '@maurinex', url: null },
    facebook: {
      handle: 'Maurinex',
      url: 'https://www.facebook.com/profile.php?id=61586755045304',
    },
  },
};

// NOTE(owner): the live site is inconsistent — the home page shows "3" years while
// the work page shows "2". These are recorded as-is; do not silently pick one.
export const COMPANY_STATS = {
  home: { projects: '10+', years: '3', access: '1:1' },
  work: { projects: 'dynamic', years: '2', access: '1:1' },
};
