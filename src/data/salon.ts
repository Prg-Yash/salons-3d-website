export const SALON = {
  name: 'Kaichii Unisex Salon',
  phone: '+91 77389 90772',
  telephone: 'tel:+917738990772',
  instagram: 'https://www.instagram.com/kaichiisalon/',
  instagramHandle: '@kaichiisalon',
  google: 'https://share.google/ZjcG0rGifz020uc8o',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Kaichii+Unisex+Salon%2C+Shop+7%2C+Sankeshwar+Darshan%2C+A.G.+Pawar+Marg%2C+Byculla+East%2C+Mumbai+400027',
  map: 'https://www.google.com/maps?q=Kaichii+Unisex+Salon%2C+Byculla+East%2C+Mumbai&output=embed',
  street: 'Shop 7, Sankeshwar Darshan, A.G. Pawar Marg',
  locality: 'New Patra Chawl, Ghodapdeo, Byculla East',
  city: 'Mumbai, Maharashtra 400027',
  hours: '10:00 AM–9:00 PM',
  ratings: 'https://magicpin.in/Mumbai/Byculla-East/Fitness/Kaichii-Unisex-Salon/store/182aa10',
  loreal: 'https://hair-salon-en.lorealprofessionnel.com/163286-kaichii-unisex-salon',
} as const;

export const SERVICE_GROUPS = [
  {
    id: 'cut',
    name: 'Cut & style',
    intro: 'A custom cut, shape or finish for your hair texture and routine.',
    services: ['Women’s haircut', 'Men’s haircut', 'Hair styling', 'Beard styling & trimming', 'Shaving'],
  },
  {
    id: 'colour',
    name: 'Colour & care',
    intro: 'Change your colour, refine your texture or give your hair a little more care.',
    services: ['Hair colour & highlights', 'Hair spa', 'Keratin & cysteine treatments', 'Hair straightening', 'Scalp & hair treatments', 'Hair extensions & patches'],
  },
  {
    id: 'beauty',
    name: 'Skin & makeup',
    intro: 'Treatments for everyday upkeep and makeup for special occasions.',
    services: ['Facials & clean-ups', 'Tan removal & bleaching', 'Waxing & threading', 'Basic & bridal makeup', 'Foot & body massage'],
  },
  {
    id: 'nails',
    name: 'Nails',
    intro: 'From a simple nail tidy to a polished finish.',
    services: ['Nail trimming', 'Pedicure', 'Nail styling'],
  },
] as const;

export const SERVICE_NAMES = SERVICE_GROUPS.flatMap((group) => [...group.services]);
