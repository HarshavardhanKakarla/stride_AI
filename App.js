import React, { Component } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppProviders } from './providers/AppProviders';
import { RootNavigator } from './platform/navigation';

class RootErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected runtime error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.title}>StrideAI Recovered From an Error</Text>
          <Text style={styles.message}>{this.state.message}</Text>
          <Pressable
            style={styles.button}
            onPress={() => this.setState({ hasError: false, message: '' })}
          >
            <Text style={styles.buttonText}>Reload Screen</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

/**
 * Root application component for StrideAI.
 * Wraps the entire navigation hierarchy in core runtime providers
 * (gestures, server/async cache, SQLite database, and theme).
 *
 * @returns {React.ReactElement}
 */
export default function App() {
  return (
    <RootErrorBoundary>
      <AppProviders>
        <RootNavigator />
      </AppProviders>
    </RootErrorBoundary>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
