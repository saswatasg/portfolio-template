import React from 'react';
import { HelmetProvider } from 'react-helmet-async';
import Layout from '@/components/Layout';
import RoutesConfig from '@/config/RoutesConfig';
import ErrorBoundary from '@/components/ErrorBoundary';

function App({ helmetContext }) {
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
