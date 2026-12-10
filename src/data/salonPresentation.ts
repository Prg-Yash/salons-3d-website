import mirrorFade from '../assets/images/barber_mirror_fade_1796905071863.jpg';
import mirrorScissors from '../assets/images/barber_mirror_scissors_1796905074020.jpg';
import type { ToolKind } from './shopData';
import { SALON } from './salon';

export const SALON_MENU: {id: string; guard: string; name: string; description: string; category: string; tool: ToolKind}[] = [
  { id: 'womens-cut', guard: '01', name: 'Women’s haircut', description: 'Customised cuts and styling', category: 'Hair', tool: 'shears' },
  { id: 'mens-cut', guard: '02', name: 'Men’s haircut', description: 'Customised cuts and styling', category: 'Hair', tool: 'clipper' },
  { id: 'colour', guard: '03', name: 'Hair colour & highlights', description: 'Custom colour and highlights', category: 'Colour', tool: 'brush' },
  { id: 'care', guard: '04', name: 'Scalp & hair treatments', description: 'Hair spa, keratin, cysteine and texture care', category: 'Care', tool: 'towel' },
  { id: 'beard', guard: '05', name: 'Beard styling & trimming', description: 'Trimming, styling and shaving', category: 'Grooming', tool: 'razor' },
  { id: 'beauty', guard: '06', name: 'Facials & clean-ups', description: 'Also ask about waxing, threading and makeup', category: 'Beauty', tool: 'brush' },
  { id: 'nails', guard: '07', name: 'Pedicure', description: 'Also ask about nail trimming and styling', category: 'Nails', tool: 'combo' },
];

export const SALON_MIRRORS = [
  { id: 'hair', number: '01', name: 'Cuts', specialty: 'UNISEX CUTS & STYLING', bio: 'Custom cuts and finishes for your hair texture and routine.', service: 'Women’s haircut', image: mirrorScissors, imagePosition: 'object-[58%_22%]' },
  { id: 'colour', number: '02', name: 'Colour', specialty: 'CUSTOM COLOUR & HIGHLIGHTS', bio: 'Talk to the salon about shades and highlights for your hair.', service: 'Hair colour & highlights', image: mirrorFade, imagePosition: 'object-[32%_25%]' },
  { id: 'care', number: '03', name: 'Care', specialty: 'TEXTURE & HAIR TREATMENTS', bio: 'Ask about hair spa, keratin, cysteine and straightening.', service: 'Scalp & hair treatments', image: mirrorScissors, imagePosition: 'object-[42%_38%]' },
  { id: 'grooming', number: '04', name: 'Grooming', specialty: 'BEARD STYLING & SHAVING', bio: 'Beard shaping, trimming and shaving.', service: 'Beard styling & trimming', image: mirrorFade, imagePosition: 'object-[56%_32%]' },
];

export const VISIT_NOTES = [
  { id: 'hours', lead: 'Hours', detail: SALON.hours },
  { id: 'salon', lead: 'Unisex', detail: 'HAIR, BEAUTY & GROOMING' },
  { id: 'visit', lead: 'Byculla', detail: 'EAST · MUMBAI' },
] as const;

export const SALON_DECK = [
  { id: 'cut', name: 'CUT & STYLE', headline: 'Cut', featured: false, perks: ['Custom women’s and men’s haircuts', 'Hair styling', 'Beard styling and trimming'], service: 'Men’s haircut' },
  { id: 'colour', name: 'COLOUR & CARE', headline: 'Colour', featured: true, perks: ['Customised colour', 'Hair highlights', 'Keratin and cysteine treatments'], service: 'Hair colour & highlights' },
  { id: 'beauty', name: 'SKIN & NAILS', headline: 'Beauty', featured: false, perks: ['Facials and clean-ups', 'Pedicure and nail styling', 'Basic and bridal makeup'], service: 'Facials & clean-ups' },
];

export const SALON_SHELF = [
  { id: 'styling', name: 'Styling', label: 'Hair', kind: 'pomade', service: 'Hair styling' },
  { id: 'grooming', name: 'Grooming', label: 'Beard', kind: 'oil', service: 'Beard styling & trimming' },
  { id: 'care', name: 'Hair care', label: 'Treatments', kind: 'tonic', service: 'Scalp & hair treatments' },
  { id: 'cut', name: 'Custom cuts', label: 'Unisex', kind: 'comb', service: 'Men’s haircut' },
] as const;

export const SALON_LISTINGS = [
  { id: 'magicpin', title: 'Read Kaichii’s ratings.', label: 'MAGICPIN', href: SALON.ratings },
  { id: 'google', title: 'Find Kaichii on Google.', label: 'GOOGLE BUSINESS PROFILE', href: SALON.google },
  { id: 'loreal', title: 'Find Kaichii in the salon directory.', label: 'L’ORÉAL PROFESSIONNEL', href: SALON.loreal },
];

export const SALON_FAQS = [
  { id: 'appointment', question: 'How do I make an appointment?', answer: `Call ${SALON.phone} or message @kaichiisalon on Instagram with your preferred service and time.` },
  { id: 'pricing', question: 'How much will my service cost?', answer: 'Contact the salon for a current quote for your cut, colour, treatment or beauty service.' },
  { id: 'walk-in', question: 'Can I walk in?', answer: 'Call ahead to check same-day availability and confirm the salon’s hours.' },
  { id: 'where', question: 'Where is the salon?', answer: `${SALON.street}, ${SALON.locality}, ${SALON.city}.` },
];
