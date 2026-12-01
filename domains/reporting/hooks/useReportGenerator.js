/**
 * @fileoverview Hook to generate, save, and share PDF biomechanics reports.
 */

import { useCallback } from 'react';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useReportingStore } from '../store/reportingStore';
import { buildReportHtml } from '../templates/reportTemplate';
import { saveReportPdf } from '../../../platform/filesystem/reportStorage';
import { saveReport } from '../../../platform/database/repositories/reportRepository';

export function useReportGenerator() {
  const status = useReportingStore((s) => s.status);
  const pdfUri = useReportingStore((s) => s.pdfUri);
  const error = useReportingStore((s) => s.error);
  const setGenerating = useReportingStore((s) => s.setGenerating);
  const setReady = useReportingStore((s) => s.setReady);
  const setError = useReportingStore((s) => s.setError);

  const generateReport = useCallback(
    async ({ analysisResult, scores }) => {
      try {
        setGenerating();
        const html = buildReportHtml({ analysisResult, scores });
        const { uri } = await Print.printToFileAsync({ html });
        const runId = analysisResult?.runId || `run-${Date.now()}`;
        let persistedUri = uri;

        try {
          persistedUri = await saveReportPdf(uri, runId);
          await saveReport({ runId, pdfUri: persistedUri, status: 'ready' });
        } catch {
          // Keep temp URI if storage/DB unavailable
        }

        setReady(persistedUri, html);
        return persistedUri;
      } catch (err) {
        setError(err?.message || 'Failed to generate PDF report');
        return null;
      }
    },
    [setGenerating, setReady, setError]
  );

  const shareReport = useCallback(
    async (uriOverride) => {
      const target = uriOverride || pdfUri;
      if (!target) return false;
      const available = await Sharing.isAvailableAsync();
      if (!available) return false;
      await Sharing.shareAsync(target, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share StrideAI Biomechanics Report',
      });
      return true;
    },
    [pdfUri]
  );

  return {
    status,
    pdfUri,
    error,
    generateReport,
    shareReport,
  };
}

