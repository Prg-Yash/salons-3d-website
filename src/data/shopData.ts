export type ToolKind = 'clipper' | 'taper' | 'shears' | 'razor' | 'brush' | 'towel' | 'combo';

export interface ServiceItem {
  id: string;
  guard: string;
  name: string;
  description: string;
  durationMin: number;
  price: number;
  tool: ToolKind;
}

export interface BarberItem {
  id: string;
  number: string;
  name: string;
  specialty: string;
  shortSpecialty: string;
  years: number;
  languages: string;
  nextFree: string;
  image: string;
  imagePosition: string;
  bio: string;
}

export interface LookbookCut {
  id: string;
  title: string;
  price: number;
  barberId: string;
  barberName: string;
  serviceId: string;
  hoverBadge: 'HOVER · BACK' | 'HOVER · SIDE';
  image: string;
  imagePosition: string;
  backAngleNote: string;
  guardSpec: string;
  blendZone: string;
  holdWeeks: string;
}

export interface ClubTier {
  id: string;
  name: string;
  price: number;
  featured: boolean;
  badge?: string;
  perks: string[];
  monthlySavings: number;
  ctaLabel: string;
}

export interface ShelfProduct {
  id: string;
  name: string;
  size: string;
  price: number;
  description: string;
  kind: 'pomade' | 'oil' | 'tonic' | 'comb';
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  neighborhood: string;
  service: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SHOP_IMAGES = {
  barberFade: '/src/assets/images/barber_mirror_fade_1796905071863.jpg',
  barberScissors: '/src/assets/images/barber_mirror_scissors_1796905074020.jpg',
  lookSkinFade: '/src/assets/images/lookbook_skin_fade_1796905078594.jpg',
  lookCurlTaper: '/src/assets/images/lookbook_curl_taper_1796905078934.jpg',
  lookFrenchCrop: '/src/assets/images/lookbook_french_crop_1796905076301.jpg',
  lookBeardFade: '/src/assets/images/lookbook_beard_fade_1796905083080.jpg',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'skin-fade',
    guard: '#0',
    name: 'Skin fade',
    description: 'bald at the bottom, blended to any length on top',
    durationMin: 45,
    price: 55,
    tool: 'clipper',
  },
  {
    id: 'taper',
    guard: '#1',
    name: 'Taper',
    description: 'clean neckline and sideburns, length kept on the sides',
    durationMin: 40,
    price: 50,
    tool: 'taper',
  },
  {
    id: 'scissor-cut',
    guard: '#2',
    name: 'Scissor cut',
    description: 'all scissors, for longer hair that has to move',
    durationMin: 50,
    price: 60,
    tool: 'shears',
  },
  {
    id: 'line-up',
    guard: '#3',
    name: 'Line-up',
    description: 'straight-razor edges between cuts',
    durationMin: 20,
    price: 25,
    tool: 'razor',
  },
  {
    id: 'beard-sculpt',
    guard: '#4',
    name: 'Beard sculpt',
    description: 'shape, line and hot towel',
    durationMin: 25,
    price: 35,
    tool: 'brush',
  },
  {
    id: 'hot-towel-shave',
    guard: '#5',
    name: 'Hot-towel shave',
    description: 'two passes, warm lather, new straight razor',
    durationMin: 40,
    price: 50,
    tool: 'towel',
  },
  {
    id: 'cut-beard',
    guard: '#6',
    name: 'Cut + beard',
    description: 'any fade or scissor cut with full beard sculpt',
    durationMin: 65,
    price: 80,
    tool: 'combo',
  },
];

export const BARBERS: BarberItem[] = [
  {
    id: 'dre',
    number: '#1',
    name: 'Dre',
    specialty: 'FADES & TAPERS · 9 YEARS · ENGLISH',
    shortSpecialty: 'FADES & TAPERS · 9 YRS',
    years: 9,
    languages: 'ENGLISH',
    nextFree: 'TODAY, 2:40 PM',
    image: SHOP_IMAGES.barberFade,
    imagePosition: 'object-[32%_25%]',
    bio: 'Surgical zero-gap skin fades and crisp hard parts with seamless crown transitions.',
  },
  {
    id: 'malik',
    number: '#2',
    name: 'Malik',
    specialty: 'LINE-UPS & DESIGNS · 6 YEARS · ENGLISH, ARABIC',
    shortSpecialty: 'LINE-UPS & DESIGNS · 6 YRS',
    years: 6,
    languages: 'ENGLISH, ARABIC',
    nextFree: 'TODAY, 3:00 PM',
    image: SHOP_IMAGES.barberFade,
    imagePosition: 'object-[56%_32%]',
    bio: 'Razor-sharp temple geometry, natural curl tapers, and clean straight-blade edges.',
  },
  {
    id: 'tomas',
    number: '#3',
    name: 'Tomás',
    specialty: 'SCISSOR WORK · 10 YEARS · ENGLISH, SPANISH',
    shortSpecialty: 'SCISSOR WORK · 10 YRS',
    years: 10,
    languages: 'ENGLISH, SPANISH',
    nextFree: 'TODAY, 4:20 PM',
    image: SHOP_IMAGES.barberScissors,
    imagePosition: 'object-[58%_22%]',
    bio: 'Japanese convex shears, textured French crops, and natural flow that grows out clean.',
  },
  {
    id: 'yusuf',
    number: '#4',
    name: 'Yusuf',
    specialty: 'SHAVES & BEARDS · 11 YEARS · ENGLISH, TURKISH',
    shortSpecialty: 'SHAVES & BEARDS · 11 YRS',
    years: 11,
    languages: 'ENGLISH, TURKISH',
    nextFree: 'TODAY, 3:40 PM',
    image: SHOP_IMAGES.barberScissors,
    imagePosition: 'object-[42%_38%]',
    bio: 'Traditional two-pass hot-towel shaves, sculpted jawlines, and structured beard geometry.',
  },
];

