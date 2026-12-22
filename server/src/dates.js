const iso = (d) => d.toISOString().slice(0, 10);
const MONTHS_PER_CYCLE = { monthly: 1, quarterly: 3, yearly: 12 };

// Move a past renewal date forward, keeping month ends valid (31 Jan -> 28 Feb -> 31 Mar).
export function nextRenewal(date, cycle, today) {
  const start = new Date(`${date}T00:00:00Z`);
  let next = date;
  for (let i = 1; next < today; i++) {
    const d = new Date(start);
    if (cycle === 'weekly') d.setUTCDate(d.getUTCDate() + 7 * i);
    else {
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() + (MONTHS_PER_CYCLE[cycle] ?? 1) * i);
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
      d.setUTCDate(Math.min(start.getUTCDate(), last));
    }
    next = iso(d);
  }
  return next;
}

export const todayIso = () => iso(new Date(Date.now() - new Date().getTimezoneOffset() * 60000));