"use client";

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ArrowRight } from 'lucide-react';
import Link from '@/components/LocaleLink';
import { useCart } from '@/store/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { useFormatPrice } from '@/context/SiteSettingsContext';
import { getProductImage } from '@/types';

/**
 * "Added to cart" prompt: pay now or keep shopping.
 *
 * Driven by `lastAdded` in CartContext, so every add-to-cart button on the
 * site (side panel, product page, wishlist) opens it without wiring each one.
 * Sits above the product panel (z 10001) and below the cart drawer (z 30000).
 */
export function AddedToCartDialog() {
    const { lastAdded, dismissLastAdded, continueShopping, cartCount, subtotal } = useCart();
    const { t } = useLanguage();
    const formatPrice = useFormatPrice();
    const payNowRef = useRef<HTMLAnchorElement>(null);

    const open = lastAdded !== null;

    // Escape closes; focus moves to the primary action so keyboard users land
    // inside the dialog. Listening in the capture phase and stopping there
    // keeps Escape from also reaching the product panel's own handler, so it
    // closes only this prompt, not the panel behind it.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            e.stopPropagation();
            dismissLastAdded();
        };
        window.addEventListener('keydown', onKey, true);
        const focusTimer = setTimeout(() => payNowRef.current?.focus(), 50);
        return () => {
            window.removeEventListener('keydown', onKey, true);
            clearTimeout(focusTimer);
        };
    }, [open, lastAdded?.key, dismissLastAdded]);

    if (typeof document === 'undefined') return null;

    const image = lastAdded ? getProductImage(lastAdded.product) : null;
    const lineTotal = lastAdded ? (Number(lastAdded.saleUnit.selling_price) || 0) * lastAdded.quantity : 0;

    return createPortal(
        <AnimatePresence>
            {lastAdded && (
                <div key="added-to-cart" className="fixed inset-0 z-[20000] flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={dismissLastAdded}
                        className="absolute inset-0 bg-ink/60 backdrop-blur-sm cursor-pointer"
                        aria-hidden="true"
                    />

                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="added-to-cart-title"
                        initial={{ opacity: 0, y: 40, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                        className="relative w-full sm:max-w-[440px] bg-sand text-ink rounded-t-[28px] sm:rounded-[28px] shadow-2xl p-6 sm:p-7"
                    >
                        <button
                            type="button"
                            onClick={dismissLastAdded}
                            aria-label={t('close')}
                            className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors"
                        >
                            <X size={18} />
                        </button>

                        <div className="flex items-center gap-2.5 mb-5 pr-10">
                            <span className="w-7 h-7 rounded-full bg-gold text-ink flex items-center justify-center flex-shrink-0">
                                <Check size={15} strokeWidth={3} />
                            </span>
                            <h2 id="added-to-cart-title" className="text-xs font-black uppercase tracking-widest">
                                {t('addedToCartTitle')}
                            </h2>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl bg-white/60 border border-cocoa/10 p-3 mb-5">
                            <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                {image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={image} alt="" className="w-full h-full object-contain" />
                                ) : (
                                    <span className="text-2xl" aria-hidden="true">☕</span>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="font-display text-base uppercase tracking-tight leading-tight line-clamp-2">
                                    {lastAdded.product.name}
                                </p>
                                {lastAdded.saleUnit.name && lastAdded.saleUnit.name !== lastAdded.product.name && (
                                    <p className="text-[11px] text-ink/55 truncate mt-0.5">{lastAdded.saleUnit.name}</p>
                                )}
                                <p className="text-[12px] text-ink/70 mt-1">
                                    {t('quantity')}: {lastAdded.quantity} · <span className="font-bold text-ink">{formatPrice(lineTotal)}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-between items-baseline text-[11px] uppercase tracking-widest text-ink/60 mb-5 px-1">
                            <span>{t('subtotal')} · {cartCount} {t('itemsWord')}</span>
                            <span className="text-base font-black text-ink tracking-normal">{formatPrice(subtotal)}</span>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <Link
                                ref={payNowRef}
                                href="/checkout"
                                onClick={dismissLastAdded}
                                className="flex items-center justify-center gap-2 w-full min-h-[48px] bg-gold text-ink rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-gold/25 hover:bg-[#b8914d] transition-colors focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-2"
                            >
                                {t('payNow')} <ArrowRight size={15} />
                            </Link>
                            <button
                                type="button"
                                onClick={continueShopping}
                                className="w-full min-h-[48px] rounded-full border-2 border-ink/15 text-xs font-black uppercase tracking-widest text-ink/80 hover:border-ink/40 hover:text-ink transition-colors"
                            >
                                {t('continueShopping')}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body,
    );
}
