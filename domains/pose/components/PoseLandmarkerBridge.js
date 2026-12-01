/**
 * @fileoverview Hidden WebView bridge running Google MediaPipe Tasks Vision PoseLandmarker on-device.
 */

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

const MEDIAPIPE_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<script type="module">
  const post = (payload) => {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }
  };

  let landmarker = null;
  let initPromise = null;

  async function initLandmarker() {
    if (landmarker) return landmarker;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      try {
        const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs');
        const { PoseLandmarker, FilesetResolver } = vision;
        const fileset = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'
        );
        const modelUrl =
          'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

        try {
          landmarker = await PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
            runningMode: 'IMAGE',
            numPoses: 1,
            minPoseDetectionConfidence: 0.4,
            minPosePresenceConfidence: 0.4,
            minTrackingConfidence: 0.4,
          });
        } catch (gpuErr) {
          landmarker = await PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
            runningMode: 'IMAGE',
            numPoses: 1,
            minPoseDetectionConfidence: 0.4,
            minPosePresenceConfidence: 0.4,
            minTrackingConfidence: 0.4,
          });
        }

        post({ type: 'READY' });
        return landmarker;
      } catch (err) {
        post({ type: 'ERROR', error: String(err && err.message ? err.message : err) });
        throw err;
      }
    })();

    return initPromise;
  }

  function decodeImage(base64) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode frame image'));
      img.src = 'data:image/jpeg;base64,' + base64;
    });
  }

  async function handleDetect(id, base64) {
    try {
      const model = await initLandmarker();
      const img = await decodeImage(base64);
      const result = model.detect(img);
      const landmarks = (result && result.landmarks && result.landmarks[0]) ? result.landmarks[0] : [];
      post({ type: 'RESULT', id, landmarks });
    } catch (err) {
      post({ type: 'RESULT', id, landmarks: [], error: String(err && err.message ? err.message : err) });
    }
  }

  const onMessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data && data.type === 'DETECT' && data.id && data.base64) {
        handleDetect(data.id, data.base64);
      }
    } catch (e) {}
  };

  window.addEventListener('message', onMessage);
  document.addEventListener('message', onMessage);
  initLandmarker();
</script>
</body>
</html>`;

export const PoseLandmarkerBridge = forwardRef(function PoseLandmarkerBridge(
  { onStatusChange },
  ref
) {
  const webViewRef = useRef(null);
  const readyRef = useRef(false);
  const errorRef = useRef(null);
  const pendingRef = useRef(new Map());
  const readyWaitersRef = useRef([]);
  const seqRef = useRef(0);

  const resolveWaiters = useCallback((isReady, err = null) => {
    const waiters = readyWaitersRef.current.splice(0);
    for (const w of waiters) {
      w(isReady, err);
    }
  }, []);

  useEffect(() => {
    onStatusChange?.('loading');
    const pendingMap = pendingRef.current;
    return () => {
      for (const entry of pendingMap.values()) {
        clearTimeout(entry.timer);
        entry.resolve([]);
      }
      pendingMap.clear();
    };
  }, [onStatusChange]);

  const handleMessage = useCallback(
    (event) => {
      try {
        const payload = JSON.parse(event?.nativeEvent?.data || '{}');
        if (payload.type === 'READY') {
          readyRef.current = true;
          errorRef.current = null;
          onStatusChange?.('ready');
          resolveWaiters(true, null);
        } else if (payload.type === 'ERROR') {
          readyRef.current = false;
          errorRef.current = payload.error || 'Failed to load MediaPipe model';
          onStatusChange?.('error', errorRef.current);
          resolveWaiters(false, errorRef.current);
        } else if (payload.type === 'RESULT' && payload.id) {
          const entry = pendingRef.current.get(payload.id);
          if (entry) {
            clearTimeout(entry.timer);
            pendingRef.current.delete(payload.id);
            entry.resolve(Array.isArray(payload.landmarks) ? payload.landmarks : []);
          }
        }
      } catch {
        // Ignore malformed bridge messages
      }
    },
    [onStatusChange, resolveWaiters]
  );

  useImperativeHandle(
    ref,
    () => ({
      isReady: () => readyRef.current,
      waitUntilReady: (timeoutMs = 12000) => {
        if (readyRef.current) return Promise.resolve(true);
        if (errorRef.current) return Promise.resolve(false);
        return new Promise((resolve) => {
          const timer = setTimeout(() => resolve(readyRef.current), timeoutMs);
          readyWaitersRef.current.push((ok) => {
            clearTimeout(timer);
            resolve(ok);
          });
        });
      },
      detectImageBase64: (base64, timeoutMs = 4500) => {
        if (!base64 || !webViewRef.current) return Promise.resolve([]);
        const id = `frame_${++seqRef.current}`;
        return new Promise((resolve) => {
          const timer = setTimeout(() => {
            pendingRef.current.delete(id);
            resolve([]);
          }, timeoutMs);
          pendingRef.current.set(id, { resolve, timer });
          webViewRef.current.postMessage(JSON.stringify({ type: 'DETECT', id, base64 }));
        });
      },
    }),
    []
  );

  return (
    <View style={styles.hidden} pointerEvents="none">
      <WebView
        ref={webViewRef}
        source={{ html: MEDIAPIPE_HTML, baseUrl: 'https://cdn.jsdelivr.net/' }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        mixedContentMode="always"
        onMessage={handleMessage}
        onError={() => {
          onStatusChange?.('error', 'WebView failed to initialize');
          resolveWaiters(false, 'WebView failed to initialize');
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  hidden: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    top: -10,
    left: -10,
  },
});

export default PoseLandmarkerBridge;

