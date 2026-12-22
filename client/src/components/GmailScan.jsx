import { money } from '../format.js';

export default function GmailScan({ found, onScan, onReview, busy, error = '' }) {
      return (
    <section className="section scanner-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SMART DETECTION</p>
          <h2>Find subscriptions automatically</h2>
          <p className="section-description">Renewly sends matching emails to Google Gemini for analysis. Emails are not stored.</p>
        </div>
        <button onClick={onScan} disabled={busy}>{busy ? 'Analyzing emails...' : 'Scan my Gmail'}</button>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {found?.length === 0 && <p className="empty-message">No new subscription emails found.</p>}

      {found?.map((f) => (
        <article className="detected-card" key={f.id}>
          <div className="detected-top">
            <div><h3>{f.name}</h3><p>{f.subject}</p></div>
            <span className="confidence">{Math.round((f.confidence || 0) * 100)}% confidence</span>
          </div>
          <div className="detected-details">
            <div><small>Amount</small><strong>{money(f.price, f.currency || 'INR')}</strong></div>
            <div><small>Next date</small><strong>{f.nextDate || 'Not found'}</strong></div>
            <div><small>Billing cycle</small><strong>{f.cycle || 'Unknown'}</strong></div>
            <div><small>Type</small><strong>{f.isTrial ? 'Trial / Offer' : 'Subscription'}</strong></div>
          </div>
          <p className="sender-info">Email received from: {f.sender || 'Unknown sender'}</p>
          {f.reason && <p className="ai-reason">{f.reason}</p>}
          {f.evidence?.length > 0 && (
            <details><summary>View AI evidence</summary>{f.evidence.map((item, i) => <p key={i}>{item}</p>)}</details>
          )}
          <button onClick={() => onReview(f)}>Review and add</button>
        </article>
      ))}
    </section>
  );
}