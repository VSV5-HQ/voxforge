import { DspWorkerRequest, DspWorkerResponse } from './dspWorker';
import { buildPitchSpeedBuffer } from './engine';
import { clamp } from './pitchShifter';
import { PresetId } from './presets';

const BUFFER_PRE_DSP_PRESETS = new Set<PresetId>([
  'glitch',
  'reverse-echo',
  'auto-tune',
  'giant',
  'demon',
  'monster',
]);

export function needsBufferPreProcessing(
  pitchSemitones: number,
  speed: number,
  presetId: PresetId | 'custom',
  intensity = 1.0
): boolean {
  const safePitch = clamp(pitchSemitones, -12, 12);
  const safeSpeed = clamp(speed, 0.5, 2.0);
  const safeIntensity = clamp(intensity, 0, 1);

  if (Math.abs(safePitch) >= 0.01 || Math.abs(safeSpeed - 1) >= 0.005) {
    return true;
  }

  return (
    presetId !== 'custom' &&
    BUFFER_PRE_DSP_PRESETS.has(presetId) &&
    safeIntensity > 0.01
  );
}

let workerInstance: Worker | null = null;
let nextJobId = 1;
const pendingJobs = new Map<
  number,
  {
    resolve: (channels: Float32Array[]) => void;
    reject: (reason?: unknown) => void;
  }
>();

function getOrCreateDspWorker(): Worker | null {
  if (typeof Worker === 'undefined') {
    return null;
  }
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./dspWorker.ts', import.meta.url), {
      type: 'module',
    });
    workerInstance.onmessage = (event: MessageEvent<DspWorkerResponse>) => {
      const msg = event.data;
      const pending = pendingJobs.get(msg.jobId);
      if (!pending) return;
      pendingJobs.delete(msg.jobId);
      if (msg.ok) {
        pending.resolve(msg.channels);
      } else {
        pending.reject(new Error(msg.error));
      }
    };
    workerInstance.onerror = (err) => {
      for (const [, pending] of pendingJobs) {
        pending.reject(err);
      }
      pendingJobs.clear();
      workerInstance?.terminate();
      workerInstance = null;
    };
  }
  return workerInstance;
}

function buildAudioBufferFromChannels(
  ctx: BaseAudioContext | null,
  channels: Float32Array[],
  sampleRate: number
): AudioBuffer {
  const numChannels = Math.max(1, channels.length);
  const outLength = Math.max(1, channels[0]?.length ?? 1);
  const outBuffer = ctx
    ? ctx.createBuffer(numChannels, outLength, sampleRate)
    : new AudioBuffer({
        numberOfChannels: numChannels,
        length: outLength,
        sampleRate,
      });
  for (let ch = 0; ch < numChannels; ch++) {
    outBuffer.getChannelData(ch).set(channels[ch]);
  }
  return outBuffer;
}

/**
 * Runs WSOLA pitch/speed and sample-level pre-DSP asynchronously in a Web Worker
 * so long stereo audio (such as the 2m13s preview MP3) never freezes the UI thread.
 * When no pitch/speed/buffer pre-DSP is required, returns source directly with zero copy.
 */
export async function computePitchSpeedBufferAsync(
  ctx: BaseAudioContext | null,
  source: AudioBuffer,
  pitchSemitones: number,
  speed: number,
  presetId: PresetId | 'custom' = 'normal',
  intensity = 1.0,
  signal?: AbortSignal
): Promise<AudioBuffer> {
  if (!needsBufferPreProcessing(pitchSemitones, speed, presetId, intensity)) {
    return source;
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const worker = getOrCreateDspWorker();
  if (!worker) {
    return buildPitchSpeedBuffer(
      ctx,
      source,
      pitchSemitones,
      speed,
      presetId,
      intensity
    );
  }

  const jobId = nextJobId++;
  const inputChannels: Float32Array[] = [];
  const transferables: ArrayBuffer[] = [];
  for (let ch = 0; ch < source.numberOfChannels; ch++) {
    // Copy before transferring ownership so source AudioBuffer remains intact
    const copy = new Float32Array(source.getChannelData(ch));
    inputChannels.push(copy);
    transferables.push(copy.buffer as ArrayBuffer);
  }

  const processedChannels = await new Promise<Float32Array[]>((resolve, reject) => {
    const onAbort = () => {
      pendingJobs.delete(jobId);
      reject(new DOMException('Aborted', 'AbortError'));
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }

    pendingJobs.set(jobId, {
      resolve: (res) => {
        signal?.removeEventListener('abort', onAbort);
        resolve(res);
      },
      reject: (err) => {
        signal?.removeEventListener('abort', onAbort);
        reject(err);
      },
    });

    const request: DspWorkerRequest = {
      jobId,
      channels: inputChannels,
      sampleRate: source.sampleRate,
      pitchSemitones,
      speed,
      presetId,
      intensity: clamp(intensity, 0, 1),
    };
    worker.postMessage(request, transferables);
  });

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  return buildAudioBufferFromChannels(ctx, processedChannels, source.sampleRate);
}
