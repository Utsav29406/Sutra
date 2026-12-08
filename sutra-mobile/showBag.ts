import { useCartStore } from "@/lib/store/cart";

/** Fired on phones to open the Bag page; MobileTabBar does the navigation. */
export const PHONE_BAG_EVENT = "sutra:phone-bag";

/**
 * Shows the bag: the Bag page on phones (a sheet took most of the screen),
 * the side drawer on tablets and desktop.
 */
export function showBag() {
  if (window.matchMedia("(max-width: 767.98px)").matches) {
    window.dispatchEvent(new Event(PHONE_BAG_EVENT));
  } else {
    useCartStore.getState().openCart();
  }
}
