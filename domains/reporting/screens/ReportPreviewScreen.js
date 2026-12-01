/**
 * @fileoverview In-app PDF report preview and generation screen.
 */

import React, { useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeScreen, Text, useTheme } from '../../../platform/design';
import { ReportHeader } from '../components/ReportHeader';
import { ReportSection } from '../components/ReportSection';
import { ReportActions } from '../components/ReportActions';
import { useReportGenerator } from '../hooks/useReportGenerator';

export function ReportPreviewScreen({ route }) {
  const { spacing } = useTheme();
  const analysisResult = route?.params?.analysisResult || {};
  const scores = route?.params?.scores || analysisResult?.scores || {};
  const { status, pdfUri, error, generateReport, shareReport } = useReportGenerator();

  useEffect(() => {
    if (analysisResult && Object.keys(analysisResult).length > 0 && !pdfUri) {
      generateReport({ analysisResult, scores });
    }
  }, [analysisResult, scores, pdfUri, generateReport]);

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.lg, gap: spacing.md }]}>
        <ReportHeader
          cameraAngle={analysisResult.cameraAngle || 'side'}
          overallScore={scores.overall ?? 0}
        />

        <ReportSection title="Included Sections">
          <Text variant="bodySmall" color="secondary">
            • Overall & Category Subscores{'\n'}
            • Posture, Symmetry & Foot Strike Analysis{'\n'}
            • Actionable AI Coaching & Corrective Drills
          </Text>
        </ReportSection>

        {pdfUri ? (
          <ReportSection title="PDF Ready">
            <Text variant="caption" color="positive">
              Saved locally: {pdfUri}
            </Text>
          </ReportSection>
        ) : null}

        {error ? (
          <Text variant="bodySmall" color="critical">
            {error}
          </Text>
        ) : null}

        <ReportActions
          isGenerating={status === 'generating'}
          hasPdf={!!pdfUri}
          onGenerate={() => generateReport({ analysisResult, scores })}
          onShare={() => shareReport(pdfUri)}
        />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
});

export default ReportPreviewScreen;

