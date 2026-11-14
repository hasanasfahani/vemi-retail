"use client";

/* Acknowledgements, bottom-end: announced politely, self-dismissing,
   dismissible.

   Sonner does the work a toast stack needs and the hand-built one did
   not: one stack however many places push to it, the timer pausing
   while a pointer rests on a toast, swipe to dismiss on a phone, and
   toasts that leave as well as arrive. The box inside is still the
   brand's `vm-toast`. Mount <VmToaster /> once per surface (the portal
   layout does), then call pushToast() from anywhere. */

import type { CSSProperties } from "react";
import { Toaster, toast } from "sonner";
import Icon from "./Icon";

export type ToastKind = "success" | "info";

export function pushToast(text: string, kind: ToastKind = "success"): void {
  toast.custom(
    (id) => (
      <div className="vm-toast">
        <span className={kind === "info" ? "vm-toast__dot vm-toast__dot--info" : "vm-toast__dot"} aria-hidden="true" />
        <p className="vm-toast__text">{text}</p>
        <button type="button" className="vm-iconbtn vm-iconbtn--sm -my-1" aria-label="Dismiss" onClick={() => toast.dismiss(id)}>
          <Icon name="close" size={16} />
        </button>
      </div>
    ),
    { duration: 4200 }
  );
}

export function VmToaster() {
  return (
    <Toaster
      position="bottom-right"
      gap={8}
      offset={16}
      mobileOffset={16}
      className="print:hidden"
      style={{ "--width": "380px" } as CSSProperties}
    />
  );
}
