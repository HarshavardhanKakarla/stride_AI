/**
 * @fileoverview Dedicated report sharing screen.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeScreen, Text, Button, Card, useTheme } from '../../../platform/design';
import { useReportGenerator } from '../hooks/useReportGenerator';

export function ReportShareScreen({ route }) {
  const { spacing } = useTheme();
  const { pdfUri, shareReport } = useReportGenerator();
  const targetUri = route?.params?.pdfUri || pdfUri;

  return (
    <SafeScreen style={[styles.container, { padding: spacing.lg }]}>
      <Card elevated>
        <Text variant="h2">Share Biomechanics Report</Text>
        <Text variant="bodySmall" color="secondary" style={{ marginTop: spacing.xs }}>
          Export your StrideAI PDF report to coaches, physical therapists, or cloud storage.
        </Text>
        <View style={{ marginTop: spacing.lg }}>
          <Button
            title="Share PDF"
            variant="accent"
            disabled={!targetUri}
            onPress={() => shareReport(targetUri)}
            fullWidth
          />
        </View>
      </Card>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
});

export default ReportShareScreen;

