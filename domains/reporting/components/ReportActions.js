/**
 * @fileoverview Save, download, and share actions for generated PDF reports.
 */

import React from 'react';
import { View } from 'react-native';
import { Button, useTheme } from '../../../platform/design';

export function ReportActions({
  onGenerate,
  onShare,
  isGenerating = false,
  hasPdf = false,
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Button
        title={hasPdf ? 'Regenerate PDF Report' : 'Generate PDF Report'}
        loading={isGenerating}
        onPress={onGenerate}
        fullWidth
        size="lg"
      />
      {hasPdf ? (
        <Button
          title="Share / Download PDF"
          variant="accent"
          onPress={onShare}
          fullWidth
          size="lg"
        />
      ) : null}
    </View>
  );
}

export default ReportActions;

