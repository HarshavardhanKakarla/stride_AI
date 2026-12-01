/**
 * @fileoverview Interactive biomechanics replay screen with synchronized skeleton, angle explorer,
 * tappable joint inspector, event markers, and frame-by-frame scrubbing.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeScreen, Text, IconButton, useTheme } from '../../../platform/design';
import { VideoPlayer } from '../components/VideoPlayer';
import { FrameControls } from '../components/FrameControls';
import { Timeline } from '../components/Timeline';
import { SlowMotionControl } from '../components/SlowMotionControl';
import { SkeletonReplayOverlay } from '../components/SkeletonReplayOverlay';
import { AngleExplorer } from '../components/AngleExplorer';
import { JointInspector } from '../components/JointInspector';
import { CenterOfMass } from '../components/CenterOfMass';
import { StridePath } from '../components/StridePath';
import { GroundContactMarkers } from '../components/GroundContactMarkers';
import { useReplayControls } from '../hooks/useReplayControls';
import { useFrameNavigation } from '../hooks/useFrameNavigation';
import { useReplayStore } from '../store/replayStore';

const OVERLAY_TOGGLES = [
  { key: 'skeleton', label: 'Skeleton' },
  { key: 'jointAngles', label: 'Angles' },
  { key: 'jointLabels', label: 'Labels' },
  { key: 'centerOfMass', label: 'CoM' },
  { key: 'stridePath', label: 'Stride' },
  { key: 'pelvicAlignment', label: 'Pelvis' },
  { key: 'shoulderAlignment', label: 'Shoulders' },
];

export function ReplayScreen({ route }) {
  const { spacing } = useTheme();
  const videoRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const params = route?.params || {};
  const landmarkFrames = params.landmarkFrames || [];
  const events = params.events || [];
  const videoUri = params.videoUri || '';

  const setTotalFrames = useReplayStore((s) => s.setTotalFrames);
  const setCurrentFrame = useReplayStore((s) => s.setCurrentFrame);
  const selectedJointId = useReplayStore((s) => s.selectedJointId);
  const setSelectedJointId = useReplayStore((s) => s.setSelectedJointId);
  const overlays = useReplayStore((s) => s.overlays);
  const toggleOverlay = useReplayStore((s) => s.toggleOverlay);

  const {
    isPlaying,
    currentFrame,
    totalFrames,
    playbackSpeed,
    togglePlay,
    stepForward,
    stepBackward,
    seekToFrame,
    changeSpeed,
  } = useReplayControls(videoRef);

  const { landmarks, angles, com } = useFrameNavigation(landmarkFrames);

  useEffect(() => {
    setTotalFrames(Math.max(1, landmarkFrames.length));
    if (typeof params.initialFrame === 'number') {
      setCurrentFrame(params.initialFrame);
    }
  }, [landmarkFrames.length, params.initialFrame, setTotalFrames, setCurrentFrame]);

  return (
    <SafeScreen>
      <View
        style={styles.stage}
        onLayout={(e) => setCanvasSize(e.nativeEvent.layout)}
      >
        <VideoPlayer
          ref={videoRef}
          videoUri={videoUri}
          onFrameUpdate={(frameIdx) => setCurrentFrame(frameIdx)}
        />

        <StridePath
          landmarkFrames={landmarkFrames}
          currentFrame={currentFrame}
          width={canvasSize.width}
          height={canvasSize.height}
          visible={overlays.stridePath}
        />

        <GroundContactMarkers
          landmarks={landmarks}
          width={canvasSize.width}
          height={canvasSize.height}
          showGroundContact={overlays.groundContact}
          showPelvicAlignment={overlays.pelvicAlignment}
          showShoulderAlignment={overlays.shoulderAlignment}
        />

        <CenterOfMass
          com={com}
          width={canvasSize.width}
          height={canvasSize.height}
          visible={overlays.centerOfMass}
        />

        <SkeletonReplayOverlay
          landmarks={landmarks}
          width={canvasSize.width}
          height={canvasSize.height}
          showSkeleton={overlays.skeleton}
          showLabels={overlays.jointLabels}
          selectedJointId={selectedJointId}
          onSelectJoint={setSelectedJointId}
        />

        <AngleExplorer angles={angles} visible={overlays.jointAngles} />
      </View>

      <ScrollView
        style={styles.controlsScroll}
        contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
      >
        <Timeline
          currentFrame={currentFrame}
          totalFrames={totalFrames}
          events={events}
          onSeek={seekToFrame}
        />

        <FrameControls
          isPlaying={isPlaying}
          currentFrame={currentFrame}
          totalFrames={totalFrames}
          onTogglePlay={togglePlay}
          onStepForward={stepForward}
          onStepBackward={stepBackward}
        />

        <SlowMotionControl speed={playbackSpeed} onChangeSpeed={changeSpeed} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.toggleRow}>
            {OVERLAY_TOGGLES.map((t) => (
              <IconButton
                key={t.key}
                icon={t.label}
                active={!!overlays[t.key]}
                onPress={() => toggleOverlay(t.key)}
                size={32}
              />
            ))}
          </View>
        </ScrollView>

        {selectedJointId ? (
          <JointInspector
            selectedJointId={selectedJointId}
            angles={angles}
            onClose={() => setSelectedJointId(null)}
          />
        ) : (
          <Text variant="caption" color="muted" align="center">
            Tap any joint on the skeleton to inspect angles & ideal ranges
          </Text>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1.35,
    backgroundColor: '#000000',
    position: 'relative',
    overflow: 'hidden',
  },
  controlsScroll: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 6,
  },
});

export default ReplayScreen;

