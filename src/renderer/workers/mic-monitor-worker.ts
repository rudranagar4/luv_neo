// Worker thread for calculating RMS and peak levels from PCM streams
// Models reference mic-monitor-worker.js

interface AudioFrameMessage {
  type: 'frame';
  source: 'mic' | 'system';
  buffer: ArrayBuffer;
}

let micRms = 0;
let systemRms = 0;
let monitorInterval: any = null;

function calculateRms(buffer: ArrayBuffer): number {
  const pcm16 = new Int16Array(buffer);
  if (pcm16.length === 0) return 0;

  let sumSquares = 0;
  for (let i = 0; i < pcm16.length; i++) {
    const normalized = pcm16[i] / 32768.0;
    sumSquares += normalized * normalized;
  }
  const rms = Math.sqrt(sumSquares / pcm16.length);
  return Math.min(1.0, rms * 3.5); // Boost scale for visual responsiveness
}

self.onmessage = (event: MessageEvent<AudioFrameMessage | { type: 'stop' }>) => {
  const data = event.data;

  if (data.type === 'frame') {
    const level = calculateRms(data.buffer);
    if (data.source === 'mic') {
      micRms = micRms * 0.7 + level * 0.3; // exponential smoothing
    } else {
      systemRms = systemRms * 0.7 + level * 0.3;
    }
  } else if (data.type === 'stop') {
    if (monitorInterval) clearInterval(monitorInterval);
  }
};

// Regularly emit smoothed levels for UI meter rendering (30 fps)
monitorInterval = setInterval(() => {
  self.postMessage({
    type: 'levels',
    micLevel: Math.round(micRms * 100) / 100,
    systemLevel: Math.round(systemRms * 100) / 100,
  });

  // Natural decay when no audio frames arrive
  micRms *= 0.88;
  systemRms *= 0.88;
}, 33);

export {};
