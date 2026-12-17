import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import './index.css';
import App from './App.jsx';
import { api } from '../convex/_generated/api';
import { convex } from './lib/convex';
import ContentProvider from './content/ContentProvider';

const root = createRoot(document.getElementById('root'));

root.render(
  <StrictMode>
    {convex ? (
      <ConvexAuthProvider
        client={convex}
        api={{
          refreshSession: api.auth.refreshSession,
          signOut: api.auth.signOut,
          isAuthenticated: api.auth.isAuthenticated
        }}
      >
        <ContentProvider>
          <App />
        </ContentProvider>
      </ConvexAuthProvider>
    ) : (
      <ContentProvider>
        <App />
      </ContentProvider>
    )}
  </StrictMode>
);
