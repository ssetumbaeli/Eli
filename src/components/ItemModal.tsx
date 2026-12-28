import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { SODA_OPTIONS, formatUgx } from '../data/menu';
import type { CartItem, MenuItem } from '../types';

interface ItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (cartItem: CartItem, originX: number, originY: number) => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({ item, onClose, onAdd }) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [selectedDrink, setSelectedDrink] = useState(SODA_OPTIONS[0]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!item) return;
    setSelectedVariantIdx(0);
    setQuantity(1);
    setNote('');
    setSelectedDrink(SODA_OPTIONS[0]);
    if (item.flavors?.length) setSelectedOption(item.flavors[0]);
    else if (item.toppings?.length) setSelectedOption(item.toppings[0]);
    else if (item.spiceOptions?.length) setSelectedOption(item.spiceOptions[0]);
    else setSelectedOption('');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const includesDrink =
    item?.category === 'Submarine Combos' || item?.category === 'Loaded Rolex';

  const activeVariant = item?.variants?.[selectedVariantIdx];
  const unitPrice = activeVariant ? activeVariant.priceUgx : (item?.priceUgx ?? 0);

  const optionLabel = item?.flavors?.length
    ? 'Choose Flavor'
    : item?.toppings?.length
    ? 'Choose Topping'
    : item?.spiceOptions?.length
    ? 'Sauce & Style'
    : null;

  const optionsList = item?.flavors ?? item?.toppings ?? item?.spiceOptions ?? [];

  const handleConfirm = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!item) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const combinedOption = activeVariant
      ? selectedOption
        ? `${activeVariant.label} · ${selectedOption}`
        : activeVariant.label
      : selectedOption || undefined;

    const key = [
      item.id,
      combinedOption ?? '',
      includesDrink ? selectedDrink : '',
      note.trim(),
    ].join('|');

    onAdd(
      {
        key,
        menuItemId: item.id,
        number: item.number,
        name: item.name,
        image: item.flavorImages?.[selectedOption] ?? item.image,
        unitPriceUgx: unitPrice,
        quantity,
        selectedOption: combinedOption,
        selectedDrink: includesDrink ? selectedDrink : undefined,
        note: note.trim() || undefined,
      },
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-modal-title"
          data-lenis-prevent
        >
          <div
            className="absolute inset-0 bg-[#08082B]/80 backdrop-blur-[3px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative z-10 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-[#111111] text-[#FFFFFF] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#650078]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customization"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#08082B]/90 text-[#FFFFFF] border border-[#650078] flex items-center justify-center shadow-sm hover:bg-[#F5D600] hover:text-[#08082B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/10] w-full overflow-hidden bg-[#08082B] relative">
              <img
                src={item.flavorImages?.[selectedOption] ?? item.image}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-opacity duration-200"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#08082B]/35 to-transparent" />
              <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-3 text-[#FFFFFF]">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#F5D600]">
                    {item.category}
                    {item.number ? ` · No. ${item.number}` : ''}
                  </p>
                  <h2 id="item-modal-title" className="font-display text-2xl font-bold leading-tight">
                    {item.name}
                  </h2>
                </div>
                <span className="font-mono-num text-base font-bold bg-[#F5D600] text-[#08082B] px-2.5 py-1 rounded-md whitespace-nowrap">
                  {formatUgx(unitPrice)}
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <p className="text-sm text-[#E9E5F0] leading-relaxed">
                {item.shortNote}
                {item.includes ? (
                  <span className="block mt-1 text-[#F5D600] font-semibold">
                    {item.includes}
                  </span>
                ) : null}
              </p>

              {item.variants && item.variants.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#FFFFFF] mb-2">Choose Size</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {item.variants.map((v, idx) => {
                      const active = selectedVariantIdx === idx;
                      return (
                        <button
                          key={v.label}
                          type="button"
                          onClick={() => setSelectedVariantIdx(idx)}
                          className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#F5D600] text-[#08082B] border-[#F5D600]'
                              : 'bg-[#08082B] text-[#FFFFFF] border-[#650078]/70 hover:border-[#F5D600]'
                          }`}
                        >
                          <span className="block text-sm font-bold">{v.label}</span>
                          <span
                            className={`font-mono-num text-xs font-semibold ${
                              active ? 'text-[#08082B]' : 'text-[#F5D600]'
                            }`}
                          >
                            {formatUgx(v.priceUgx)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {optionLabel && optionsList.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#FFFFFF] mb-2">{optionLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {optionsList.map((opt) => {
                      const active = selectedOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOption(opt)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#F5D600] text-[#08082B] border-[#F5D600]'
                              : 'bg-[#08082B] text-[#FFFFFF] border-[#650078]/70 hover:border-[#F5D600]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {includesDrink && (
                <div>
                  <p className="text-xs font-bold text-[#FFFFFF] mb-2">
                    Included Soft Drink
                  </p>
                  <select
                    value={selectedDrink}
                    onChange={(e) => setSelectedDrink(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#08082B] border border-[#650078]/80 text-sm text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                  >
                    {SODA_OPTIONS.map((drink) => (
                      <option key={drink} value={drink}>
                        {drink}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="item-note"
                  className="block text-xs font-bold text-[#FFFFFF] mb-1.5"
                >
                  Kitchen Note (optional)
                </label>
                <input
                  id="item-note"
                  type="text"
                  maxLength={100}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. No onions, extra hot chili, cut in half"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#08082B] border border-[#650078]/80 text-sm text-[#FFFFFF] placeholder:text-[#E9E5F0]/50 focus:outline-none focus:ring-2 focus:ring-[#F5D600]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-[#650078]/50">
                <div className="flex items-center bg-[#08082B] border border-[#650078]/80 rounded-lg">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center text-[#FFFFFF] hover:bg-[#650078] rounded-l-lg cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num w-8 text-center text-sm font-bold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-10 h-11 flex items-center justify-center text-[#FFFFFF] hover:bg-[#650078] rounded-r-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex-1 h-11 px-5 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-extrabold hover:bg-[#FFFFFF] transition-colors flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>Add to Pickup Cart</span>
                  <span className="font-mono-num">
                    {formatUgx(unitPrice * quantity)}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
