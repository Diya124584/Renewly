import { downloadReminder } from '../calendar.js';
import { money } from '../format.js';

export default function SubscriptionCard({ sub: s, onAction, onEdit, busy }) {
  // Cancel, keep and delete can't be undone, so each one asks first.
  const confirmThen = (message, action) => {
    if (window.confirm(message)) onAction(s, action);
  };

  return (
    <article className="subscription-card">
      <div className="subscription-info">
        <div>
          <h3>{s.name}</h3>
          <span className={`status ${s.status}`}>{s.status === 'cancelled' ? 'Cancelled' : 'Active'}</span>
        </div>
        <h3>{money(s.price, s.currency)}</h3>
      </div>

      <div className="subscription-meta">
        <span>{s.cycle}</span>
        <span>{s.status === 'cancelled' ? 'Cancelled' : `${s.isTrial ? 'Offer ends' : 'Renews'}: ${s.nextDate || 'Not set'}`}</span>
        {s.isTrial && <span>Trial / Offer</span>}
      </div>

      <div className="subscription-actions">
        {s.status === 'active' && (
          <>
            <button className="secondary-button" aria-label={`Edit ${s.name}`} onClick={() => onEdit(s)}>Edit</button>
            <button className="secondary-button" aria-label={`Add ${s.name} to calendar`} onClick={() => downloadReminder(s)}>Add to calendar</button>
            <button
              className="secondary-button"
              aria-label={`Mark ${s.name} as cancelled`}
              onClick={() => confirmThen(`Mark ${s.name} as cancelled? This records the saving.`, 'cancel')}
              disabled={busy}
            >
              I cancelled it
            </button>
            {s.isTrial && (
              <button
                className="secondary-button"
                aria-label={`Keep ${s.name} as a paid subscription`}
                onClick={() => confirmThen(`Keep ${s.name}? It becomes a normal paid subscription.`, 'keep')}
                disabled={busy}
              >
                Keep it
              </button>
            )}
          </>
        )}
        <button
          className="delete-button"
          aria-label={`Delete ${s.name}`}
          onClick={() => confirmThen(`Delete ${s.name}? This cannot be undone.`, 'delete')}
          disabled={busy}
        >
          Delete
        </button>
      </div>
    </article>
  );
}