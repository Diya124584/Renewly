const SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';

const loadGoogle = () => new Promise((resolve, reject) => {
  if (window.google?.accounts) return resolve();
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = resolve;
  script.onerror = () => reject(new Error('Could not load Google sign-in'));
  document.head.append(script);
});

export async function getGmailToken() {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    throw new Error('Gmail is not set up. Add VITE_GOOGLE_CLIENT_ID to client/.env');
  }
  await loadGoogle();
  return new Promise((resolve, reject) => {
    window.google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: SCOPE,
      callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error('Gmail access was not granted'))),
      error_callback: () => reject(new Error('Google sign-in was closed or blocked. Allow pop-ups for this site and try again.')),
    }).requestAccessToken();
  });
}