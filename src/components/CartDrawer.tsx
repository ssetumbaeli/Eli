import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BRANCHES, PICKUP_SLOTS, formatUgx } from '../data/menu';
import { placePickupOrder } from '../lib/orders';
import type { BranchName, CartItem, OrderRecord, PaymentMethod } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  selectedBranch: BranchName;
  onBranchChange: (branch: BranchName) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onOrderPlaced: (order: OrderRecord) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  selectedBranch,
  onBranchChange,
  onUpdateQty,
  onRemove,
  onClearCart,
  user,
  onSignIn,
  onOrderPlaced,
}) => {
  const [customerName, setCustomerName] = useState(user?.displayName ?? '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pay at Pickup');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPriceUgx * item.quantity, 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const branchInfo = BRANCHES.find((b) => b.name === selectedBranch);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const order = await placePickupOrder({
        customerName: customerName || user?.displayName || '',
        customerPhone,
        branch: selectedBranch,
        pickupSlot,
        notes,
        paymentMethod,
        cart,
      });
      onClearCart();
      setNotes('');
      onOrderPlaced(order);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place your pickup order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[85] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="Pickup cart and checkout"
          data-lenis-prevent
        >
          <div
            className="absolute inset-0 bg-[#08082B]/75 backdrop-blur-[3px]"
            onClick={onClose}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="relative z-10 w-full max-w-md h-full bg-[#08082B] text-[#FFFFFF] shadow-2xl border-l border-[#650078] flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#650078]/60 flex items-center justify-between bg-[#111111]">
              <div>
                <h2 className="font-display text-xl font-bold leading-tight">
                  Pickup Cart
                </h2>
                <p className="text-xs text-[#E9E5F0]/80">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} · {selectedBranch} Branch
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="w-9 h-9 rounded-full hover:bg-[#650078] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-14 h-14 rounded-full bg-[#650078]/50 border border-[#650078] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-[#F5D600]" />
                  </div>
                  <p className="font-display text-lg font-bold text-[#FFFFFF]">
                    Your pickup bag is empty
                  </p>
                  <p className="text-sm text-[#E9E5F0]/80 mt-1 max-w-xs">
                    Browse our Submarine Combos, Loaded Rolex, Fresh Salads, Hotdog Boba, or Milk Shakes.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 px-5 py-2.5 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-bold hover:bg-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-[#650078]/40 bg-[#111111] border border-[#650078]/60 rounded-xl px-3.5">
                    {cart.map((item) => (
                      <li key={item.key} className="py-3.5 flex gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-14 rounded-lg object-cover bg-[#08082B] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-[#FFFFFF] leading-snug truncate">
                              {item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#E9E5F0]/60 hover:text-[#F5D600] p-0.5 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {(item.selectedOption || item.selectedDrink) && (
                            <p className="text-[11px] text-[#E9E5F0]/80 mt-0.5 truncate">
                              {[item.selectedOption, item.selectedDrink]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                          {item.note && (
                            <p className="text-[11px] text-[#F5D600] mt-0.5 truncate">
                              Note: {item.note}
                            </p>
                          )}

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#650078] rounded-md bg-[#08082B]">
                              <button
                                type="button"
                                aria-label="Decrease item"
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-[#650078] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono-num w-6 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase item"
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-[#650078] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="font-mono-num text-xs font-bold text-[#F5D600]">
                              {formatUgx(item.unitPriceUgx * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <form id="pickup-checkout-form" onSubmit={handleCheckout} className="space-y-4">
                    <div className="space-y-3 pt-1">
                      <p className="text-xs font-bold text-[#FFFFFF] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#F5D600]" />
                        Pickup Details
                      </p>

                      {!user && (
                        <div className="p-3 rounded-lg bg-[#650078]/35 border border-[#650078] flex items-center justify-between gap-3">
                          <p className="text-xs text-[#E9E5F0] leading-snug">
                            Sign in with Google to sync live pickup status across devices.
                          </p>
                          <button
                            type="button"
                            onClick={() => void onSignIn()}
                            className="px-3 py-1.5 rounded-md bg-[#650078] border border-[#F5D600]/60 text-xs font-bold text-[#FFFFFF] hover:bg-[#F5D600] hover:text-[#08082B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Sign In
                          </button>
                        </div>
                      )}

                      {user && (
                        <div className="px-3 py-2 rounded-lg bg-[#650078]/50 border border-[#650078] text-[#F5D600] text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            Cloud tracking active for {user.email}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label htmlFor="pickup-branch" className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                            Branch
                          </label>
                          <select
                            id="pickup-branch"
                            value={selectedBranch}
                            onChange={(e) => onBranchChange(e.target.value as BranchName)}
                            className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#650078]/80 text-xs font-medium text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                          >
                            {BRANCHES.map((b) => (
                              <option key={b.name} value={b.name}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="pickup-slot" className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                            Pickup Time
                          </label>
                          <select
                            id="pickup-slot"
                            value={pickupSlot}
                            onChange={(e) => setPickupSlot(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#650078]/80 text-xs font-medium text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                          >
                            {PICKUP_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {branchInfo && (
                        <p className="text-[11px] text-[#E9E5F0]/75">
                          Counter: {branchInfo.pickupDesk} · {branchInfo.area}
                        </p>
                      )}

                      <div>
                        <label htmlFor="customer-name" className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                          Your Name
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          required
                          maxLength={80}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Arnold Ssetumba"
                          className="w-full px-3 py-2.5 rounded-lg bg-[#111111] border border-[#650078]/80 text-sm text-[#FFFFFF] placeholder:text-[#E9E5F0]/45 focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                        />
                      </div>

                      <div>
                        <label htmlFor="customer-phone" className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                          Phone Number
                        </label>
                        <input
                          id="customer-phone"
                          type="tel"
                          required
                          maxLength={20}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+256 772 123 456"
                          className="w-full px-3 py-2.5 rounded-lg bg-[#111111] border border-[#650078]/80 text-sm text-[#FFFFFF] placeholder:text-[#E9E5F0]/45 focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                        />
                      </div>

                      <div>
                        <span className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                          Payment Method
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Pay at Pickup', 'Mobile Money on Pickup'] as PaymentMethod[]).map(
                            (method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`px-3 py-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                  paymentMethod === method
                                    ? 'bg-[#F5D600] text-[#08082B] border-[#F5D600]'
                                    : 'bg-[#111111] text-[#FFFFFF] border-[#650078]/70 hover:border-[#F5D600]'
                                }`}
                              >
                                {method}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="order-notes" className="block text-[11px] font-medium text-[#E9E5F0]/80 mb-1">
                          Pickup Instructions (optional)
                        </label>
                        <input
                          id="order-notes"
                          type="text"
                          maxLength={240}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g. Pack extra ketchup packets"
                          className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#650078]/80 text-sm text-[#FFFFFF] placeholder:text-[#E9E5F0]/45 focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                        />
                      </div>

                      {error && (
                        <p role="alert" className="text-xs text-[#F5D600] bg-[#650078]/60 border border-[#F5D600]/60 px-3 py-2 rounded-md font-semibold">
                          {error}
                        </p>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="px-5 py-4 border-t border-[#650078]/60 bg-[#111111] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#E9E5F0]">Pickup Total</span>
                  <span className="font-mono-num text-lg font-extrabold text-[#F5D600]">
                    {formatUgx(subtotal)}
                  </span>
                </div>
                <button
                  type="submit"
                  form="pickup-checkout-form"
                  disabled={submitting}
                  className="w-full h-12 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-extrabold hover:bg-[#FFFFFF] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  {submitting
                    ? 'Sending to Kitchen...'
                    : `Place Pickup Order · ${formatUgx(subtotal)}`}
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
