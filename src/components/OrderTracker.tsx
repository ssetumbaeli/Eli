import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  LogOut,
  PackageCheck,
  Search,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatUgx } from '../data/menu';
import {
  isAdminUser,
  lookupCloudOrderByCode,
  updateOrderStatus,
} from '../lib/orders';
import type { OrderRecord, OrderStatus } from '../types';

interface OrderTrackerProps {
  orders: OrderRecord[];
  activeOrder: OrderRecord | null;
  onSelectOrder: (order: OrderRecord) => void;
  onLocalStatusChange: (orderId: string, status: OrderStatus) => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: 'received', label: 'Order Received', desc: 'Sent straight to your branch counter.' },
  { key: 'preparing', label: 'On the Grill', desc: 'Freshly toasted, wrapped, and packed warm.' },
  { key: 'ready', label: 'Ready for Pickup', desc: 'Waiting at your branch express desk.' },
  { key: 'picked_up', label: 'Picked Up', desc: 'Collected — enjoy your meal on the go.' },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Order Received',
  preparing: 'On the Grill',
  ready: 'Ready for Pickup',
  picked_up: 'Picked Up',
  cancelled: 'Cancelled',
};

const NEXT_STAGE: Partial<Record<OrderStatus, OrderStatus>> = {
  received: 'preparing',
  preparing: 'ready',
  ready: 'picked_up',
};

