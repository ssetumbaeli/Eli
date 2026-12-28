import type { BranchInfo, MenuCategory, MenuItem } from '../types';

import sub1Img from '../assets/menu/sub_1.jpg';
import sub2Img from '../assets/menu/sub_2.jpg';
import sub3Img from '../assets/menu/sub_3.jpg';
import sub4Img from '../assets/menu/sub_4.jpg';
import sub5Img from '../assets/menu/sub_5.jpg';
import sub6Img from '../assets/menu/sub_6.jpg';
import sub7Img from '../assets/menu/sub_7.jpg';

import rolex8Img from '../assets/menu/rolex_8.jpg';
import rolex9Img from '../assets/menu/rolex_9.jpg';
import rolex10Img from '../assets/menu/rolex_10.jpg';
import rolex11Img from '../assets/menu/rolex_11.jpg';
import rolex12Img from '../assets/menu/rolex_12.jpg';
import rolex13Img from '../assets/menu/rolex_13.jpg';
import rolex14Img from '../assets/menu/rolex_14.jpg';

import salad15Img from '../assets/menu/salad_15.jpg';
import salad16Img from '../assets/menu/salad_16.jpg';
import salad17Img from '../assets/menu/salad_17.jpg';
import salad18Img from '../assets/menu/salad_18.jpg';
import salad19Img from '../assets/menu/salad_19.jpg';
import salad20Img from '../assets/menu/salad_20.jpg';
import salad21Img from '../assets/menu/salad_21.jpg';
import salad22Img from '../assets/menu/salad_22.jpg';

import icecreamCupImg from '../assets/menu/icecream_cup.jpg';
import icecreamConeImg from '../assets/menu/icecream_cone.jpg';
import hotdogBobaImg from '../assets/menu/hotdog_boba.jpg';
import popcornImg from '../assets/menu/popcorn.jpg';
import milkshakesImg from '../assets/menu/milkshakes.jpg';
import shakeChocolateImg from '../assets/menu/shake_chocolate.jpg';
import shakeVanillaImg from '../assets/menu/shake_vanilla.jpg';
import shakeStrawberryImg from '../assets/menu/shake_strawberry.jpg';
import shakeMangoImg from '../assets/menu/shake_mango.jpg';

export const BRANCHES: BranchInfo[] = [
  {
    name: 'Namirembe',
    area: 'Namirembe Road, Kampala',
    hours: '08:00 – 22:30 Daily',
    pickupDesk: 'Express Counter A',
    avgWaitMin: 12,
    phone: '+256 772 410 112',
  },
  {
    name: 'Kira',
    area: 'Kira Trading Centre',
    hours: '08:30 – 22:00 Daily',
    pickupDesk: 'Front Pickup Window',
    avgWaitMin: 10,
    phone: '+256 772 410 228',
  },
  {
    name: 'Kisasi',
    area: 'Kisasi Stage Arcade',
    hours: '08:00 – 23:00 Daily',
    pickupDesk: 'Takeaway Bay 2',
    avgWaitMin: 14,
    phone: '+256 772 410 334',
  },
  {
    name: 'Matugga',
    area: 'Matugga Town Highway',
    hours: '08:30 – 22:00 Daily',
    pickupDesk: 'Roadside Express Desk',
    avgWaitMin: 11,
    phone: '+256 772 410 449',
  },
];

export const MENU_CATEGORIES: MenuCategory[] = [
  'Submarine Combos',
  'Loaded Rolex',
  'Fresh Salads',
  'Ice Cream',
  'Snacks & Drinks',
];

export const SODA_OPTIONS = [
  'Coca-Cola (Chilled)',
  'Fanta Orange (Chilled)',
  'Sprite (Chilled)',
  'Stoney Tangawizi',
  'Mineral Water',
];

export const PICKUP_SLOTS = [
  'ASAP (12–15 mins)',
  'In 25 mins',
  'In 45 mins',
  'In 1 hour',
];