export const LOOKBOOK_CUTS: LookbookCut[] = [
  {
    id: 'skin-fade-part',
    title: 'Skin fade + part',
    price: 55,
    barberId: 'dre',
    barberName: 'Dre',
    serviceId: 'skin-fade',
    hoverBadge: 'HOVER · BACK',
    image: SHOP_IMAGES.lookSkinFade,
    imagePosition: 'object-center',
    backAngleNote: 'Zero foil at occipital bone, razor-carved left hard part, tapered nape.',
    guardSpec: 'GUARD #0 → #2',
    blendZone: 'HIGH COMPRESSED BLEND',
    holdWeeks: 'HOLDS 2–3 WEEKS',
  },
  {
    id: 'curl-taper',
    title: 'Curl taper',
    price: 50,
    barberId: 'malik',
    barberName: 'Malik',
    serviceId: 'taper',
    hoverBadge: 'HOVER · BACK',
    image: SHOP_IMAGES.lookCurlTaper,
    imagePosition: 'object-center',
    backAngleNote: 'Natural weight kept through the parietal ridge with a crisp C-cup temple & nape taper.',
    guardSpec: 'GUARD #0.5 → #3',
    blendZone: 'LOW TEMPLE + NAPE',
    holdWeeks: 'HOLDS 3 WEEKS',
  },
  {
    id: 'french-crop',
    title: 'French crop',
    price: 60,
    barberId: 'tomas',
    barberName: 'Tomás',
    serviceId: 'scissor-cut',
    hoverBadge: 'HOVER · BACK',
    image: SHOP_IMAGES.lookFrenchCrop,
    imagePosition: 'object-center',
    backAngleNote: 'Point-cut matte texture on top, structured blunt fringe, clean scissor-over-comb back.',
    guardSpec: 'SHEARS + #1',
    blendZone: 'MID DROP TAPER',
    holdWeeks: 'HOLDS 4 WEEKS',
  },
  {
    id: 'buzz-lineup',
    title: 'Buzz + line-up',
    price: 40,
    barberId: 'malik',
    barberName: 'Malik',
    serviceId: 'line-up',
    hoverBadge: 'HOVER · BACK',
    image: SHOP_IMAGES.lookSkinFade,
    imagePosition: 'object-[50%_18%]',
    backAngleNote: 'Uniform #1.5 across the crown with fresh straight-razor hairline and clean squared nape.',
    guardSpec: 'GUARD #1.5',
    blendZone: 'RAZOR PERIMETER',
    holdWeeks: 'HOLDS 2 WEEKS',
  },
  {
    id: 'scissor-flow',
    title: 'Scissor flow',
    price: 60,
    barberId: 'tomas',
    barberName: 'Tomás',
    serviceId: 'scissor-cut',
    hoverBadge: 'HOVER · BACK',
    image: SHOP_IMAGES.lookFrenchCrop,
    imagePosition: 'object-[50%_15%]',
    backAngleNote: 'All-scissor layered graduation through the back and crown so longer hair falls naturally.',
    guardSpec: 'ALL SHEARS',
    blendZone: 'NATURAL TAPERED NAPE',
    holdWeeks: 'HOLDS 5–6 WEEKS',
  },
  {
    id: 'beard-sculpt-fade',
    title: 'Beard sculpt + fade',
    price: 80,
    barberId: 'yusuf',
    barberName: 'Yusuf',
    serviceId: 'cut-beard',
    hoverBadge: 'HOVER · SIDE',
    image: SHOP_IMAGES.lookBeardFade,
    imagePosition: 'object-center',
    backAngleNote: 'Sideburn fade melted directly into beard density, hot-towel cheek line and razor neck edge.',
    guardSpec: 'GUARD #0 → #4',
    blendZone: 'SIDEBURN TO CHEEK',
    holdWeeks: 'HOLDS 2–3 WEEKS',
  },
];

