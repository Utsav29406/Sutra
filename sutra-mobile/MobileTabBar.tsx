"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PHONE_BAG_EVENT } from "./showBag";
import { Home, LayoutGrid, Search, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store/cart";
import { useHydrated } from "@/lib/useHydrated";

/**
 * Phones only: the app-style tab bar along the bottom of the screen, as on
 * Flipkart. It takes over from the header's links and bag, which phones no
 * longer show there; wishlist and account stay at the top right. Hidden from
 * md up, so tablets and desktop are untouched.
 *
 * Product pages and checkout have their own bar in this spot (Add to Bag /
 * Buy Now, Place Order), so the tabs step aside there.
 */
export const MOBILE_BAR_HIDDEN = (pathname: string) =>
  pathname.startsWith("/product/") || pathname.startsWith("/checkout") || pathname.startsWith("/admin");

/** Fired by the Search tab; the header opens or closes its phone search row. */
export const PHONE_SEARCH_EVENT = "sutra:phone-search";

export default function MobileTabBar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const cartCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));

  // The capsule moves the moment a tab is tapped, not when the next page has
  // loaded; the address takes over again once it changes.
  const [tapped, setTapped] = useState<number | null>(null);
  useEffect(() => setTapped(null), [pathname]);

  // "View bag" and the header's bag icon open the Bag page on phones.
  const router = useRouter();
  useEffect(() => {
    const go = () => router.push("/bag");
    window.addEventListener(PHONE_BAG_EVENT, go);
    return () => window.removeEventListener(PHONE_BAG_EVENT, go);
  }, [router]);

  const tabs = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    { href: "/shop", label: "Shop", icon: LayoutGrid, active: pathname.startsWith("/shop") },
    { href: "/bag", label: "Bag", icon: ShoppingBag, active: pathname === "/bag", badge: hydrated ? cartCount : 0 },
  ];
  const fromPath = tabs.findIndex((t) => t.active);
  const selected = tapped ?? fromPath;

  // While the capsule glides it turns to clear glass (.is-moving), settling
  // back once it arrives.
  const [moving, setMoving] = useState(false);
  const [lastSelected, setLastSelected] = useState(selected);
  if (selected !== lastSelected) {
    setLastSelected(selected);
    if (selected >= 0 && lastSelected >= 0) setMoving(true);
  }
  useEffect(() => {
    if (!moving) return;
    const t = setTimeout(() => setMoving(false), 420);
    return () => clearTimeout(t);
  }, [moving, selected]);

  if (MOBILE_BAR_HIDDEN(pathname)) {
    // Product pages and checkout have their own bar here; this spacer, after
    // the footer, keeps the footer's last line clear of it.
    if (pathname.startsWith("/admin")) return null;
    return <div aria-hidden="true" className="h-[calc(4.25rem+env(safe-area-inset-bottom))] md:hidden print:hidden" />;
  }

  return (
    <>
      {/* Keeps the footer's last lines clear of the fixed bar. */}
      <div aria-hidden="true" className="h-[calc(4.8rem+env(safe-area-inset-bottom))] md:hidden print:hidden" />
      {/* A floating capsule of liquid glass (.sutra-liquid, globals.css) with
          Search as its own round glass button beside it, as in iOS apps. */}
      <nav
        aria-label="Main"
        className="sutra-liquid fixed bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-2.5 right-[calc(1.125rem+3.4rem+12px)] z-40 rounded-full p-[5px] md:hidden print:hidden"
      >
        <ul className="sutra-tabs relative grid h-[3.4rem] grid-cols-3">
          {/* One capsule for the open page, gliding from button to button. */}
          <li
            aria-hidden="true"
            className={`sutra-tabpill${moving ? " is-moving" : ""}`}
            style={{
              width: "33.3333%",
              transform: `translateX(${Math.max(selected, 0) * 100}%)`,
              opacity: selected >= 0 ? 1 : 0,
            }}
          >
            <span className="sutra-tablens" />
          </li>
          {tabs.map((tab, i) => (
            <Tab key={tab.href} {...tab} selected={i === selected} onTap={() => setTapped(i)} />
          ))}
        </ul>
      </nav>
      <button
        type="button"
        aria-label="Search"
        onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
          window.dispatchEvent(new Event(PHONE_SEARCH_EVENT));
        }}
        className="sutra-liquid fixed bottom-[calc(0.5rem+env(safe-area-inset-bottom))] right-2.5 z-40 grid h-[calc(3.4rem+12px)] w-[calc(3.4rem+12px)] place-items-center rounded-full text-foreground/85 transition-transform duration-200 active:scale-95 md:hidden print:hidden"
      >
        <Search size={23} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </>
  );
}

function Tab({
  href,
  label,
  icon: Icon,
  active,
  selected,
  onTap,
  badge = 0,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
  selected: boolean;
  onTap: () => void;
  badge?: number;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onTap}
        aria-current={active ? "page" : undefined}
        aria-label={badge > 0 ? `${label}, ${badge} item${badge === 1 ? "" : "s"}` : undefined}
        className={`relative z-[1] flex h-full flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors duration-300 ${
          selected ? "text-white" : "text-foreground/65"
        }`}
      >
        <span className="relative">
          <Icon size={21} strokeWidth={selected ? 2.1 : 1.7} aria-hidden="true" />
          <Badge count={badge} tone="bg-primary" />
        </span>
        {label}
      </Link>
    </li>
  );
}

function Badge({ count, tone }: { count: number; tone: string }) {
  if (count <= 0) return null;
  return (
    <span
      className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full ${tone} px-1 text-[9px] font-semibold text-white`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