export const MENU_ITEMS: MenuItem[] = [
  // Submarine Combos (#1 – #7)
  {
    id: 'sub-1',
    number: 1,
    name: 'Submarine Chicken BBQ',
    category: 'Submarine Combos',
    priceUgx: 13000,
    shortNote: 'Smoky BBQ chicken, crisp lettuce, tomatoes & house drizzle in toasted sub bread.',
    includes: 'Served with golden chips & soft drink',
    image: sub1Img,
    featured: true,
    spiceOptions: ['Mild BBQ', 'Smoky Hot', 'Extra Sauce'],
    prepMinutes: 12,
  },
  {
    id: 'sub-2',
    number: 2,
    name: 'Submarine Chicken Mayo',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Tender shredded chicken folded in creamy herb mayo with crunchy garden veg.',
    includes: 'Served with golden chips & soft drink',
    image: sub2Img,
    spiceOptions: ['Classic Creamy', 'Light Chili', 'Extra Mayo'],
    prepMinutes: 12,
  },
  {
    id: 'sub-3',
    number: 3,
    name: 'Submarine Tuna',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Flaked tuna tossed with crisp onion, shredded greens, and tangy house dressing.',
    includes: 'Served with golden chips & soft drink',
    image: sub3Img,
    spiceOptions: ['Classic Lemon', 'Peppery', 'Extra Dressing'],
    prepMinutes: 11,
  },
  {
    id: 'sub-4',
    number: 4,
    name: 'Submarine Beef BBQ',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Flame-seared beef strips glazed in rich BBQ sauce on warm toasted baguette.',
    includes: 'Served with golden chips & soft drink',
    image: sub4Img,
    featured: true,
    spiceOptions: ['Sweet BBQ', 'Pepper BBQ', 'Hot Chili'],
    prepMinutes: 14,
  },
  {
    id: 'sub-5',
    number: 5,
    name: 'Submarine Chicken Curry',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Aromatic spiced chicken curry layered over crisp lettuce and cool mayo.',
    includes: 'Served with golden chips & soft drink',
    image: sub5Img,
    spiceOptions: ['Warm Mild', 'Medium Spice', 'Spicy'],
    prepMinutes: 13,
  },
  {
    id: 'sub-6',
    number: 6,
    name: 'Submarine Beef',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Classic seasoned grilled beef sub stacked with shredded greens and tomato.',
    includes: 'Served with golden chips & soft drink',
    image: sub6Img,
    spiceOptions: ['Classic Savory', 'Garlic Herb', 'Hot Chili'],
    prepMinutes: 13,
  },
  {
    id: 'sub-7',
    number: 7,
    name: 'Submarine Vegetarian',
    category: 'Submarine Combos',
    priceUgx: 16000,
    shortNote: 'Fresh crunch of garden vegetables, tomatoes, and zesty house sauces.',
    includes: 'Served with golden chips & soft drink',
    image: sub7Img,
    spiceOptions: ['Garlic Cream', 'Tangy BBQ', 'Chili Crunch'],
    prepMinutes: 10,
  },

  // Loaded Rolex (#8 – #14)
  {
    id: 'rolex-8',
    number: 8,
    name: 'Grilled Chicken Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 9000,
    shortNote: 'Soft golden chapati rolled tight with farm egg, cabbage, tomato & grilled chicken.',
    includes: 'Includes chilled soda',
    image: rolex8Img,
    featured: true,
    spiceOptions: ['Mild', 'Kachumbari Kick', 'Extra Chili'],
    prepMinutes: 9,
  },
  {
    id: 'rolex-9',
    number: 9,
    name: 'Sausage Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 9000,
    shortNote: 'Whole juicy grilled sausage tucked inside an egg-layered Ugandan chapati wrap.',
    includes: 'Includes chilled soda',
    image: rolex9Img,
    spiceOptions: ['Classic', 'Tomato Chili', 'Extra Sauce'],
    prepMinutes: 8,
  },
  {
    id: 'rolex-10',
    number: 10,
    name: 'Tropical Chicken Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 9000,
    shortNote: 'Sweet-savory tropical glazed chicken rolled into warm toasted chapati & egg.',
    includes: 'Includes chilled soda',
    image: rolex10Img,
    spiceOptions: ['Sweet Tangy', 'Mild Spice', 'Hot'],
    prepMinutes: 9,
  },
  {
    id: 'rolex-11',
    number: 11,
    name: 'Steak & Egg Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 9000,
    shortNote: 'Savory grilled beef steak paired with fluffy seasoned omelette in fresh chapati.',
    includes: 'Includes chilled soda',
    image: rolex11Img,
    featured: true,
    spiceOptions: ['Classic Black Pepper', 'Kachumbari Kick', 'Hot Chili'],
    prepMinutes: 10,
  },
  {
    id: 'rolex-12',
    number: 12,
    name: 'Steak & Chicken Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 9000,
    shortNote: 'Double-protein favorite combining seasoned beef steak and grilled chicken.',
    includes: 'Includes chilled soda',
    image: rolex12Img,
    spiceOptions: ['Mild', 'Smoky BBQ', 'Hot Chili'],
    prepMinutes: 10,
  },
  {
    id: 'rolex-13',
    number: 13,
    name: 'Veggie Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 7500,
    shortNote: 'Crisp shredded cabbage, tomatoes, onions & green pepper wrapped in warm egg chapati.',
    includes: 'Includes chilled soda',
    image: rolex13Img,
    spiceOptions: ['Fresh Mild', 'Extra Herb', 'Hot Chili'],
    prepMinutes: 7,
  },
  {
    id: 'rolex-14',
    number: 14,
    name: 'Club BBQ Rolex + Soda',
    category: 'Loaded Rolex',
    priceUgx: 7000,
    shortNote: 'Best-value club-style chapati roll finished with rich smoky BBQ glaze.',
    includes: 'Includes chilled soda',
    image: rolex14Img,
    spiceOptions: ['Smoky BBQ', 'Sweet Chili', 'Extra BBQ'],
    prepMinutes: 8,
  },

  // Fresh Salads (#15 – #22)
  {
    id: 'salad-15',
    number: 15,
    name: 'Tasty BBQ Steak Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Seared BBQ beef steak over crisp greens, ripe tomato wedges, and creamy drizzle.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad15Img,
    featured: true,
    spiceOptions: ['Creamy Ranch', 'BBQ Drizzle', 'Light Lemon'],
    prepMinutes: 10,
  },
  {
    id: 'salad-16',
    number: 16,
    name: 'Teriyaki Steak Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Glossy teriyaki-glazed steak strips over fresh salad leaves and sweet tomatoes.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad16Img,
    spiceOptions: ['House Teriyaki', 'Sesame Cream', 'Light Chili'],
    prepMinutes: 10,
  },
  {
    id: 'salad-17',
    number: 17,
    name: 'Teriyaki Chicken Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Char-grilled chicken tossed in savory teriyaki over garden greens and tomatoes.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad17Img,
    spiceOptions: ['House Teriyaki', 'Creamy Herb', 'Extra Sauce'],
    prepMinutes: 10,
  },
  {
    id: 'salad-18',
    number: 18,
    name: 'Teriyaki Chicken Salad (Combo Bowl)',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Generous grilled chicken & savory garnish bowl paired with ripe tomatoes & greens.',
    includes: 'Listed as #18 on our counter board',
    image: salad18Img,
    spiceOptions: ['House Teriyaki', 'Creamy Herb', 'Light Chili'],
    prepMinutes: 10,
  },
  {
    id: 'salad-19',
    number: 19,
    name: 'Grilled Steak Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Tender sliced grilled steak layered on crunchy lettuce with tomato and cream sauce.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad19Img,
    spiceOptions: ['Creamy Classic', 'Peppery', 'House Vinaigrette'],
    prepMinutes: 10,
  },
  {
    id: 'salad-20',
    number: 20,
    name: 'Grilled Chicken Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Light and fresh grilled chicken breast with cucumber, lettuce, and tomato slices.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad20Img,
    spiceOptions: ['Lemon Herb', 'Creamy Ranch', 'No Dressing'],
    prepMinutes: 9,
  },
  {
    id: 'salad-21',
    number: 21,
    name: 'Sausage Salad',
    category: 'Fresh Salads',
    priceUgx: 13000,
    shortNote: 'Hearty sliced grilled sausage tossed with crisp greens, tomato, and house dressing.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad21Img,
    spiceOptions: ['Creamy Classic', 'Tangy Tomato', 'Light Chili'],
    prepMinutes: 9,
  },
  {
    id: 'salad-22',
    number: 22,
    name: 'Veggie Salad',
    category: 'Fresh Salads',
    priceUgx: 10000,
    shortNote: 'Bright bowl of crunchy lettuce, cucumber, diced veggies, and ripe red tomatoes.',
    includes: 'Chilled bowl with fork & dressing',
    image: salad22Img,
    spiceOptions: ['Lemon Oil', 'Creamy Herb', 'No Dressing'],
    prepMinutes: 7,
  },

  // Ice Cream
  {
    id: 'icecream-cup',
    name: 'Soft Serve Cup',
    category: 'Ice Cream',
    priceUgx: 2500,
    shortNote: 'Velvety swirled vanilla soft serve served chilled in your choice of cup size.',
    includes: 'Small Cup UGX 2,500 · Big Cup UGX 3,500',
    image: icecreamCupImg,
    variants: [
      { label: 'Small Cup', priceUgx: 2500 },
      { label: 'Big Cup', priceUgx: 3500 },
    ],
    toppings: ['Chocolate Topping', 'Strawberry Topping', 'Vanilla Classic'],
    prepMinutes: 3,
  },
  {
    id: 'icecream-cone',
    name: 'Soft Serve Cone',
    category: 'Ice Cream',
    priceUgx: 2500,
    shortNote: 'Crisp waffle cone topped high with smooth swirled soft serve ice cream.',
    includes: 'Toppings: Chocolate, Strawberry, Vanilla',
    image: icecreamConeImg,
    flavors: ['Chocolate', 'Strawberry', 'Vanilla'],
    prepMinutes: 3,
  },

  // Snacks & Drinks
  {
    id: 'hotdog-boba',
    name: 'Hotdog Boba',
    category: 'Snacks & Drinks',
    priceUgx: 11500,
    shortNote: 'Loaded toasted hotdog topped with rich savory meat sauce — a signature street classic.',
    includes: 'Fresh off the warmer for pickup',
    image: hotdogBobaImg,
    featured: true,
    spiceOptions: ['Classic Savory', 'Ketchup & Mustard', 'Chili Kick'],
    prepMinutes: 7,
  },
  {
    id: 'fresh-popcorn',
    name: 'Fresh Popcorn',
    category: 'Snacks & Drinks',
    priceUgx: 2000,
    shortNote: 'Warm, crunchy freshly popped kernels lightly salted for on-the-go snacking.',
    includes: 'Small UGX 2,000 · Large UGX 7,000',
    image: popcornImg,
    variants: [
      { label: 'Small', priceUgx: 2000 },
      { label: 'Large', priceUgx: 7000 },
    ],
    prepMinutes: 3,
  },
  {
    id: 'milk-shake',
    name: 'Milk Shake',
    category: 'Snacks & Drinks',
    priceUgx: 7000,
    shortNote: 'Thick, icy blended milkshake finished with whipped cream — blended to order.',
    includes: 'Chocolate, Vanilla, Strawberry, or Mango',
    image: milkshakesImg,
    featured: true,
    flavors: ['Chocolate', 'Vanilla', 'Strawberry', 'Mango'],
    flavorImages: {
      Chocolate: shakeChocolateImg,
      Vanilla: shakeVanillaImg,
      Strawberry: shakeStrawberryImg,
      Mango: shakeMangoImg,
    },
    prepMinutes: 5,
  },
];

export function formatUgx(amount: number): string {
  return `UGX ${amount.toLocaleString('en-UG')}`;
}
