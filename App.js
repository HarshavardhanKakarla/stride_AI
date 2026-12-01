import React from 'react';
import { AppProviders } from './providers/AppProviders';
import { RootNavigator } from './platform/navigation';

/**
 * Root application component for StrideAI.
 * Wraps the entire navigation hierarchy in core runtime providers
 * (gestures, server/async cache, SQLite database, and theme).
 *
 * @returns {React.ReactElement}
 */
export default function App() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
