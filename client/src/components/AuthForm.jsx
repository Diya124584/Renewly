export default function AuthForm({ onSubmit, busy, error }) {
  return (
    <main className="login-page">
      <section className="login-card">
        <p className="eyebrow">SUBSCRIPTION MANAGEMENT</p>
        <h1>Renewly</h1>
        <p className="login-description">Stay ahead of renewals. Never pay for a forgotten subscription.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <form onSubmit={onSubmit} className="login-form">
          <input name="email" type="email" placeholder="Email address" required />
          <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" required />
          <button value="login" disabled={busy}>Log in</button>
          <button value="register" disabled={busy} className="secondary-button">Create account</button>
        </form>
      </section>
    </main>
  );
}