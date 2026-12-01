/**
 * @fileoverview Interactive biomechanics replay screen with timestamp-locked skeleton,
 * angle explorer, tappable joint inspector, SQLite hydration, and frame stepping.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeScreen, Text, IconButton, Badge, useTheme } from '../../../platform/design';
import { getLandmarksByRunId } from '../../../platform/database/repositories/landmarkRepository';
import { getAnalysisByRunId } from '../../../platform/database/repositories/analysisRepository';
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
import { INSPECTABLE_JOINTS } from '../constants/replayConfig';

const OVERLAY_TOGGLES = [
  { key: 'skeleton', label: 'Skeleton' },
  { key: 'jointAngles', label: 'Angles' },
  { key: 'jointLabels', label: 'Labels' },
  { key: 'centerOfMass', label: 'CoM' },
  { key: 'stridePath', label: 'Stride' },
  { key: 'groundContact', label: 'Contacts' },
  { key: 'pelvicAlignment', label: 'Pelvis' },
  { key: 'shoulderAlignment', label: 'Shoulders' },
];

function findNearestFrameIndex(frames, targetMs) {
  if (!Array.isArray(frames) || frames.length === 0) return 0;
  let lo = 0;
  let hi = frames.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((frames[mid].timestampMs ?? 0) < targetMs) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  if (lo > 0) {
    const prevDiff = Math.abs(targetMs - (frames[lo - 1].timestampMs ?? 0));
    const currDiff = Math.abs((frames[lo].timestampMs ?? 0) - targetMs);
    if (prevDiff < currDiff) return lo - 1;
  }
  return lo;
}

export function ReplayScreen({ navigation, route }) {
  const { colors, radii, spacing } = useTheme();
  const videoRef = React.useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const params = route?.params || {};
  const videoUri = params.videoUri || '';
  const [frames, setFrames] = useState(() => params.landmarkFrames || []);
  const [events, setEvents] = useState(() => params.events || []);
  const [isHydrating, setIsHydrating] = useState(false);

  const setTotalFrames = useReplayStore((s) => s.setTotalFrames);
  const setCurrentFrame = useReplayStore((s) => s.setCurrentFrame);
  const setPlaying = useReplayStore((s) => s.setPlaying);
  const setFps = useReplayStore((s) => s.setFps);
  const selectedJointId = useReplayStore((s) => s.selectedJointId);
  const setSelectedJointId = useReplayStore((s) => s.setSelectedJointId);
  const overlays = useReplayStore((s) => s.overlays);
  const toggleOverlay = useReplayStore((s) => s.toggleOverlay);

  // Hydrate landmarks & events from SQLite if opened from HistoryScreen
  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (params.landmarkFrames?.length > 0 || !params.runId) return;
      setIsHydrating(true);
      try {
        const [loadedFrames, loadedAnalysis] = await Promise.all([
          getLandmarksByRunId(params.runId),
          getAnalysisByRunId(params.runId),
        ]);
        if (!active) return;
        if (loadedFrames?.length > 0) setFrames(loadedFrames);
        if (loadedAnalysis?.events?.length > 0) setEvents(loadedAnalysis.events);
      } catch {
        // Non-fatal if DB record unavailable
      } finally {
        if (active) setIsHydrating(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [params.runId, params.landmarkFrames]);

  const {
    isPlaying,
    currentFrame,
    totalFrames,
    playbackSpeed,
    togglePlay,
    changeSpeed,
  } = useReplayControls(videoRef);

  const { landmarks, angles, com } = useFrameNavigation(frames);

  useEffect(() => {
    const count = Math.max(1, frames.length);
    setTotalFrames(count);
    const durationMs =
      params.durationMs ||
      (frames.length > 1 ? frames[frames.length - 1]?.timestampMs || 3000 : 3000);
    if (frames.length > 1 && durationMs > 0) {
      setFps(Math.max(1, Math.round((frames.length / durationMs) * 1000)));
    } else if (params.fps) {
      setFps(params.fps);
    }
    if (typeof params.initialFrame === 'number') {
      setCurrentFrame(params.initialFrame);
    }
  }, [frames, params.durationMs, params.fps, params.initialFrame, setTotalFrames, setFps, setCurrentFrame]);

  const seekToFrameSynced = useCallback(
    async (frameIndex) => {
      const clamped = Math.max(0, Math.min(Math.max(0, frames.length - 1), frameIndex));
      setCurrentFrame(clamped);
      const targetMs = frames[clamped]?.timestampMs ?? Math.round((clamped / 30) * 1000);
      if (videoRef?.current?.setPositionAsync) {
        try {
          await videoRef.current.setPositionAsync(targetMs);
        } catch {}
      }
    },
    [frames, setCurrentFrame]
  );

  const handleVideoTimeUpdate = useCallback(
    (positionMs, playing) => {
      if (frames.length === 0) return;
      const idx = findNearestFrameIndex(frames, positionMs);
      setCurrentFrame(idx);
      if (typeof playing === 'boolean' && playing !== isPlaying) {
        setPlaying(playing);
      }
    },
    [frames, setCurrentFrame, isPlaying, setPlaying]
  );

  return (
    <SafeScreen>
      <View
        testID="replay-stage"
        style={styles.stage}
        onLayout={(e) => setCanvasSize(e.nativeEvent.layout)}
      >
        <VideoPlayer
          ref={videoRef}
          videoUri={videoUri}
          onTimeUpdate={handleVideoTimeUpdate}
          onPlayStateChange={(playing) => setPlaying(playing)}
        />

        <StridePath
          landmarkFrames={frames}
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

        <AngleExplorer angles={angles} visible={overlays.jointAngles} />

        {/* Interactive Skeleton sits highest on the video canvas so joint taps always register */}
        <SkeletonReplayOverlay
          landmarks={landmarks}
          width={canvasSize.width}
          height={canvasSize.height}
          showSkeleton={overlays.skeleton}
          showLabels={overlays.jointLabels}
          selectedJointId={selectedJointId}
          onSelectJoint={(jointId) =>
            setSelectedJointId(selectedJointId === jointId ? null : jointId)
          }
        />

        {/* Top stage bar with Back button & pose detection indicator */}
        <View style={styles.stageHeader} pointerEvents="box-none">
          <IconButton
            icon={<Ionicons name="arrow-back" size={18} color="#FFFFFF" />}
            label="Back"
            onPress={() => navigation?.goBack()}
            size={36}
            style={{ backgroundColor: colors.overlay, borderColor: 'transparent' }}
          />
          {isHydrating ? (
            <Badge label="LOADING TELEMETRY..." variant="info" />
          ) : frames.length === 0 ? (
            <Badge label="NO POSE TELEMETRY" variant="warning" />
          ) : !landmarks ? (
            <Badge label="FRAME OUT OF VIEW" variant="neutral" />
          ) : (
            <Badge label={`POSE SYNCED (${currentFrame + 1}/${frames.length})`} variant="positive" />
          )}
        </View>
      </View>

      <ScrollView
        style={styles.controlsScroll}
        contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
      >
        <Timeline
          currentFrame={currentFrame}
          totalFrames={totalFrames}
          events={events}
          onSeek={seekToFrameSynced}
        />

        <FrameControls
          isPlaying={isPlaying}
          currentFrame={currentFrame}
          totalFrames={totalFrames}
          onTogglePlay={togglePlay}
          onStepForward={(delta = 1) => {
            if (isPlaying) videoRef.current?.pauseAsync?.();
            seekToFrameSynced(currentFrame + delta);
          }}
          onStepBackward={(delta = 1) => {
            if (isPlaying) videoRef.current?.pauseAsync?.();
            seekToFrameSynced(currentFrame - delta);
          }}
        />

        <SlowMotionControl speed={playbackSpeed} onChangeSpeed={changeSpeed} />

        {/* Overlay Layer Toggles */}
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

        {/* Quick Joint Selection Strip */}
        {angles ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.toggleRow}>
              {INSPECTABLE_JOINTS.map((joint) => {
                const active = selectedJointId === joint.id;
                return (
                  <Pressable
                    key={joint.id}
                    onPress={() => setSelectedJointId(active ? null : joint.id)}
                    style={[
                      styles.jointChip,
                      {
                        backgroundColor: active ? colors.primarySubtle : colors.surfaceSubtle,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radii.full,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      style={{
                        color: active ? colors.primary : colors.textSecondary,
                        fontWeight: '600',
                      }}
                    >
                      {joint.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        ) : null}

        {selectedJointId ? (
          <JointInspector
            selectedJointId={selectedJointId}
            angles={angles}
            onClose={() => setSelectedJointId(null)}
          />
        ) : (
          <Text variant="caption" color="muted" align="center">
            Tap any skeleton joint or select a joint above to inspect angles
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
  stageHeader: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  controlsScroll: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 6,
  },
  jointChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});

export default ReplayScreen;
