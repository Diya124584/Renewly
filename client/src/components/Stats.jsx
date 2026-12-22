import { PER_MONTH, formatTotals, sumByCurrency } from '../format.js';

export default function Stats({ subs }) {
  const active = subs.filter((s) => s.status === 'active');
  const monthly = sumByCurrency(active.filter((s) => !s.isTrial), (s) => s.price * (PER_MONTH[s.cycle] ?? 1));
  const yearly = Object.fromEntries(Object.entries(monthly).map(([cur, amount]) => [cur, amount * 12]));
  const saved = sumByCurrency(subs.filter((s) => s.saved > 0), (s) => s.saved);

  return (
    <section className="stats-grid">
      <article className="stat-card featured-stat"><p>Monthly spending</p><h2>{formatTotals(monthly)}</h2><small>Active paid subscriptions</small></article>
      <article className="stat-card"><p>Yearly estimate</p><h2>{formatTotals(yearly)}</h2><small>Estimated annual spending</small></article>
      <article className="stat-card"><p>Active subscriptions</p><h2>{active.length}</h2><small>Currently being tracked</small></article>
      <article className="stat-card"><p>Money saved</p><h2>{formatTotals(saved)}</h2><small>From cancelled trials</small></article>
    </section>
  );
}