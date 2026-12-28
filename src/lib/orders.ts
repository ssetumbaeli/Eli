import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebase';
import {
  VALIDATION_LIMITS,
  type BranchName,
  type CartItem,
  type OrderRecord,
  type OrderStatus,
  type PaymentMethod,
} from '../types';

const ORDERS_PATH = 'orders';
const LOCAL_ORDERS_KEY = 'otg_local_pickup_orders_v1';

export function isAdminUser(email?: string | null, verified?: boolean): boolean {
  return Boolean(verified && email && email.toLowerCase() === ADMIN_EMAIL);
}

function generateOrderCode(): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `OTG-${num}`;
}

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  if (typeof val === 'number') return val;
  return Date.now();
}

function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function mapDocToOrder(id: string, data: DocumentData): OrderRecord {
  return {
    id,
    orderCode: String(data.orderCode ?? ''),
    customerUid: String(data.customerUid ?? ''),
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    branch: (data.branch as BranchName) ?? 'Namirembe',
    pickupSlot: String(data.pickupSlot ?? 'ASAP (12–15 mins)'),
    notes: String(data.notes ?? ''),
    status: (data.status as OrderStatus) ?? 'received',
    itemSummary: Array.isArray(data.itemSummary) ? data.itemSummary.map(String) : [],
    totalCount: Number(data.totalCount ?? 0),
    totalUgx: Number(data.totalUgx ?? 0),
    paymentMethod: (data.paymentMethod as PaymentMethod) ?? 'Pay at Pickup',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function loadLocalOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: OrderRecord): void {
  try {
    const existing = loadLocalOrders().filter((o) => o.id !== order.id);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([order, ...existing].slice(0, 20)));
  } catch {
    // ignore storage quota errors
  }
}

export function updateLocalOrderStatus(orderId: string, status: OrderStatus): OrderRecord[] {
  const next = loadLocalOrders().map((o) =>
    o.id === orderId ? { ...o, status, updatedAtMs: Date.now() } : o
  );
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  branch: BranchName;
  pickupSlot: string;
  notes: string;
  paymentMethod: PaymentMethod;
  cart: CartItem[];
}

export async function placePickupOrder(input: PlaceOrderInput): Promise<OrderRecord> {
  const customerName = sanitizeText(input.customerName, VALIDATION_LIMITS.NAME_MAX);
  const customerPhone = sanitizeText(input.customerPhone, VALIDATION_LIMITS.PHONE_MAX);
  const pickupSlot = sanitizeText(input.pickupSlot, VALIDATION_LIMITS.SLOT_MAX);
  const notes = sanitizeText(input.notes, VALIDATION_LIMITS.NOTES_MAX);

  if (!customerName) {
    throw new Error('Please enter your name for pickup callout.');
  }
  if (!VALIDATION_LIMITS.PHONE_REGEX.test(customerPhone)) {
    throw new Error('Please enter a valid phone number (e.g. +256 772 123 456).');
  }
  if (input.cart.length === 0) {
    throw new Error('Your cart is empty. Add at least one item before ordering.');
  }

  const itemSummary = input.cart.slice(0, VALIDATION_LIMITS.ITEMS_MAX).map((item) => {
    const parts = [`${item.quantity}x ${item.name}`];
    if (item.selectedOption) parts.push(`(${item.selectedOption})`);
    if (item.selectedDrink) parts.push(`+ ${item.selectedDrink}`);
    return sanitizeText(parts.join(' '), VALIDATION_LIMITS.ITEM_SUMMARY_MAX);
  });

  const totalCount = Math.min(
    VALIDATION_LIMITS.TOTAL_COUNT_MAX,
    Math.max(1, input.cart.reduce((sum, item) => sum + item.quantity, 0))
  );

  const totalUgx = Math.min(
    VALIDATION_LIMITS.TOTAL_UGX_MAX,
    Math.max(
      VALIDATION_LIMITS.TOTAL_UGX_MIN,
      Math.round(input.cart.reduce((sum, item) => sum + item.unitPriceUgx * item.quantity, 0))
    )
  );

  const orderCode = generateOrderCode();
  const orderId = `${orderCode.toLowerCase()}-${Date.now().toString(36)}`;
  const currentUser = auth.currentUser;

  // If the customer is signed in with a verified Google account, save live to Firestore!
  if (currentUser && currentUser.emailVerified) {
    const payload = {
      orderCode,
      customerUid: currentUser.uid,
      customerName,
      customerPhone,
      branch: input.branch,
      pickupSlot,
      notes,
      status: 'received' as OrderStatus,
      itemSummary,
      totalCount,
      totalUgx,
      paymentMethod: input.paymentMethod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, ORDERS_PATH, orderId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${ORDERS_PATH}/${orderId}`);
    }

    const saved: OrderRecord = {
      id: orderId,
      orderCode,
      customerUid: currentUser.uid,
      customerName,
      customerPhone,
      branch: input.branch,
      pickupSlot,
      notes,
      status: 'received',
      itemSummary,
      totalCount,
      totalUgx,
      paymentMethod: input.paymentMethod,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
      isLocalOnly: false,
    };
    saveLocalOrder(saved);
    return saved;
  }

  // Fallback for guests who prefer ordering without signing in first
  const localOrder: OrderRecord = {
    id: orderId,
    orderCode,
    customerUid: 'guest-local',
    customerName,
    customerPhone,
    branch: input.branch,
    pickupSlot,
    notes,
    status: 'received',
    itemSummary,
    totalCount,
    totalUgx,
    paymentMethod: input.paymentMethod,
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
    isLocalOnly: true,
  };
  saveLocalOrder(localOrder);
  return localOrder;
}

export function subscribeToOrders(
  userUid: string,
  isAdmin: boolean,
  onOrders: (orders: OrderRecord[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const baseRef = collection(db, ORDERS_PATH);
  const q = isAdmin
    ? query(baseRef, orderBy('createdAt', 'desc'), limit(40))
    : query(
        baseRef,
        where('customerUid', '==', userUid),
        limit(30)
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapDocToOrder(d.id, d.data()))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onOrders(list);
    },
    (error) => {
      onError(error.message);
      try {
        handleFirestoreError(error, OperationType.LIST, ORDERS_PATH);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function lookupCloudOrderByCode(
  orderCode: string,
  userUid: string,
  isAdmin: boolean
): Promise<OrderRecord | null> {
  const normalized = orderCode.trim().toUpperCase();
  if (!VALIDATION_LIMITS.ORDER_CODE_REGEX.test(normalized)) {
    return null;
  }

  try {
    const q = isAdmin
      ? query(collection(db, ORDERS_PATH), where('orderCode', '==', normalized), limit(1))
      : query(
          collection(db, ORDERS_PATH),
          where('customerUid', '==', userUid),
          where('orderCode', '==', normalized),
          limit(1)
        );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return mapDocToOrder(d.id, d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_PATH);
  }
}

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  isLocalOnly?: boolean
): Promise<void> {
  if (isLocalOnly) {
    updateLocalOrderStatus(orderId, nextStatus);
    return;
  }

  try {
    await updateDoc(doc(db, ORDERS_PATH, orderId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_PATH}/${orderId}`);
  }
}
