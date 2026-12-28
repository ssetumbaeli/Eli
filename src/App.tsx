import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight,
  Clock,
  MapPin,
  Menu as MenuIcon,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';

import { BrandMark } from './components/BrandMark';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExplodedView } from './components/ExplodedView';
import { GravityHeadline } from './components/GravityHeadline';
import { ItemModal } from './components/ItemModal';
import { OrderTracker } from './components/OrderTracker';
import { PageLoader } from './components/PageLoader';
import { PageRoad } from './components/PageRoad';
import {
  ParticleScatter,
  type ParticleScatterHandle,
} from './components/ParticleScatter';
import { PhotoTunnel } from './components/PhotoTunnel';

import boomMaskTop from './assets/boom_mask_top.png';
import boomMaskMid from './assets/boom_mask_mid.png';
import boomMaskBot from './assets/boom_mask_bot.png';

import {
  BRANCHES,
  MENU_CATEGORIES,
  MENU_ITEMS,
  SODA_OPTIONS,
  formatUgx,
} from './data/menu';
import { auth, googleProvider, testFirestoreConnection } from './lib/firebase';
import {
  isAdminUser,
  loadLocalOrders,
  subscribeToOrders,
  updateLocalOrderStatus,
} from './lib/orders';
import type {
  BranchName,
  CartItem,
  MenuCategory,
  MenuItem,
  OrderRecord,
  OrderStatus,
} from './types';

gsap.registerPlugin(ScrollTrigger);

const CART_STORAGE_KEY = 'otg_cart_v1';

function readSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const particlesRef = useRef<ParticleScatterHandle | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  const [selectedBranch, setSelectedBranch] = useState<BranchName>('Namirembe');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>(() => readSavedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showLoader, setShowLoader] = useState(true);
  const [hoveredHeroSlice, setHoveredHeroSlice] = useState<'top' | 'mid' | 'bot' | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadLocalOrders());
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user?.emailVerified) {
      setOrders(loadLocalOrders());
      return;
    }

    const admin = isAdminUser(user.email, user.emailVerified);
    const unsub = subscribeToOrders(
      user.uid,
      admin,
      (cloudOrders) => {
        const localGuests = loadLocalOrders().filter((o) => o.isLocalOnly);
        const merged = [...cloudOrders, ...localGuests].sort(
          (a, b) => b.createdAtMs - a.createdAtMs
        );
        setOrders(merged);
        setActiveOrder((prev) => {
          if (!prev) return merged[0] ?? null;
          return merged.find((o) => o.id === prev.id) ?? merged[0] ?? null;
        });
      },
      () => {
        setOrders(loadLocalOrders());
      }
    );

    return () => unsub();
  }, [authReady, user]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-float-a', {
        y: -22,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      gsap.to('.hero-float-b', {
        y: 24,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });

      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((element) => {
        const speed = Number(element.dataset.parallaxSpeed ?? 0.08);
        const direction = speed < 0 ? -1 : 1;
        const distance = Math.min(110, Math.max(24, Math.abs(speed) * 360));
        const trigger = element.closest<HTMLElement>('[data-parallax-section]') ?? element;

        gsap.fromTo(
          element,
          { y: -distance * direction },
          {
            y: distance * direction,
            ease: 'none',
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }, document.body);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google for live cloud tracking.');
    } catch {
      showToast('Sign-in cancelled or blocked by browser.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out.');
  };

  const handleAddCartItem = (
    incoming: CartItem,
    originX?: number,
    originY?: number
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.key === incoming.key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(20, next[idx].quantity + incoming.quantity),
        };
        return next;
      }
      return [...prev, incoming];
    });

    if (originX !== undefined && originY !== undefined) {
      particlesRef.current?.burst(originX, originY, 22, 0.85);
    }
    showToast(`Added ${incoming.name} to pickup cart.`);
  };

  const handleQuickAdd = (
    item: MenuItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const needsCustom =
      Boolean(item.variants?.length) ||
      Boolean(item.flavors?.length) ||
      Boolean(item.toppings?.length);
    if (needsCustom) {
      setCustomizingItem(item);
      return;
    }

    const includesDrink =
      item.category === 'Submarine Combos' || item.category === 'Loaded Rolex';

    handleAddCartItem(
      {
        key: `${item.id}|default|${includesDrink ? SODA_OPTIONS[0] : ''}`,
        menuItemId: item.id,
        number: item.number,
        name: item.name,
        image: item.image,
        unitPriceUgx: item.priceUgx,
        quantity: 1,
        selectedDrink: includesDrink ? SODA_OPTIONS[0] : undefined,
      },
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, Math.min(20, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleOrderPlaced = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    setActiveOrder(order);
    particlesRef.current?.burst(
      window.innerWidth / 2,
      window.innerHeight * 0.38,
      54,
      1.35
    );
    showToast(`Order ${order.orderCode} sent to ${order.branch} branch!`);
    window.setTimeout(() => scrollToSection('track'), 220);
  };

  const handleLocalStatusChange = (orderId: string, status: OrderStatus) => {
    const updated = updateLocalOrderStatus(orderId, status);
    setOrders(updated);
    setActiveOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, status, updatedAtMs: Date.now() } : prev
    );
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shortNote.toLowerCase().includes(q) ||
        (item.number ? String(item.number) === q : false)
      );
    });
  }, [selectedCategory, searchQuery]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const currentBranchInfo = BRANCHES.find((b) => b.name === selectedBranch);

  return (
    <ErrorBoundary>
      {showLoader && <PageLoader onComplete={() => setShowLoader(false)} />}
      <div className="min-h-screen bg-[#08082B] text-[#FFFFFF] relative">
        <ParticleScatter ref={particlesRef} />
        <PageRoad onNavigate={scrollToSection} />

        {/* TOP BAR CONTRACT: Exact 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-50 bg-[#08082B]/95 backdrop-blur-md border-b border-[#FFFFFF]/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D600] rounded-md shrink-0"
            >
              <BrandMark size="sm" />
            </button>

            <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#E9E5F0]">
              <button
                type="button"
                onClick={() => scrollToSection('menu')}
                className="hover:text-[#F5D600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('tunnel')}
                className="hover:text-[#F5D600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Photo Tunnel
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('exploded')}
                className="hover:text-[#F5D600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Spotlight
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('track')}
                className="hover:text-[#F5D600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('branches')}
                className="hover:text-[#F5D600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Branches
              </button>
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-extrabold hover:bg-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Cart</span>
                <span className="font-mono-num">({cartCount})</span>
              </button>

              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="md:hidden w-9 h-9 flex items-center justify-center text-[#FFFFFF] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="md:hidden bg-[#08082B] border-t border-[#FFFFFF]/10 px-5 py-3 flex flex-col divide-y divide-[#FFFFFF]/10"
              >
                {[
                  ['menu', 'Menu'],
                  ['tunnel', 'Photo Tunnel'],
                  ['exploded', 'Spotlight'],
                  ['track', 'Track Order'],
                  ['branches', 'Branches'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollToSection(id)}
                    className="text-left py-3 text-sm font-semibold text-[#FFFFFF] hover:text-[#F5D600] cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* OPEN EDITORIAL HERO (No Card Blocks) */}
        <section
          id="hero"
          ref={heroRef}
          data-parallax-section
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button, a, select, input')) return;
            particlesRef.current?.burst(e.clientX, e.clientY, 24, 0.9);
          }}
          className="relative overflow-hidden otg-hero-bg border-b border-[#FFFFFF]/10 cursor-crosshair"
        >
          <div
            aria-hidden="true"
            data-parallax
            data-parallax-speed="-0.18"
            className="parallax-orb parallax-orb-one"
          />
          <div
            aria-hidden="true"
            data-parallax
            data-parallax-speed="0.12"
            className="parallax-orb parallax-orb-two"
          />
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Open Typography */}
              <div
                data-parallax
                data-parallax-speed="0.04"
                className="lg:col-span-6 space-y-6"
              >
                <p className="hero-stagger text-xs font-semibold tracking-wider text-[#F5D600]">
                  Namirembe · Kira · Kisasi · Matugga
                </p>

                <div className="hero-stagger">
                  <GravityHeadline />
                </div>

                <p className="hero-stagger text-base sm:text-lg text-[#E9E5F0] max-w-xl leading-relaxed">
                  Submarine Combos with chips & soda, Loaded Rolex, fresh salads, Hotdog Boba, popcorn, ice cream, and milkshakes — prepared warm for fast pickup.
                </p>

                <div className="hero-stagger flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => scrollToSection('menu')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-extrabold hover:bg-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Order for Pickup</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('track')}
                    className="text-sm font-bold text-[#FFFFFF] hover:text-[#F5D600] underline decoration-[#650078] decoration-2 underline-offset-8 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Track Order
                  </button>
                </div>

                {/* Open Inline Branch Switcher (Zero Box) */}
                <div className="hero-stagger pt-5 border-t border-[#FFFFFF]/15">
                  <p className="text-xs text-[#E9E5F0]/80 mb-2.5">
                    Pickup branch · ~{currentBranchInfo?.avgWaitMin ?? 12} mins at {currentBranchInfo?.pickupDesk}
                  </p>
                  <div className="flex flex-wrap items-center gap-5">
                    {BRANCHES.map((branch) => {
                      const active = selectedBranch === branch.name;
                      return (
                        <button
                          key={branch.name}
                          type="button"
                          onClick={() => setSelectedBranch(branch.name)}
                          className={`pb-1 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'text-[#F5D600] border-[#F5D600]'
                              : 'text-[#E9E5F0]/75 border-transparent hover:text-[#FFFFFF]'
                          }`}
                        >
                          {branch.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Boomerang-Shaped Food Formation (exact 3-part silhouette from user's Three-Tone Boomerang reference) */}
              <div className="lg:col-span-6 relative w-full max-w-[440px] mx-auto lg:ml-auto lg:mr-0 select-none hero-float-a">
                <svg
                  viewBox="0 0 415 600"
                  className="w-full max-w-[360px] sm:max-w-[390px] mx-auto h-auto overflow-visible"
                  role="group"
                  aria-label="Featured dishes shaped like the three-tone On The Go boomerang"
                >
                  <defs>
                    <mask id="otg-exact-mask-top" maskUnits="userSpaceOnUse" x="0" y="0" width="415" height="600">
                      <image href={boomMaskTop} x="0" y="0" width="415" height="600" />
                    </mask>
                    <mask id="otg-exact-mask-mid" maskUnits="userSpaceOnUse" x="0" y="0" width="415" height="600">
                      <image href={boomMaskMid} x="0" y="0" width="415" height="600" />
                    </mask>
                    <mask id="otg-exact-mask-bot" maskUnits="userSpaceOnUse" x="0" y="0" width="415" height="600">
                      <image href={boomMaskBot} x="0" y="0" width="415" height="600" />
                    </mask>
                  </defs>

                  {/* Segment 1 (Top Wing) — BBQ Steak Salad */}
                  <g
                    mask="url(#otg-exact-mask-top)"
                    role="button"
                    tabIndex={0}
                    aria-label="Order BBQ Steak Salad — UGX 13,000"
                    onClick={() => setCustomizingItem(MENU_ITEMS[14])}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCustomizingItem(MENU_ITEMS[14]);
                      }
                    }}
                    onMouseEnter={() => setHoveredHeroSlice('top')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <image
                      href={MENU_ITEMS[14].image}
                      x="-6"
                      y="0"
                      width="340"
                      height="268"
                      preserveAspectRatio="xMidYMid slice"
                      style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                        transform: hoveredHeroSlice === 'top' ? 'scale(1.06)' : 'scale(1)',
                        filter: hoveredHeroSlice && hoveredHeroSlice !== 'top' ? 'brightness(0.72)' : 'brightness(1)',
                        transition: 'transform 340ms cubic-bezier(0.22,1,0.36,1), filter 280ms ease',
                      }}
                    />
                  </g>

                  {/* Segment 2 (Center Right Curve / Nose) — Submarine Chicken BBQ */}
                  <g
                    mask="url(#otg-exact-mask-mid)"
                    role="button"
                    tabIndex={0}
                    aria-label="Order Submarine Chicken BBQ — UGX 13,000"
                    onClick={() => setCustomizingItem(MENU_ITEMS[0])}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCustomizingItem(MENU_ITEMS[0]);
                      }
                    }}
                    onMouseEnter={() => setHoveredHeroSlice('mid')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <image
                      href={MENU_ITEMS[0].image}
                      x="122"
                      y="172"
                      width="330"
                      height="360"
                      preserveAspectRatio="xMidYMid slice"
                      style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                        transform: hoveredHeroSlice === 'mid' ? 'scale(1.06)' : 'scale(1)',
                        filter: hoveredHeroSlice && hoveredHeroSlice !== 'mid' ? 'brightness(0.72)' : 'brightness(1)',
                        transition: 'transform 340ms cubic-bezier(0.22,1,0.36,1), filter 280ms ease',
                      }}
                    />
                  </g>

                  {/* Segment 3 (Lower Teardrop Wing) — Chicken Rolex + Soda */}
                  <g
                    mask="url(#otg-exact-mask-bot)"
                    role="button"
                    tabIndex={0}
                    aria-label="Order Grilled Chicken Rolex + Soda — UGX 9,000"
                    onClick={() => setCustomizingItem(MENU_ITEMS[7])}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setCustomizingItem(MENU_ITEMS[7]);
                      }
                    }}
                    onMouseEnter={() => setHoveredHeroSlice('bot')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <image
                      href={MENU_ITEMS[7].image}
                      x="-16"
                      y="300"
                      width="270"
                      height="308"
                      preserveAspectRatio="xMidYMid slice"
                      style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'center',
                        transform: hoveredHeroSlice === 'bot' ? 'scale(1.06)' : 'scale(1)',
                        filter: hoveredHeroSlice && hoveredHeroSlice !== 'bot' ? 'brightness(0.72)' : 'brightness(1)',
                        transition: 'transform 340ms cubic-bezier(0.22,1,0.36,1), filter 280ms ease',
                      }}
                    />
                  </g>
                </svg>

                {/* Open, Clean Interactive Labels aligned right below the boomerang (zero boxy cards) */}
                <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#FFFFFF]/15 pt-4">
                  <button
                    type="button"
                    onClick={() => setCustomizingItem(MENU_ITEMS[14])}
                    onMouseEnter={() => setHoveredHeroSlice('top')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="text-left group cursor-pointer focus:outline-none"
                  >
                    <p className="text-[10px] font-bold tracking-wider uppercase text-[#E9E5F0]/60">
                      Top Wing
                    </p>
                    <p
                      className={`font-display text-xs sm:text-sm font-bold leading-snug mt-0.5 transition-colors ${
                        hoveredHeroSlice === 'top' ? 'text-[#F5D600]' : 'text-[#FFFFFF] group-hover:text-[#F5D600]'
                      }`}
                    >
                      BBQ Steak Salad
                    </p>
                    <p className="font-mono-num text-[11px] sm:text-xs font-bold text-[#F5D600]">
                      13,000
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustomizingItem(MENU_ITEMS[0])}
                    onMouseEnter={() => setHoveredHeroSlice('mid')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="text-left group cursor-pointer focus:outline-none"
                  >
                    <p className="text-[10px] font-bold tracking-wider uppercase text-[#F5D600]">
                      Center Tip
                    </p>
                    <p
                      className={`font-display text-xs sm:text-sm font-bold leading-snug mt-0.5 transition-colors ${
                        hoveredHeroSlice === 'mid' ? 'text-[#F5D600]' : 'text-[#FFFFFF] group-hover:text-[#F5D600]'
                      }`}
                    >
                      Chicken BBQ Sub
                    </p>
                    <p className="font-mono-num text-[11px] sm:text-xs font-bold text-[#F5D600]">
                      UGX 13,000
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCustomizingItem(MENU_ITEMS[7])}
                    onMouseEnter={() => setHoveredHeroSlice('bot')}
                    onMouseLeave={() => setHoveredHeroSlice(null)}
                    className="text-left group cursor-pointer focus:outline-none"
                  >
                    <p className="text-[10px] font-bold tracking-wider uppercase text-[#E9E5F0]/60">
                      Lower Wing
                    </p>
                    <p
                      className={`font-display text-xs sm:text-sm font-bold leading-snug mt-0.5 transition-colors ${
                        hoveredHeroSlice === 'bot' ? 'text-[#F5D600]' : 'text-[#FFFFFF] group-hover:text-[#F5D600]'
                      }`}
                    >
                      Chicken Rolex + Soda
                    </p>
                    <p className="font-mono-num text-[11px] sm:text-xs font-bold text-[#F5D600]">
                      9,000
                    </p>
                  </button>
                </div>
              </div>
            </div>

            {/* Clean Inline Key Information Line (Zero Boxes) */}
            <div className="mt-14 pt-6 border-t border-[#FFFFFF]/15 flex flex-wrap items-center justify-between gap-6 text-xs text-[#E9E5F0]">
              <span>
                <strong className="font-mono-num text-base text-[#F5D600] mr-1.5">27</strong>
                counter menu items
              </span>
              <span>
                <strong className="font-mono-num text-base text-[#F5D600] mr-1.5">UGX 13,000+</strong>
                Submarine Combos w/ chips & soda
              </span>
              <span>
                <strong className="font-mono-num text-base text-[#F5D600] mr-1.5">UGX 7,000+</strong>
                Loaded Rolex + chilled soda
              </span>
              <span>
                <strong className="font-mono-num text-base text-[#F5D600] mr-1.5">10–14 min</strong>
                typical pickup prep
              </span>
            </div>
          </div>
        </section>

        {/* OPEN MENU SECTION (Zero Card Blocks — Clean Editorial Grid) */}
        <section
          id="menu"
          data-parallax-section
          className="relative overflow-hidden py-20 md:py-28 bg-[#08082B]"
        >
          <div
            aria-hidden="true"
            data-parallax
            data-parallax-speed="-0.14"
            className="parallax-orb parallax-orb-menu"
          />
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FFFFFF]/12">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-2">
                  Official Counter Menu
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFFFFF] text-balance">
                  Fresh food, ready for pickup
                </h2>
              </div>

              <div className="relative w-full lg:w-64 shrink-0">
                <Search className="w-4 h-4 text-[#F5D600] absolute left-0 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dish or #number..."
                  className="w-full h-10 pl-7 pr-2 bg-transparent border-b border-[#FFFFFF]/25 text-sm text-[#FFFFFF] placeholder:text-[#E9E5F0]/50 focus:outline-none focus:border-[#F5D600]"
                />
              </div>
            </div>

            {/* Clean Category Underline Tabs */}
            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-5 border-b border-[#FFFFFF]/12 mb-12">
              {(['All', ...MENU_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative pb-1.5 text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-[#F5D600]' : 'text-[#E9E5F0]/75 hover:text-[#FFFFFF]'
                    }`}
                  >
                    {cat}
                    {active && (
                      <motion.span
                        layoutId="menu-tab-underline"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#F5D600]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Block-Free Menu Items Grid */}
            {filteredItems.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-display text-lg font-bold text-[#FFFFFF]">
                  No dishes matched &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-3 text-sm font-bold text-[#F5D600] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div
                data-parallax
                data-parallax-speed="0.035"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
              >
                {filteredItems.map((item) => (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={() => setCustomizingItem(item)}
                    className="group flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#111111]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="pt-4 pb-5 border-b border-[#FFFFFF]/12 flex-1 flex flex-col">
                      <p className="text-[11px] font-medium text-[#E9E5F0]/70 mb-1">
                        {item.category}
                        {item.number ? ` · No. ${item.number}` : ''}
                        {' · '}
                        {item.prepMinutes} min
                      </p>

                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-lg font-extrabold text-[#FFFFFF] leading-snug group-hover:text-[#F5D600] transition-colors">
                          {item.name}
                        </h3>
                        <span className="font-mono-num text-sm font-extrabold text-[#F5D600] whitespace-nowrap shrink-0">
                          {formatUgx(item.priceUgx)}
                        </span>
                      </div>

                      <p className="text-xs text-[#E9E5F0]/80 leading-relaxed mt-1.5 line-clamp-2">
                        {item.shortNote}
                      </p>

                      <div className="mt-auto pt-3.5">
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(item, e)}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F5D600] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {item.variants?.length || item.flavors?.length
                              ? 'Choose options'
                              : 'Add to cart'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* OPEN 3D PHOTO TUNNEL */}
        <PhotoTunnel onSelectItem={(item) => setCustomizingItem(item)} />

        {/* OPEN EXPLODED VIEW */}
        <ExplodedView onSelectItem={(item) => setCustomizingItem(item)} />

        {/* OPEN ORDER TRACKING */}
        <OrderTracker
          orders={orders}
          activeOrder={activeOrder}
          onSelectOrder={(order) => setActiveOrder(order)}
          onLocalStatusChange={handleLocalStatusChange}
          user={user}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        {/* OPEN BRANCHES INFORMATION (Zero Card Blocks) */}
        <section
          id="branches"
          data-parallax-section
          className="relative overflow-hidden py-20 bg-[#08082B] border-t border-[#FFFFFF]/12"
        >
          <div
            aria-hidden="true"
            data-parallax
            data-parallax-speed="0.16"
            className="parallax-orb parallax-orb-branches"
          />
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="pb-8 border-b border-[#FFFFFF]/12 mb-10">
              <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-2">
                Pickup Locations
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFFFFF]">
                Four counters across Kampala
              </h2>
            </div>

            <div
              data-parallax
              data-parallax-speed="-0.04"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10"
            >
              {BRANCHES.map((branch) => {
                const isActive = selectedBranch === branch.name;
                return (
                  <div key={branch.name} className="flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h3
                        className={`font-display text-xl font-extrabold ${
                          isActive ? 'text-[#F5D600]' : 'text-[#FFFFFF]'
                        }`}
                      >
                        {branch.name}
                      </h3>
                      <p className="text-xs flex items-start gap-2 text-[#E9E5F0]">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F5D600]" />
                        <span>{branch.area}</span>
                      </p>
                      <p className="text-xs flex items-center gap-2 text-[#E9E5F0]">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-[#F5D600]" />
                        <span>{branch.hours}</span>
                      </p>
                      <p className="text-xs flex items-center gap-2 font-mono-num text-[#E9E5F0]">
                        <Phone className="w-3.5 h-3.5 shrink-0 text-[#F5D600]" />
                        <span>{branch.phone}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBranch(branch.name);
                        showToast(`Switched pickup branch to ${branch.name}.`);
                        scrollToSection('menu');
                      }}
                      className={`w-fit pb-1 text-xs font-extrabold border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#F5D600] border-[#F5D600]'
                          : 'text-[#FFFFFF] border-[#FFFFFF]/30 hover:text-[#F5D600] hover:border-[#F5D600]'
                      }`}
                    >
                      {isActive ? 'Active pickup branch' : 'Order from here'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OPEN FOOTER */}
        <footer className="bg-[#08082B] text-[#FFFFFF] py-10 border-t border-[#FFFFFF]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <BrandMark />
              <p className="text-xs text-[#E9E5F0]/75 mt-2">
                Namirembe · Kira · Kisasi · Matugga
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#E9E5F0]">
              <button
                type="button"
                onClick={() => scrollToSection('menu')}
                className="hover:text-[#F5D600] transition-colors cursor-pointer"
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('tunnel')}
                className="hover:text-[#F5D600] transition-colors cursor-pointer"
              >
                Photo Tunnel
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('exploded')}
                className="hover:text-[#F5D600] transition-colors cursor-pointer"
              >
                Spotlight
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('track')}
                className="hover:text-[#F5D600] transition-colors cursor-pointer"
              >
                Track Order
              </button>
              <span className="text-[#E9E5F0]/55">© {new Date().getFullYear()} ON THE GO</span>
            </div>
          </div>
        </footer>

        <ItemModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onAdd={handleAddCartItem}
        />

        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onClearCart={() => setCart([])}
          user={user}
          onSignIn={handleSignIn}
          onOrderPlaced={handleOrderPlaced}
        />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[95] px-4 py-2.5 rounded-lg bg-[#111111] text-[#FFFFFF] text-xs font-bold shadow-2xl border border-[#F5D600] whitespace-nowrap"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

export default App;
