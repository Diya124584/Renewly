export const EMPTY = { name: '', price: '', currency: 'INR', cycle: 'monthly', nextDate: '', isTrial: false, remindDays: 3 };
export const PER_MONTH = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };

export const daysLeft = (date) => {
  const days = Math.round((Date.parse(date) - Date.parse(new Date().toLocaleDateString('en-CA'))) / 86400000);
  return Number.isNaN(days) ? Infinity : days; // an invalid date never shows "NaN days left"
};

export function money(amount, currency = 'INR') {
  if (amount === '' || amount == null) return 'Price not found';
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

// Adds amounts per currency, e.g. { INR: 649, USD: 12 }, so currencies are never mixed.
export function sumByCurrency(items, amountOf) {
  const totals = {};
  for (const s of items) totals[s.currency || 'INR'] = (totals[s.currency || 'INR'] ?? 0) + amountOf(s);
  return totals;
}

export const formatTotals = (totals) =>
  Object.entries(totals).map(([cur, amount]) => money(amount, cur)).join(' + ') || money(0);