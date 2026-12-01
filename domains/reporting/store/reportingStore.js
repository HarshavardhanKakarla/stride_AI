/**
 * @fileoverview Zustand 5 store for PDF report generation and sharing state.
 */

import { create } from 'zustand';

export const useReportingStore = create((set) => ({
  status: 'idle', // 'idle' | 'generating' | 'ready' | 'error'
  pdfUri: null,
  htmlPreview: '',
  error: null,

  setGenerating: () => set({ status: 'generating', error: null }),
  setReady: (pdfUri, htmlPreview) => set({ status: 'ready', pdfUri, htmlPreview, error: null }),
  setError: (error) => set({ status: 'error', error }),
  reset: () => set({ status: 'idle', pdfUri: null, htmlPreview: '', error: null }),
}));

