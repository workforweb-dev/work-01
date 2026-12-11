export interface ContactChannel {
  id: 'call' | 'whatsapp' | 'instagram-primary' | 'instagram-secondary';
  label: string;
  sublabel: string;
  href?: string;
  external?: boolean;
  disabled?: boolean;
}

export const CONTACT_INFO = {
  brandPrimary: 'Clickframe',
  brandStudio: 'Clipzo Studio',
  brandCollective: 'Krismatics X',
  phoneDisplay: '+91 91743 95148',
  phoneRaw: '+919174395148',
  whatsappNumber: '919174395148',
  telHref: 'tel:+919174395148',
  whatsappHref: 'https://wa.me/919174395148',
  instagramPrimaryHref: 'https://www.instagram.com/clipzo.studio__/',
  instagramPrimaryHandle: '@clipzo.studio__',
  instagramSecondaryHref: 'https://www.instagram.com/krismatics__?evlk=MWZiamI0eTZtNjk5cg==',
  instagramSecondaryHandle: '@krismatics__',
  locationHeadline: 'Bhopal, India',
  locationSubcopy: 'Serving startups and businesses across India.',
  regions: ['Bhopal', 'Indore', 'Pan-India'],
  copyright: '© 2026 Clipzo Studio × Krismatics. Designed by STARKEY',
} as const;

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: 'call',
    label: 'Call',
    sublabel: CONTACT_INFO.phoneDisplay,
    href: CONTACT_INFO.telHref,
    external: false,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    sublabel: 'Instant Chat',
    href: CONTACT_INFO.whatsappHref,
    external: true,
  },
  {
    id: 'instagram-primary',
    label: 'Instagram',
    sublabel: CONTACT_INFO.instagramPrimaryHandle,
    href: CONTACT_INFO.instagramPrimaryHref,
    external: true,
  },
  {
    id: 'instagram-secondary',
    label: 'Instagram',
    sublabel: CONTACT_INFO.instagramSecondaryHandle,
    href: CONTACT_INFO.instagramSecondaryHref,
    external: true,
    disabled: false,
  },
];
