import type { SummaryValues } from "./BookingSummary";

export interface Receipt extends SummaryValues { reference: string; /** Opens the guest's own booking page. */ token: string; estimate: { amount: number; isSample: boolean }; name: string; email: string }

const KEY = "muhuda-booking";
/** Kept in this browser tab only, so personal details are never fetched back by reference number. */
export const saveReceipt = (r: Receipt) => sessionStorage.setItem(KEY, JSON.stringify(r));
export const readReceipt = () => sessionStorage.getItem(KEY);
