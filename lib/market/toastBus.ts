/* ============================================================
   ONE PLACE CONFIRMATIONS GO.

   The Watch control appears on KPI tiles, brand cards, governorate
   cards, chart rows and table rows — dozens of them on a page. Each
   holding its own toast state would stack thirty overlapping
   confirmations in the same corner.

   This used to be a hand-built module channel with one host. It is now
   a name for the kit's pushToast(), which hands the message to Sonner's
   single stack (mounted once by the portal layout), so the call sites
   did not change.
   ============================================================ */

export { pushToast } from "@/components/vemi/Toast";
