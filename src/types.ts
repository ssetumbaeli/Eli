export type BranchName = 'Namirembe' | 'Kira' | 'Kisasi' | 'Matugga';

export type MenuCategory =
  | 'Submarine Combos'
  | 'Loaded Rolex'
  | 'Fresh Salads'
  | 'Ice Cream'
  | 'Snacks & Drinks';

export type OrderStatus =
  | 'received'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'cancelled';

export type PaymentMethod = 'Pay at Pickup' | 'Mobile Money on Pickup';

export interface MenuVariant {
  label: string;
  priceUgx: number;
}

export interface MenuItem {
  id: string;
  number?: number;
  name: string;
  category: MenuCategory;
  priceUgx: number;
  shortNote: string;
  includes?: string;
  image: string;
  featured?: boolean;
  flavors?: string[];
  flavorImages?: Record<string, string>;
  toppings?: string[];
  variants?: MenuVariant[];
  spiceOptions?: string[];
  prepMinutes: number;
}

export interface CartItem {
  key: string;
  menuItemId: string;
  number?: number;
  name: string;
  image: string;
  unitPriceUgx: number;
  quantity: number;
  selectedOption?: string;
  selectedDrink?: string;
  note?: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  branch: BranchName;
  pickupSlot: string;
  notes: string;
  status: OrderStatus;
  itemSummary: string[];
  totalCount: number;
  totalUgx: number;
  paymentMethod: PaymentMethod;
  createdAtMs: number;
  updatedAtMs: number;
  isLocalOnly?: boolean;
}

export interface BranchInfo {
  name: BranchName;
  area: string;
  hours: string;
  pickupDesk: string;
  avgWaitMin: number;
  phone: string;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  ORDER_CODE_REGEX: /^OTG-[0-9]{4,6}$/,
  PHONE_REGEX: /^[0-9+\-\s]{7,20}$/,
  NAME_MAX: 80,
  PHONE_MAX: 20,
  SLOT_MAX: 40,
  NOTES_MAX: 240,
  ITEMS_MAX: 25,
  ITEM_SUMMARY_MAX: 160,
  TOTAL_COUNT_MAX: 100,
  TOTAL_UGX_MIN: 1000,
  TOTAL_UGX_MAX: 5000000,
} as const;
