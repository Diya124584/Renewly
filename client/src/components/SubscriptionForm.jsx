const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD'];

export default function SubscriptionForm({ form, setForm, onSubmit, onCancel, editing, busy }) {
  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    required: true,
  });

  return (
    <section className="section" id="add-subscription">
      <div className="section-heading">
        <div>
          <p className="eyebrow">MANAGE YOUR EXPENSES</p>
          <h2>{editing ? 'Edit subscription' : 'Add a subscription'}</h2>
          <p className="section-description">Enter the billing details to start tracking a subscription.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="subscription-form">
        <label>Subscription name<input id="sub-name" placeholder="e.g. Netflix" maxLength="60" {...field('name')} /></label>
        <label>Full price<input type="number" min="0.01" step="0.01" placeholder="Enter amount" {...field('price')} /></label>
        <label>Currency<select {...field('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Billing cycle
          <select {...field('cycle')}>
            {['weekly', 'monthly', 'quarterly', 'yearly'].map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
        </label>
        <label>Next charge or offer end<input type="date" {...field('nextDate')} /></label>
        <label>Reminder (days before)<input type="number" min="0" max="30" step="1" {...field('remindDays')} /></label>
        <label className="checkbox-label">
          <input type="checkbox" checked={form.isTrial} onChange={(e) => setForm({ ...form, isTrial: e.target.checked })} />
          Free trial or offer
        </label>
        <button type="submit" disabled={busy}>{editing ? 'Save changes' : 'Save subscription'}</button>
        {editing && <button type="button" className="secondary-button" onClick={onCancel}>Cancel edit</button>}
      </form>
    </section>
  );
}