export const OrderTracker: React.FC<OrderTrackerProps> = ({
  orders,
  activeOrder,
  onSelectOrder,
  onLocalStatusChange,
  user,
  onSignIn,
  onSignOut,
}) => {
  const [searchCode, setSearchCode] = useState('');
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [previewStage, setPreviewStage] = useState<OrderStatus | null>(null);
  const [activeTab, setActiveTab] = useState<'track' | 'kitchen'>('track');

  const isAdmin = isAdminUser(user?.email, user?.emailVerified);
  const displayedOrder = activeOrder ?? orders[0] ?? null;

  const effectiveStatus =
    displayedOrder && previewStage ? previewStage : displayedOrder?.status ?? 'received';

  const stepIndex = useMemo(() => {
    const idx = STEPS.findIndex((s) => s.key === effectiveStatus);
    return idx >= 0 ? idx : 0;
  }, [effectiveStatus]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    const normalized = searchCode.trim().toUpperCase();
    if (!normalized) return;

    const matchLocal = orders.find((o) => o.orderCode.toUpperCase() === normalized);
    if (matchLocal) {
      onSelectOrder(matchLocal);
      setPreviewStage(null);
      return;
    }

    if (!user?.emailVerified) {
      setSearchError('No matching order in this browser session. Sign in to search cloud orders.');
      return;
    }

    setSearching(true);
    try {
      const found = await lookupCloudOrderByCode(normalized, user.uid, isAdmin);
      if (!found) {
        setSearchError(`No pickup order found for code ${normalized}.`);
      } else {
        onSelectOrder(found);
        setPreviewStage(null);
      }
    } catch {
      setSearchError('Could not look up that order right now.');
    } finally {
      setSearching(false);
    }
  };

  const handleStatusUpdate = async (order: OrderRecord, next: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, next, order.isLocalOnly);
      if (order.isLocalOnly) {
        onLocalStatusChange(order.id, next);
      }
      setPreviewStage(null);
    } catch {
      // Logged via handleFirestoreError
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section id="track" className="py-20 md:py-28 bg-[#08082B] text-[#FFFFFF]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#FFFFFF]/12">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-2">
              Live Pickup Tracking
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Track your order to the counter
            </h2>
            <p className="mt-2 text-sm text-[#E9E5F0] max-w-xl">
              Enter your pickup code to follow live kitchen progress across Namirembe, Kira, Kisasi, and Matugga.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 shrink-0">
            {isAdmin && (
              <div className="flex items-center gap-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab('track')}
                  className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'track'
                      ? 'text-[#F5D600] border-[#F5D600]'
                      : 'text-[#E9E5F0]/70 border-transparent hover:text-[#FFFFFF]'
                  }`}
                >
                  Customer View
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('kitchen')}
                  className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'kitchen'
                      ? 'text-[#F5D600] border-[#F5D600]'
                      : 'text-[#E9E5F0]/70 border-transparent hover:text-[#FFFFFF]'
                  }`}
                >
                  Kitchen Board ({orders.length})
                </button>
              </div>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9E5F0] hover:text-[#F5D600] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="px-4 py-2 rounded-lg bg-[#650078] text-[#FFFFFF] text-xs font-bold hover:bg-[#F5D600] hover:text-[#08082B] transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>

        {/* Open Underline Search Input */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row sm:items-center gap-4 py-6 border-b border-[#FFFFFF]/12 max-w-xl"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#F5D600] absolute left-0 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Enter pickup code (e.g. OTG-48291)"
              className="w-full h-10 pl-7 pr-2 bg-transparent border-b border-[#FFFFFF]/25 text-sm font-mono-num uppercase text-[#FFFFFF] placeholder:normal-case placeholder:font-sans placeholder:text-[#E9E5F0]/50 focus:outline-none focus:border-[#F5D600]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="h-10 px-5 rounded-lg bg-[#F5D600] text-[#08082B] text-xs font-extrabold hover:bg-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            {searching ? 'Checking...' : 'Find Order'}
          </button>
        </form>
        {searchError && (
          <p role="alert" className="text-xs text-[#F5D600] font-semibold mt-3">
            {searchError}
          </p>
        )}

        {/* Kitchen Queue (Open Hairline Rows) */}
        {isAdmin && activeTab === 'kitchen' ? (
          <div className="pt-8">
            <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-4">
              Live Branch Kitchen Queue
            </p>
            {orders.length === 0 ? (
              <p className="py-8 text-sm text-[#E9E5F0]/80">
                No pickup orders yet. Place a test order from the menu to see it appear live here.
              </p>
            ) : (
              <div className="divide-y divide-[#FFFFFF]/12">
                {orders.map((order) => {
                  const next = NEXT_STAGE[order.status];
                  return (
                    <div
                      key={order.id}
                      className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#E9E5F0]/80">
                          <span className="font-mono-num font-bold text-sm text-[#F5D600]">
                            {order.orderCode}
                          </span>
                          <span>· {order.branch}</span>
                          <span>· {order.customerName}</span>
                          <span className="font-mono-num">· {order.customerPhone}</span>
                        </div>
                        <p className="text-sm text-[#FFFFFF]">
                          {order.itemSummary.join(', ')}
                        </p>
                        <p className="text-xs text-[#E9E5F0]/75">
                          <strong className="text-[#F5D600]">{STATUS_LABEL[order.status]}</strong> · {order.pickupSlot} · {formatUgx(order.totalUgx)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        {next && (
                          <button
                            type="button"
                            disabled={updatingId === order.id}
                            onClick={() => void handleStatusUpdate(order, next)}
                            className="px-4 py-2 rounded-lg bg-[#F5D600] text-[#08082B] text-xs font-bold hover:bg-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
                          >
                            Mark {STATUS_LABEL[next]}
                          </button>
                        )}
                        {order.status === 'received' && (
                          <button
                            type="button"
                            disabled={updatingId === order.id}
                            onClick={() => void handleStatusUpdate(order, 'cancelled')}
                            className="text-xs font-semibold text-[#E9E5F0] hover:text-[#F5D600] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Open Block-Free Customer Tracker */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 items-start">
            <div className="lg:col-span-8">
              {!displayedOrder ? (
                <div className="py-10">
                  <p className="font-display text-xl font-bold text-[#FFFFFF]">
                    No active pickup order yet
                  </p>
                  <p className="text-sm text-[#E9E5F0]/80 mt-1 max-w-md">
                    Add items from the menu and place a pickup order to receive your live tracking code here.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#FFFFFF]/12">
                    <div>
                      <p className="text-xs text-[#E9E5F0]/80">
                        {displayedOrder.branch} Branch · {displayedOrder.pickupSlot}
                        {displayedOrder.isLocalOnly ? ' · Saved on this device' : ' · Live cloud order'}
                      </p>
                      <h3 className="font-display text-3xl font-extrabold text-[#FFFFFF] mt-1 font-mono-num">
                        {displayedOrder.orderCode}
                      </h3>
                      <p className="text-sm text-[#E9E5F0] mt-1">
                        Pickup for <strong className="text-[#FFFFFF]">{displayedOrder.customerName}</strong> · {displayedOrder.paymentMethod}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-bold text-[#FFFFFF]">
                        {STATUS_LABEL[effectiveStatus]}
                        {previewStage ? ' (Preview)' : ''}
                      </p>
                      <p className="font-mono-num text-xl font-extrabold text-[#F5D600] mt-0.5">
                        {formatUgx(displayedOrder.totalUgx)}
                      </p>
                    </div>
                  </div>

                  {effectiveStatus === 'cancelled' ? (
                    <div className="flex items-center gap-3 text-[#FFFFFF] py-3">
                      <XCircle className="w-5 h-5 shrink-0 text-[#F5D600]" />
                      <p className="text-sm font-medium">
                        This pickup order has been cancelled. Place a fresh order anytime from the menu.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                        {STEPS.map((step, idx) => {
                          const done = idx < stepIndex;
                          const active = idx === stepIndex;
                          const Icon =
                            idx === 0
                              ? Clock
                              : idx === 1
                              ? ChefHat
                              : idx === 2
                              ? PackageCheck
                              : CheckCircle2;
                          return (
                            <div key={step.key} className="flex sm:flex-col gap-3 sm:gap-2">
                              <Icon
                                className={`w-5 h-5 shrink-0 ${
                                  done || active ? 'text-[#F5D600]' : 'text-[#E9E5F0]/40'
                                }`}
                              />
                              <div>
                                <p
                                  className={`text-sm font-bold ${
                                    done || active ? 'text-[#FFFFFF]' : 'text-[#E9E5F0]/50'
                                  }`}
                                >
                                  {step.label}
                                </p>
                                <p className="text-xs text-[#E9E5F0]/75 leading-snug mt-0.5">
                                  {step.desc}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-6 h-[3px] w-full bg-[#FFFFFF]/12 overflow-hidden">
                        <motion.div
                          className="h-full bg-[#F5D600]"
                          initial={false}
                          animate={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
                          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#FFFFFF]/12">
                    <p className="text-xs font-semibold text-[#E9E5F0]/75 mb-2">
                      Items ({displayedOrder.totalCount})
                    </p>
                    <ul className="space-y-1 text-sm text-[#FFFFFF]">
                      {displayedOrder.itemSummary.map((line, i) => (
                        <li key={`${displayedOrder.id}-item-${i}`}>{line}</li>
                      ))}
                    </ul>
                    {displayedOrder.notes && (
                      <p className="text-xs text-[#F5D600] mt-2">
                        Note: {displayedOrder.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <span className="text-[#E9E5F0]/60">Preview stage:</span>
                      {STEPS.map((s) => (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() =>
                            setPreviewStage(previewStage === s.key ? null : s.key)
                          }
                          className={`font-semibold transition-colors cursor-pointer ${
                            previewStage === s.key
                              ? 'text-[#F5D600] underline underline-offset-4'
                              : 'text-[#E9E5F0]/75 hover:text-[#FFFFFF]'
                          }`}
                        >
                          {s.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>

                    {displayedOrder.status === 'received' && (
                      <button
                        type="button"
                        disabled={updatingId === displayedOrder.id}
                        onClick={() => void handleStatusUpdate(displayedOrder, 'cancelled')}
                        className="text-xs font-bold text-[#F5D600] hover:underline cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Open Hairline Recent Orders List */}
            <aside className="lg:col-span-4 lg:border-l lg:border-[#FFFFFF]/12 lg:pl-8">
              <p className="font-display text-base font-bold text-[#FFFFFF] mb-4">
                Recent Orders
              </p>
              {orders.length === 0 ? (
                <p className="text-xs text-[#E9E5F0]/70 leading-relaxed">
                  Your placed pickup orders appear here automatically so you can check progress anytime.
                </p>
              ) : (
                <ul className="divide-y divide-[#FFFFFF]/12">
                  {orders.slice(0, 6).map((order) => {
                    const selected = displayedOrder?.id === order.id;
                    return (
                      <li key={order.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectOrder(order);
                            setPreviewStage(null);
                          }}
                          className="w-full text-left py-3.5 transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono-num text-xs font-bold ${
                                selected ? 'text-[#F5D600]' : 'text-[#FFFFFF] group-hover:text-[#F5D600]'
                              }`}
                            >
                              {order.orderCode}
                            </span>
                            <span className="text-[11px] font-medium text-[#E9E5F0]/80">
                              {STATUS_LABEL[order.status]}
                            </span>
                          </div>
                          <p className="text-xs text-[#E9E5F0]/70 mt-1 truncate">
                            {order.branch} · {order.totalCount} items · {formatUgx(order.totalUgx)}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
