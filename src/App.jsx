import React, { Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Layout from '@/components/Layout';
import RoutesConfig from '@/config/RoutesConfig';
import ErrorBoundary from '@/components/ErrorBoundary';

// The /setup wizard exists only under `npm run dev`. In a production build
// import.meta.env.DEV is false, so this import and the wizard code are dropped.
const SetupWizard = import.meta.env.DEV ? React.lazy(() => import('@/setup/SetupWizard')) : null;

function App({ helmetContext }) {
  const { pathname } = useLocation();
  if (SetupWizard && /^\/setup\/?$/.test(pathname)) {
    return (
      <HelmetProvider context={helmetContext}>
        <Suspense fallback={null}><SetupWizard /></Suspense>
      </HelmetProvider>
    );
  }
  return (
    <HelmetProvider context={helmetContext}>
      <ErrorBoundary>
        <Layout>
          <RoutesConfig />
        </Layout>
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;
