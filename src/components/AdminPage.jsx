import { useState } from 'react';
import { useConvexAuth, useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useOauth, useSignInWithGithub } from '@convex-dev/auth/methods/github/react';
import { api } from '../../convex/_generated/api';
import { convex } from '../lib/convex';
import AdminAnalytics from './admin/AdminAnalytics';
import AdminContent from './admin/AdminContent';
import AdminGallery from './admin/AdminGallery';
import './admin/admin.css';

const TABS = [
  { id: 'analytics', label: 'analytics' },
  { id: 'content', label: 'content' },
  { id: 'gallery', label: 'off-screen gallery' }
];

function flowErrorMessage(flowError) {
  if (!flowError) return null;
  switch (flowError.error) {
    case 'ACCESS_DENIED':
      return 'GitHub sign-in was cancelled.';
    case 'EXPIRED':
      return 'That sign-in took too long. Try again.';
    case 'INVALID_FLOW':
      return 'This sign-in could not be completed. Try again.';
    default:
      return 'GitHub sign-in failed. Try again.';
  }
}

function SignOutButton() {
  const { signOut } = useAuthActions();

  return (
    <button type="button" className="admin-btn" onClick={() => void signOut()}>
      sign out
    </button>
  );
}

function SignInScreen() {
  const { signIn } = useSignInWithGithub(api.auth);
  const { flowError } = useOauth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleSignIn = async () => {
    setError(null);
    setBusy(true);
    try {
      const result = await signIn();
      if (result.status === 'redirect') return;
      setError('Could not start GitHub sign-in. Check the GitHub login settings and try again.');
    } catch {
      setError('Could not start GitHub sign-in. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const flowMessage = flowErrorMessage(flowError);

  return (
    <div className="admin admin-signin">
      <div className="admin-signin-card">
        <a href="#/" className="admin-home">
          ← back to site
        </a>
        <h1 className="admin-signin-title">admin</h1>
        <p className="admin-muted">
          Sign in with GitHub to edit the site content and see visitor analytics.
        </p>

        {flowMessage ? (
          <p className="admin-error" role="alert">
            {flowMessage}
          </p>
        ) : null}
        {error ? (
          <p className="admin-error" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          className="admin-btn is-primary"
          disabled={busy}
          onClick={() => void handleSignIn()}
        >
          {busy ? 'opening GitHub...' : 'continue with GitHub'}
        </button>
      </div>
    </div>
  );
}

function NotAllowed({ user }) {
  return (
    <div className="admin admin-signin">
      <div className="admin-signin-card">
        <a href="#/" className="admin-home">
          ← back to site
        </a>
        <h1 className="admin-signin-title">not allowed</h1>
        <p className="admin-muted">
          This GitHub account is not the admin account for this site.
        </p>
        {user ? (
          <p className="admin-hint">
            Signed in as {user.login ? `@${user.login}` : user.name || 'GitHub user'}
            {user.email ? ` (${user.email})` : ''}.
          </p>
        ) : null}
        <SignOutButton />
      </div>
    </div>
  );
}

function Dashboard({ user }) {
  const [tab, setTab] = useState('analytics');

  return (
    <div className="admin">
      <header className="admin-header">
        <div className="admin-brand">
          <a href="#/" className="admin-home">
            ← back to site
          </a>
          <h1>admin</h1>
          <p className="admin-who">
            {user?.login ? `@${user.login}` : user?.name || 'admin'}
            {user?.email ? ` · ${user.email}` : ''}
          </p>
        </div>
        <div className="admin-header-actions">
          <SignOutButton />
        </div>
      </header>

      <nav className="admin-tabs" aria-label="Admin sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`admin-tab${tab === item.id ? ' is-active' : ''}`}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <main className={`admin-main${tab === 'content' ? ' is-wide' : ''}`}>
        {tab === 'analytics' && <AdminAnalytics />}
        {tab === 'content' && <AdminContent />}
        {tab === 'gallery' && <AdminGallery />}
      </main>
    </div>
  );
}

function AdminGate() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const isAdmin = useQuery(api.users.isAdmin, isAuthenticated ? {} : 'skip');
  const user = useQuery(api.users.getCurrentUser);

  if (isLoading) {
    return (
      <div className="admin admin-signin">
        <p className="admin-muted">Checking sign-in...</p>
      </div>
    );
  }

  if (!isAuthenticated) return <SignInScreen />;

  if (isAdmin === undefined) {
    return (
      <div className="admin admin-signin">
        <p className="admin-muted">Checking admin access...</p>
      </div>
    );
  }

  if (!isAdmin) return <NotAllowed user={user} />;

  return <Dashboard user={user} />;
}

export default function AdminPage() {
  if (convex === null) {
    return (
      <div className="admin admin-signin">
        <div className="admin-signin-card">
          <a href="#/" className="admin-home">
            ← back to site
          </a>
          <h1 className="admin-signin-title">admin</h1>
          <p className="admin-muted">
            The admin dashboard needs a Convex URL. Set VITE_CONVEX_URL in the environment and
            reload.
          </p>
        </div>
      </div>
    );
  }

  return <AdminGate />;
}
