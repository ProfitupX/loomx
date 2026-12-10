export const UPI_CONFIG = {
  upiId: '8015078755@paytm',
  merchantName: 'Loomx Smartwear',
  currency: 'INR',
};

export const PRODUCT = {
  brand: 'Loomx®',
  name: 'Loomx® Spotify Smart Tee',
  edition: '240 GSM Oversized Smartwear',
  subtitle: 'Tap any phone on the tee to play your Spotify song with your favorite people.',
  offerPrice: 999,
  realPrice: 1199,
  discountPercent: 17,
  rating: 4.9,
  reviewCount: 1428,
  fabric: '240 GSM Heavyweight French Terry Cotton',
  fit: 'Oversized Drop-Shoulder Unisex Fit',
  images: [
    {
      id: 'look-1',
      src: '/images/tee-back.png',
      label: 'Back Print Look',
      caption: 'Retro Spotify Player Print • 240 GSM Cotton',
    },
    {
      id: 'look-2',
      src: '/images/tee-front.png',
      label: 'Side Fit Look',
      caption: 'Relaxed Oversized Fit • Unisex Smartwear',
    },
  ],
};

export const BUNDLES = [
  {
    id: 'solo',
    name: 'Single Tee',
    qty: 1,
    badge: 'Most Bought',
    tagline: '1 Smart Tee with your chosen Spotify song',
    price: 999,
    compareAt: 1199,
    advance: 499.5,
    cod: 499.5,
    saveText: 'Save ₹200',
  },
  {
    id: 'duo',
    name: 'Couple / Bestie Pack',
    qty: 2,
    badge: '2 Tees',
    tagline: '2 Smart Tees synced to the same song',
    price: 1898,
    compareAt: 2398,
    advance: 949,
    cod: 949,
    saveText: 'Save ₹500',
    highlight: true,
  },
  {
    id: 'squad',
    name: 'Friends Pack',
    qty: 3,
    badge: 'Best Value',
    tagline: '3 Smart Tees with your group playlist',
    price: 2697,
    compareAt: 3597,
    advance: 1348.5,
    cod: 1348.5,
    saveText: 'Save ₹900',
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
    id: 'kanimaa',
    title: 'Kanimaa (Retro)',
    artist: 'Santhosh Narayanan',
    duration: '3:42',
    mood: 'Couple Vibe',
    accent: '#1ED760',
    spotifyUrl: 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
    dedicationPlaceholder: 'For my favorite person — tap to play Kanimaa.',
  },
  {
    id: 'manasilaayo',
    title: 'Manasilaayo (Vettaiyan)',
    artist: 'Anirudh Ravichander',
    duration: '3:55',
    mood: 'Tamil Trending',
    accent: '#B8FF2C',
    spotifyUrl: 'https://open.spotify.com/search/Manasilaayo%20Anirudh',
    dedicationPlaceholder: 'Full vibe mode with the crew!',
  },
  {
    id: 'nee-kavithaigala',
    title: 'Nee Kavithaigala',
    artist: 'Pradeep Kumar • Dhibu Ninan Thomas',
    duration: '4:10',
    mood: 'Love Song',
    accent: '#7C3AED',
    spotifyUrl: 'https://open.spotify.com/search/Nee%20Kavithaigala',
    dedicationPlaceholder: 'Tap whenever you miss me.',
  },
  {
    id: 'custom-link',
    title: 'Your Own Spotify Song',
    artist: 'Paste any Tamil / English song link',
    duration: '∞',
    mood: 'Custom Song',
    accent: '#FF5A36',
    spotifyUrl: '',
    dedicationPlaceholder: 'Paste any Spotify song or playlist link below.',
  },
];

export const RECENT_ORDERS = [
  { name: 'Karthik M.', city: 'Chennai', pack: 'Couple / Bestie Pack (2 Tees)', ago: '2 mins ago', song: 'Kanimaa (Retro)' },
  { name: 'Priya & Arjun', city: 'Coimbatore', pack: 'Couple / Bestie Pack (2 Tees)', ago: '5 mins ago', song: 'Nee Kavithaigala' },
  { name: 'Vikram S.', city: 'Madurai', pack: 'Single Tee (Size L)', ago: '8 mins ago', song: 'Manasilaayo' },
  { name: 'Divya R.', city: 'Bengaluru', pack: 'Friends Pack (3 Tees)', ago: '12 mins ago', song: 'Anirudh Tamil Mix' },
  { name: 'Sanjay K.', city: 'Trichy', pack: 'Single Tee (Size XL)', ago: '15 mins ago', song: 'Vazhithunaiye' },
];

export const REVIEWS = [
  {
    name: 'Meera & Siddharth',
    city: 'Chennai',
    tag: 'Couple Pack',
    rating: 5,
    quote:
      'Gifted the second tee on his birthday. He tapped his phone on the tee and Kanimaa started playing on Spotify right away. Best gift ever!',
    track: 'Song: Kanimaa (Retro)',
  },
  {
    name: 'Karthik Raj',
    city: 'Coimbatore',
    tag: 'Single Tee',
    rating: 5,
    quote:
      '240 GSM cotton feels super soft and thick for daily wear. Washed it twice already and the tap-to-play song still opens in one second.',
    track: 'Song: Manasilaayo',
  },
  {
    name: 'Ananya Verma',
    city: 'Bengaluru',
    tag: 'Friends Pack',
    rating: 5,
    quote:
      'Paying 50% by UPI and 50% Cash on Delivery made ordering super easy. Uploaded the screenshot, got confirmation right away, and delivered in 4 days.',
    track: 'Song: Nee Kavithaigala',
  },
];

export const FAQS = [
  {
    q: 'How does the Loomx® Smart Tee play a song on a phone?',
    a: 'Hold the top or back of any iPhone or Android phone near the tee for 1 second. Your selected Spotify song or playlist opens right away on screen—no extra app or battery needed.',
  },
  {
    q: 'Can I choose my own Tamil or favorite Spotify song?',
    a: 'Yes! Pick any trending song preset or paste your own Spotify song or playlist link on this page. It comes pre-linked before shipping, and you can also change it anytime.',
  },
  {
    q: 'How does 50% Advance UPI + 50% Cash on Delivery work?',
    a: 'Pay just 50% now using any UPI app (GPay, PhonePe, or Paytm) and upload the payment screenshot to confirm your order. Pay the remaining 50% in cash when the tee reaches your home.',
  },
  {
    q: 'Can I wash this t-shirt normally?',
    a: 'Yes, 100% wash-safe and sweat-proof. Wash inside-out in cold water and do not iron directly on the back print.',
  },
  {
    q: 'What is the cloth quality and fit?',
    a: 'Made with 240 GSM 100% combed French Terry cotton in a relaxed, oversized unisex fit—breathable, heavy, and comfortable for everyday wear.',
  },
];
