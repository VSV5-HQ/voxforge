import { sliceAudioBuffer } from './trimmer';

export const DEFAULT_PREVIEW_AUDIO_PATH =
  '/assets/aistudio/file_example_MP3_5MG_b36fd7c6.mp3';
export const DEFAULT_PREVIEW_AUDIO_NAME = 'file_example_MP3_5MG.mp3';

let cachedBytesPromise: Promise<ArrayBuffer> | null = null;
let cachedDecodedBuffer: AudioBuffer | null = null;
let cachedDecodePromise: Promise<AudioBuffer> | null = null;

export function resolvePreviewAudioUrl(baseUrl?: string): string {
  const effectiveBase =
    baseUrl ??
    (typeof import.meta !== 'undefined' &&
    typeof (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ===
      'string'
      ? (import.meta as { env?: { BASE_URL?: string } }).env!.BASE_URL!
      : '/');

  const trimmedBase = effectiveBase.replace(/\/+$/, '');
  const normalizedAsset = DEFAULT_PREVIEW_AUDIO_PATH.startsWith('/')
    ? DEFAULT_PREVIEW_AUDIO_PATH
    : `/${DEFAULT_PREVIEW_AUDIO_PATH}`;

  return `${trimmedBase}${normalizedAsset}`;
}

export function fetchPreviewAudioBytes(
  fetcher: typeof fetch = fetch,
  baseUrl?: string
): Promise<ArrayBuffer> {
  if (cachedBytesPromise) {
    return cachedBytesPromise;
  }

  const url = resolvePreviewAudioUrl(baseUrl);
  const promise = fetcher(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} loading preview audio`);
      }
      const buffer = await res.arrayBuffer();
      if (!buffer || buffer.byteLength === 0) {
        throw new Error('Preview audio file was empty');
      }
      return buffer;
    })
    .catch((err) => {
      if (cachedBytesPromise === promise) {
        cachedBytesPromise = null;
      }
      throw err;
    });

  cachedBytesPromise = promise;
  return promise;
}

/**
 * Fetches and decodes the default preview MP3 once per session,
 * reusing the decoded AudioBuffer across clicks, effect previews, and batch demos.
 */
export async function loadDefaultPreviewAudio(
  ctx: Pick<BaseAudioContext, 'decodeAudioData'>,
  options?: { fetcher?: typeof fetch; baseUrl?: string }
): Promise<AudioBuffer> {
  if (cachedDecodedBuffer) {
    return cachedDecodedBuffer;
  }

  if (cachedDecodePromise) {
    return cachedDecodePromise;
  }

  const promise = (async () => {
    const rawBytes = await fetchPreviewAudioBytes(
      options?.fetcher,
      options?.baseUrl
    );
    // Pass a cloned ArrayBuffer because decodeAudioData detaches the input buffer
    const decoded = await ctx.decodeAudioData(rawBytes.slice(0));
    if (!decoded || decoded.duration <= 0) {
      throw new Error('Decoded preview audio contains no playable frames');
    }
    cachedDecodedBuffer = decoded;
    return decoded;
  })().catch((err) => {
    if (cachedDecodePromise === promise) {
      cachedDecodePromise = null;
    }
    throw err;
  });

  cachedDecodePromise = promise;
  return promise;
}

export interface PreviewBatchSliceSpec {
  name: string;
  buffer: AudioBuffer;
}

/**
 * Derives 3 short showcase slices from the decoded preview MP3 for Batch Queue testing
 * without keeping any legacy synthetic demo audio generator.
 */
export function createPreviewBatchSlices(
  ctx: BaseAudioContext | null,
  source: AudioBuffer
): PreviewBatchSliceSpec[] {
  const duration = source.duration;
  const clipSpan = Math.min(4, Math.max(0.5, duration / 4));
  const offsets = [
    0,
    Math.min(Math.max(0, duration - clipSpan), Math.round(duration * 0.33)),
    Math.min(Math.max(0, duration - clipSpan), Math.round(duration * 0.66)),
  ];

  return offsets.map((startSec, idx) => ({
    name: `0${idx + 1}-preview-part-${idx + 1}.mp3`,
    buffer: sliceAudioBuffer(ctx, source, startSec, startSec + clipSpan),
  }));
}

export function __resetPreviewAudioCacheForTests(): void {
  cachedBytesPromise = null;
  cachedDecodedBuffer = null;
  cachedDecodePromise = null;
}
