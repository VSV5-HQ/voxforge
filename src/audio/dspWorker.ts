import { applyBufferPreEffectChannel } from './dspEffects';
import { processPitchAndSpeedChannel } from './pitchShifter';
import { PresetId } from './presets';

export interface DspWorkerRequest {
  jobId: number;
  channels: Float32Array[];
  sampleRate: number;
  pitchSemitones: number;
  speed: number;
  presetId: PresetId | 'custom';
  intensity: number;
}

export interface DspWorkerSuccessResponse {
  jobId: number;
  ok: true;
  channels: Float32Array[];
}

export interface DspWorkerErrorResponse {
  jobId: number;
  ok: false;
  error: string;
}

export type DspWorkerResponse = DspWorkerSuccessResponse | DspWorkerErrorResponse;

self.onmessage = (event: MessageEvent<DspWorkerRequest>) => {
  const {
    jobId,
    channels,
    sampleRate,
    pitchSemitones,
    speed,
    presetId,
    intensity,
  } = event.data;

  try {
    const processedChannels: Float32Array[] = [];
    const transferables: ArrayBuffer[] = [];

    for (const input of channels) {
      const shifted = processPitchAndSpeedChannel(
        input,
        sampleRate,
        pitchSemitones,
        speed
      );
      const enhanced = applyBufferPreEffectChannel(
        shifted,
        sampleRate,
        presetId,
        intensity
      );
      processedChannels.push(enhanced);
      transferables.push(enhanced.buffer as ArrayBuffer);
    }

    const response: DspWorkerSuccessResponse = {
      jobId,
      ok: true,
      channels: processedChannels,
    };
    (
      self as unknown as {
        postMessage: (msg: DspWorkerResponse, transfer?: Transferable[]) => void;
      }
    ).postMessage(response, transferables);
  } catch (err) {
    const response: DspWorkerErrorResponse = {
      jobId,
      ok: false,
      error: err instanceof Error ? err.message : 'DSP processing failed',
    };
    (
      self as unknown as {
        postMessage: (msg: DspWorkerResponse) => void;
      }
    ).postMessage(response);
  }
};