export const CLUB_TIERS: ClubTier[] = [
  {
    id: 'line-up-club',
    name: 'LINE-UP',
    price: 39,
    featured: false,
    perks: ['Two line-ups a month', '10% off any cut', 'Book 14 days ahead'],
    monthlySavings: 11,
    ctaLabel: 'Join',
  },
  {
    id: 'fade-club',
    name: 'FADE CLUB',
    price: 89,
    featured: true,
    badge: 'MOST BOOKED',
    perks: [
      'Two fades a month',
      'Unlimited line-ups',
      "Your barber's chair held every other Friday",
    ],
    monthlySavings: 35,
    ctaLabel: 'Join the club',
  },
  {
    id: 'every-week',
    name: 'EVERY WEEK',
    price: 159,
    featured: false,
    perks: [
      'A cut every week',
      'Beard sculpt included',
      'First pick of Saturday chairs',
    ],
    monthlySavings: 161,
    ctaLabel: 'Join',
  },
];

export const SHELF_PRODUCTS: ShelfProduct[] = [
  {
    id: 'matte-pomade',
    name: 'Matte pomade',
    size: '100 ML',
    price: 24,
    description: 'Kaolin clay and beeswax hold with zero shine. Washes out in one rinse.',
    kind: 'pomade',
  },
  {
    id: 'beard-oil',
    name: 'Beard oil',
    size: '30 ML',
    price: 28,
    description: 'Cold-pressed jojoba, argan, and cedarwood oil for soft, calm skin underneath.',
    kind: 'oil',
  },
  {
    id: 'hair-tonic',
    name: 'Hair tonic',
    size: '200 ML',
    price: 32,
    description: 'Lightweight pre-styling spray with sea salt and botanical grip before blow-drying.',
    kind: 'tonic',
  },
  {
    id: 'chrome-spine-comb',
    name: 'Chrome-spine comb',
    size: 'HANDMADE',
    price: 18,
    description: 'Hand-cut carbon acetate teeth reinforced with a brushed stainless spine.',
    kind: 'comb',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    quote: 'Dre fixed a fade another shop wrecked. Booked my next one before I stood up.',
    author: 'MARCUS',
    neighborhood: 'GREENPOINT',
    service: 'SKIN FADE',
  },
  {
    id: 'r2',
    quote:
      'The reminder text saved me. I had completely forgotten, and the deposit came off the bill like they said.',
    author: 'JORDAN',
    neighborhood: 'BUSHWICK',
    service: 'TAPER',
  },
  {
    id: 'r3',
    quote:
      'Tomás actually listened to how my hair grows. First scissor cut in Brooklyn that still holds shape at week five.',
    author: 'DEVON',
    neighborhood: 'WILLIAMSBURG',
    service: 'SCISSOR CUT',
  },
  {
    id: 'r4',
    quote:
      'Hot-towel shave with Yusuf is thirty minutes of quiet and the cleanest razor edge on Bedford Ave.',
    author: 'OMAR',
    neighborhood: 'FORT GREENE',
    service: 'HOT-TOWEL SHAVE',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'deposit',
    question: 'Why a $10 deposit?',
    answer:
      "It holds your barber's chair and keeps no-shows off the diary. The full $10 comes straight off your bill at the chair. Cancel or move up to 12 hours ahead and it goes right back to your card.",
  },
  {
    id: 'late',
    question: "What if I'm late?",
    answer:
      'We hold your chair for 10 minutes. Past that, we may need to shorten the service or move you to the next open slot so the client after you starts on time.',
  },
  {
    id: 'next-cut',
    question: 'When should I book my next cut?',
    answer:
      'A skin fade holds sharp for about 2 to 3 weeks; tapers and scissor cuts run 3 to 5 weeks. Right after booking, you can hold your follow-up chair three weeks out in a single tap.',
  },
  {
    id: 'walk-ins',
    question: 'Do you take walk-ins?',
    answer:
      'Yes — walk-ins are welcome daily until 6 PM whenever a chair is open. Checking the live next-chair time at the top of this page before walking over saves the wait.',
  },
  {
    id: 'payment',
    question: 'How do I pay?',
    answer:
      'Card, Apple Pay, or cash at the chair. Your $10 booking deposit is deducted automatically from the total, and tips can be added on card or in cash.',
  },
];

export const WHY_BOOK_PROMISES = [
  {
    id: 'reminder',
    toolName: 'Vintage Clock',
    lead: '-1 day',
    detail: 'A REMINDER TEXT THE DAY BEFORE.',
  },
  {
    id: 'deposit',
    toolName: 'Barbershop Atomizer',
    lead: '$10',
    detail: 'DEPOSIT, TAKEN OFF YOUR BILL.',
  },
  {
    id: 'reschedule',
    toolName: 'Carbon Comb',
    lead: '12 hrs',
    detail: 'FREE RESCHEDULE OR CANCEL ANYTIME.',
  },
] as const;
