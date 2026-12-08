"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, m as motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { useHydrated } from "@/lib/useHydrated";
import { formatPrice } from "@/lib/utils";
import { freeDeliveryFrom, quote } from "@/lib/pricing";
import { useMember } from "@/lib/useMember";
import Photo from "@/components/Photo";
import { FreeDeliveryNudge } from "@/components/FreeDeliveryNudge";
import { PageSkeleton } from "@/components/PageSkeleton";

/**
 * The bag as its own page, for phones only: they open it from the Bag tab (a
 * sheet over the page took most of a phone screen). Tablets and desktop keep
 * the side drawer; this address sends them home with the drawer open. On phones the total and Checkout sit
 * in a glass bar just above the tab bar, always in reach.
 */
export default function BagPage() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const member = useMember();
  const openCart = useCartStore((s) => s.openCart);
  const router = useRouter();

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const leave = () => {
      if (!wide.matches) return;
      router.replace("/");
      openCart();
    };
    leave();
    wide.addEventListener("change", leave);
    return () => wide.removeEventListener("change", leave);
  }, [router, openCart]);

  if (!hydrated) return <PageSkeleton rows={2} />;

  const count = items.reduce((n, i) => n + i.quantity, 0);
  const q = quote(items, null, member);
  const deliveryFrom = freeDeliveryFrom(member);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-6 pt-5 md:px-6 md:py-14">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-display text-3xl md:text-5xl">Your Bag</h1>
        {count > 0 && (
          <span className="text-sm text-foreground/55">
            {count} item{count === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <motion.div
          className="mt-12 flex min-h-[45vh] flex-col items-center gap-3 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="rounded-full bg-cream-dark p-5 text-primary">
            <ShoppingBag size={30} strokeWidth={1.5} />
          </div>
          <h2 className="mt-1 font-display text-2xl">Your bag is empty</h2>
          <p className="max-w-xs text-sm text-foreground/60">
            Sarees, lehengas, kurtas and sherwanis you add will wait for you here.
          </p>
          <Link
            href="/shop"
            className="mt-3 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            Continue Shopping
          </Link>
        </motion.div>
      ) : (
        <>
          <ul className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-cream-dark/40">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.li
                  key={`${item.productId}-${item.size}`}
                  layout
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex gap-3 border-b border-white/10 p-3 last:border-b-0"
                >
                  <Link href={`/product/${item.slug}`} className="shrink-0">
                    <Photo
                      src={item.image}
                      sizes="72px"
                      alt={item.name}
                      className="h-[88px] w-[68px] rounded-lg object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <Link href={`/product/${item.slug}`} className="line-clamp-2 text-sm font-medium leading-snug">
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-foreground/55">Size: {item.size}</p>
                      {item.quantity >= item.stock && (
                        <p className="text-[11px] text-accent">All {item.stock} in stock</p>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex h-8 items-center rounded-full border border-white/12">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                          className="grid h-8 w-8 place-items-center rounded-full active:bg-white/10"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-5 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="grid h-8 w-8 place-items-center rounded-full active:bg-white/10 disabled:opacity-35"
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId, item.size)}
                    className="-mr-1 -mt-1 self-start rounded-full p-1.5 text-foreground/40 active:bg-white/10 hover:text-primary"
                    aria-label={`Remove ${item.name}`}
                  >
                    <X size={15} />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-white/10 bg-cream-dark/40 p-4 text-sm">
            <p className="flex justify-between">
              <span className="text-foreground/70">Subtotal</span>
              <span>{formatPrice(q.subtotal)}</span>
            </p>
            {q.discount > 0 && member && (
              <p className="flex justify-between text-accent-light">
                <span>Sutra Gold · {member.name} {member.percentOff}% off</span>
                <span>−{formatPrice(q.discount)}</span>
              </p>
            )}
            <p className="flex justify-between">
              <span className="text-foreground/70">Delivery</span>
              <span className={q.shipping === 0 ? "text-emerald-400" : ""}>
                {q.shipping === 0 ? "Free" : formatPrice(q.shipping)}
              </span>
            </p>
            {deliveryFrom > 0 && <FreeDeliveryNudge subtotal={q.subtotal} threshold={deliveryFrom} />}
            <p className="mt-1 flex justify-between border-t border-white/10 pt-3 text-base font-semibold">
              <span>Total</span>
              <span className="text-primary">{formatPrice(q.total)}</span>
            </p>
            <p className="text-xs text-foreground/50">Coupons can be added at checkout.</p>
          </div>

          {/* Phones: room for the checkout bar, then the bar itself. */}
          <div aria-hidden="true" className="h-20 md:hidden" />
          <div className="sutra-liquid fixed inset-x-2.5 bottom-[calc(1rem+3.4rem+12px+env(safe-area-inset-bottom))] z-40 flex items-center justify-between rounded-full py-[5px] pl-5 pr-[5px] md:hidden print:hidden">
            <div className="leading-tight">
              <p className="text-[11px] text-foreground/60">Total</p>
              <p className="text-base font-semibold">{formatPrice(q.total)}</p>
            </div>
            <Link
              href="/checkout"
              className="flex h-11 items-center rounded-full bg-accent-light px-7 text-[15px] font-semibold text-[#1a1416] active:bg-accent"
            >
              Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
