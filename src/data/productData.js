export const UPI_CONFIG = {
  upiId: '8015078755@ptsbi',
  merchantName: 'LOOMX Smartwear',
  currency: 'INR',
};

export const PRODUCT = {
  brand: 'LOOMX',
  name: 'LOOMX // EDITION 01: PERSONA',
  edition: 'WEAR • CONNECT • EXPRESS.',
  subtitle:
    'Your wearable digital identity. Tap any smartphone to share your Instagram ID, portfolio, or any personal link in one second.',
  offerPrice: 599,
  realPrice: 999,
  discountPercent: 40,
  firstTenSpotsLeft: 7,
  rating: 4.9,
  reviewCount: 412,
  fabric: '',
  fit: 'Oversized Unisex Drop',
  images: [
    {
      id: 'relaxed-portrait',
      src: '/images/edition01/relaxed-portrait.png',
      label: 'Studio Fit Look',
      caption: 'LOOMX // EDITION 01: PERSONA Silhouette',
    },
    {
      id: 'cosmic-back',
      src: '/images/edition01/cosmic-back.png',
      label: 'Cosmic Back Print',
      caption: 'WEAR • CONNECT • EXPRESS Graphic Print',
    },
    {
      id: 'sleeve-patch',
      src: '/images/edition01/sleeve-patch.png',
      label: 'Tap Patch Detail',
      caption: 'One-Tap Smart Sleeve Badge',
    },
    {
      id: 'front-portrait',
      src: '/images/edition01/front-portrait.png',
      label: 'Front & Sleeve Badge',
      caption: 'LOOMX Chest Mark + Tap-to-Connect Patch',
    },
  ],
};

export const BUNDLES = [
  {
    id: 'solo',
    name: 'Single Tee',
    qty: 1,
    badge: '40% OFF • 1st 10',
    tagline: '1 Persona Edition Tee • Pay ₹299 advance + ₹300 COD',
    price: 599,
    compareAt: 999,
    advance: 299,
    cod: 300,
    saveText: '40% OFF (Save ₹400)',
  },
  {
    id: 'duo',
    name: 'Duo Pack',
    qty: 2,
    badge: '2 Tees • 43% OFF',
    tagline: '2 Persona Edition Tees • Link different profiles on each',
    price: 1148,
    compareAt: 1998,
    advance: 574,
    cod: 574,
    saveText: 'Save ₹850',
    highlight: true,
  },
  {
    id: 'squad',
    name: 'Crew Trio Pack',
    qty: 3,
    badge: '3 Tees • 45% OFF',
    tagline: '3 Persona Edition Tees for creators, friends & teams',
    price: 1647,
    compareAt: 2997,
    advance: 824,
    cod: 823,
    saveText: 'Save ₹1,350',
  },
];

export const SIZES = [
  { label: 'S', stock: 9 },
  { label: 'M', stock: 6 },
  { label: 'L', stock: 4, hot: true },
  { label: 'XL', stock: 3, hot: true },
  { label: 'XXL', stock: 7 },
];

export const SONG_PRESETS = [
  {
    id: 'insta',
    title: 'Instagram ID',
    artist: 'Instant Social Follow',
    duration: '1 Tap',
    mood: 'Instagram',
    accent: '#5E33B8',
    spotifyUrl: 'https://instagram.com/',
    dedicationPlaceholder: 'https://instagram.com/yourhandle',
  },
  {
    id: 'digital-id',
    title: 'Digital ID',
    artist: 'Profile, Bio & Contact',
    duration: '1 Tap',
    mood: 'Digital Identity',
    accent: '#D2F836',
    spotifyUrl: 'https://loomxshop.netlify.app/u/',
    dedicationPlaceholder: 'https://your-portfolio-or-link.com',
  },
  {
    id: 'custom-link',
    title: 'Any Custom Link',
    artist: 'Portfolio, WhatsApp or Socials',
    duration: '∞',
    mood: 'Custom Link',
    accent: '#141218',
    spotifyUrl: '',
    dedicationPlaceholder: 'Paste any Instagram, Digital ID, or profile URL',
  },
];

export const RECENT_ORDERS = [
  { name: 'Karthik M.', city: 'Chennai', pack: 'Single Tee (Size L)', ago: '2 mins ago', song: 'Instagram ID Connected' },
  { name: 'Priya & Arjun', city: 'Coimbatore', pack: 'Duo Pack (2 Tees)', ago: '5 mins ago', song: 'Digital ID + Links' },
  { name: 'Vikram S.', city: 'Madurai', pack: 'Single Tee (Size XL)', ago: '8 mins ago', song: 'Portfolio Auto-Open' },
  { name: 'Divya R.', city: 'Bengaluru', pack: 'Crew Trio Pack (3 Tees)', ago: '12 mins ago', song: 'Tap. Connect. Share.' },
  { name: 'Sanjay K.', city: 'Trichy', pack: 'Single Tee (Size M)', ago: '15 mins ago', song: 'Creator Profile Link' },
];

export const REVIEWS = [
  {
    name: 'Karthik Raj',
    city: 'Coimbatore',
    tag: 'Edition 01: Persona',
    rating: 5,
    quote:
      'Someone tapped the green sleeve badge at college and my Instagram ID opened straight up on their phone. Clean fit and super sharp back print.',
    track: 'Instagram Auto-Open',
  },
  {
    name: 'Meera & Siddharth',
    city: 'Chennai',
    tag: 'Duo Pack',
    rating: 5,
    quote:
      'Grabbed the ₹599 First-10 launch offer with just ₹299 advance UPI and paid ₹300 on delivery. Updating my Digital ID link takes 5 seconds.',
    track: 'Digital ID Card',
  },
  {
    name: 'Ananya Verma',
    city: 'Bengaluru',
    tag: 'Verified Drop',
    rating: 5,
    quote:
      'Way cooler than giving out paper business cards or spelling out your Instagram handle. One tap on the tee shares everything instantly.',
    track: 'WEAR • CONNECT • EXPRESS',
  },
];

export const FAQS = [
  {
    q: 'How does LOOMX // EDITION 01: PERSONA work?',
    a: 'Tap the top or back of any iPhone or Android smartphone onto the mint sleeve badge for 1 second. Your connected Instagram profile, Digital ID, or custom link opens immediately on their screen—no app needed.',
  },
  {
    q: 'What can I connect to my Persona Edition tee?',
    a: 'Anything you want—your Instagram ID, WhatsApp, portfolio, LinkedIn, Digital Contact Card, or custom URL. You can set your initial link during checkout or edit it anytime in My Tee.',
  },
  {
    q: 'How does the First 10 Customers ₹599 Offer + ₹299 Advance work?',
    a: 'The first 10 buyers get 40% OFF the regular ₹999 price—only ₹599 total. You pay just ₹299 advance now via UPI (uploading your screenshot) and pay the remaining ₹300 in cash at delivery.',
  },
  {
    q: 'Can I wash the tee normally without damaging the sleeve badge?',
    a: 'Yes! The smart sleeve unit is sealed, sweat-proof, and wash-safe with no battery or charging required. Simply wash inside-out in cold water.',
  },
];
