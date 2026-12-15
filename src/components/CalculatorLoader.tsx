"use client";

import { useSyncExternalStore } from "react";
import Calculator from "./Calculator";

const subscribe = () => () => {};

// false while rendering on the server, true in the browser. The calculator reads saved
// form state from localStorage, so it must render only in the browser.
export default function CalculatorLoader() {
  const isBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!isBrowser) {
    return <p className="py-10 text-center text-sm opacity-70">Loading calculator…</p>;
  }
  return <Calculator />;
}