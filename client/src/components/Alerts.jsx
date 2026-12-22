import { daysLeft, money } from '../format.js';

export default function Alerts({ subs }) {
  const alerts = subs.filter((s) => s.status === 'active' && s.nextDate && daysLeft(s.nextDate) <= s.remindDays);
  if (!alerts.length) return null;

  return (
    <section className="section">
      <div className="section-heading">
        <div><p className="eyebrow">IMPORTANT</p><h2>Upcoming renewals</h2></div>
        <span className="count-label">{alerts.length} alerts</span>
      </div>
      {alerts.map((s) => (
        <article className="alert-card" key={s._id}>
          <strong>{s.name}</strong>
          <p>
            {daysLeft(s.nextDate) < 0
              ? `Offer ended on ${s.nextDate}. Did you cancel?`
              : `${daysLeft(s.nextDate)} day(s) left. Charge of ${money(s.price, s.currency)} expected on ${s.nextDate}.`}
          </p>
        </article>
      ))}
    </section>
  );
}