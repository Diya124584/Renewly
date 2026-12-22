
import { useEffect, useState } from 'react';
import { api } from './api.js';
import { getGmailToken } from './gmail.js';
import { EMPTY } from './format.js';
import AuthForm from './components/AuthForm.jsx';
import Stats from './components/Stats.jsx';
import Alerts from './components/Alerts.jsx';
import GmailScan from './components/GmailScan.jsx';
import SubscriptionForm from './components/SubscriptionForm.jsx';
import SubscriptionCard from './components/SubscriptionCard.jsx';

const goToForm = () => {
  document.getElementById('add-subscription')?.scrollIntoView({ behavior: 'smooth' });
  document.getElementById('sub-name')?.focus({ preventScroll: true });
};

function validateForm(form) {
  if (!form.name.trim()) return 'Enter a name';
  if (!(Number(form.price) > 0)) return 'Enter a price above 0';
  const date = new Date(`${form.nextDate}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.nextDate) || Number.isNaN(date.getTime())) return 'Choose a valid date';
  const days = Number(form.remindDays);
  if (!Number.isInteger(days) || days < 0 || days > 30) return 'Reminder must be a whole number from 0 to 30';
  return '';
}

function LandingPage({ onGetStarted }) {
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <h2>Renewly<span>.</span></h2>
        <button className="landing-login" onClick={onGetStarted}>
          Log in / Sign up
        </button>
      </nav>

      <section className="landing-hero">
        <p className="eyebrow">TAKE CONTROL OF YOUR SUBSCRIPTIONS</p>

        <h1>
          Your subscriptions,
          <br />
          <span>beautifully organised.</span>
        </h1>

        <p className="landing-description">
          Keep track of recurring payments, stay ahead of renewal dates
          and discover subscriptions through your Gmail account.
          Everything in one simple dashboard.
        </p>

        <button className="landing-cta" onClick={onGetStarted}>
          Get started
        </button>

        <p className="landing-note">
          A simpler way to stay on top of your subscriptions.
        </p>
      </section>

      <section className="landing-features">
        <article className="landing-feature">
          <span className="feature-number">01</span>
          <h3>Track everything</h3>
          <p>
            Keep all your recurring subscriptions organised in one place.
          </p>
        </article>

        <article className="landing-feature featured">
          <span className="feature-number">02</span>
          <h3>Never miss a renewal</h3>
          <p>
            Monitor upcoming payments and stay ahead with timely reminders.
          </p>
        </article>

        <article className="landing-feature">
          <span className="feature-number">03</span>
          <h3>Discover with Gmail</h3>
          <p>
            Optionally scan subscription-related emails to find recurring services.
          </p>
        </article>
      </section>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} Renewly</span>
        <a href="/privacy.html">Privacy Policy</a>
      </footer>
    </main>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [showAuth, setShowAuth] = useState(false);
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [found, setFound] = useState(null);
  const [error, setError] = useState('');
  const [scanError, setScanError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (task, onError = setError) => {
    setBusy(true);
    setError('');
    setScanError('');
    try {
      await task();
    } catch (err) {
      onError(err.message);
    }
    setBusy(false);
  };

  const load = async () => setSubs(await api('/subscriptions'));

  useEffect(() => {
    if (token) run(load);
  }, [token]);

  const resetForm = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const login = (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.target));
    const action = e.nativeEvent.submitter.value;

    run(async () => {
      const data = await api(`/auth/${action}`, values);
      localStorage.setItem('token', data.token);
      setToken(data.token);
    });
  };

  const save = (e) => {
    e.preventDefault();
    const problem = validateForm(form);
    if (problem) return setError(problem);

    run(async () => {
      const body = {
        ...form,
        name: form.name.trim(),
        price: Number(form.price),
        remindDays: Number(form.remindDays)
      };

      if (editingId) await api(`/subscriptions/${editingId}`, body, 'PATCH');
      else await api('/subscriptions', body);

      resetForm();
      await load();
    });
  };

  const act = (sub, action) => run(async () => {
    await api(`/subscriptions/${sub._id}/${action}`, {});
    await load();
  });

  const edit = (s) => {
    setForm({
      name: s.name,
      price: String(s.price),
      currency: s.currency,
      cycle: s.cycle,
      nextDate: s.nextDate,
      isTrial: s.isTrial,
      remindDays: s.remindDays
    });
    setEditingId(s._id);
    goToForm();
  };

  const review = (item) => {
    setEditingId(null);
    setForm({
      ...EMPTY,
      name: item.name,
      price: item.price === '' ? '' : String(item.price),
      currency: item.currency || 'INR',
      cycle: item.cycle || 'monthly',
      nextDate: item.nextDate || '',
      isTrial: item.isTrial
    });
    goToForm();
  };

  const scan = () => run(async () => {
    setFound(await api('/gmail/scan', {
      token: await getGmailToken()
    }));
  }, setScanError);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setSubs([]);
    setFound(null);
    resetForm();
    setShowAuth(false);
  };

  if (!token && !showAuth) {
    return <LandingPage onGetStarted={() => setShowAuth(true)} />;
  }

  if (!token) {
    return (
      <div className="auth-page">
        <button
          className="landing-back-button"
          onClick={() => setShowAuth(false)}
        >
          ← Back to home
        </button>
        <AuthForm onSubmit={login} busy={busy} error={error} />
      </div>
    );
  }

  return (
    <main className="dashboard" aria-label="Renewly dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Renewly</h1>
          <p>Your subscriptions, under control.</p>
        </div>
        <button className="logout-button" onClick={logout}>Log out</button>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <Stats subs={subs} />
      <Alerts subs={subs} />
      <GmailScan
        found={found}
        onScan={scan}
        onReview={review}
        busy={busy}
        error={scanError}
      />
      <SubscriptionForm
        form={form}
        setForm={setForm}
        onSubmit={save}
        onCancel={resetForm}
        editing={Boolean(editingId)}
        busy={busy}
      />

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR COLLECTION</p>
            <h2>Your subscriptions</h2>
          </div>
          <span className="count-label">{subs.length} total</span>
        </div>

        {!subs.length && (
          <p className="empty-message">
            Nothing here yet. Scan Gmail or add your first subscription.
          </p>
        )}

        <div className="subscription-list">
          {subs.map((s) => (
            <SubscriptionCard
              key={s._id}
              sub={s}
              onAction={act}
              onEdit={edit}
              busy={busy}
            />
          ))}
        </div>
      </section>

      <footer className="dashboard-footer">
        Renewly · Take control of your subscriptions.
      </footer>
    </main>
  );
}
