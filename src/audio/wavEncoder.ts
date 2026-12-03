export interface AudioDataLike {
  sampleRate: number;
  numberOfChannels: number;
  length: number;
  getChannelData(channel: number): Float32Array;
}

export type WavEncodingFormat = 'pcm16' | 'pcm24' | 'float32';

/**
 * Encodes multi-channel float audio data into a standard RIFF/WAVE binary
 * supporting 16-bit PCM (default), 24-bit PCM, or 32-bit IEEE Float.
 */
export function encodeWav(
  audio: AudioDataLike,
  encoding: WavEncodingFormat = 'pcm16'
): Uint8Array {
  const numChannels = Math.max(1, audio.numberOfChannels);
  const sampleRate = Math.max(8000, Math.round(audio.sampleRate));
  const numFrames = audio.length;

  const bitsPerSample =
    encoding === 'float32' ? 32 : encoding === 'pcm24' ? 24 : 16;
  const audioFormat = encoding === 'float32' ? 3 : 1; // 1 = PCM, 3 = IEEE Float
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataByteLength = numFrames * blockAlign;
  const totalByteLength = 44 + dataByteLength;

  const buffer = new ArrayBuffer(totalByteLength);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(view, 8, 'WAVE');

  // fmt sub-chunk
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM/Float)
  view.setUint16(20, audioFormat, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data sub-chunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(audio.getChannelData(ch));
  }

  let offset = 44;
  if (encoding === 'float32') {
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = channels[ch][i] ?? 0;
        const clamped = Math.max(-1, Math.min(1, sample));
        view.setFloat32(offset, clamped, true);
        offset += 4;
      }
    }
  } else if (encoding === 'pcm24') {
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = channels[ch][i] ?? 0;
        const clamped = Math.max(-1, Math.min(1, sample));
        const int24 =
          clamped < 0
            ? Math.round(clamped * 0x800000)
            : Math.round(clamped * 0x7fffff);
        view.setUint8(offset, int24 & 0xff);
        view.setUint8(offset + 1, (int24 >> 8) & 0xff);
        view.setUint8(offset + 2, (int24 >> 16) & 0xff);
        offset += 3;
      }
    }
  } else {
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = channels[ch][i] ?? 0;
        const clamped = Math.max(-1, Math.min(1, sample));
        const int16 =
          clamped < 0
            ? Math.round(clamped * 0x8000)
            : Math.round(clamped * 0x7fff);
        view.setInt16(offset, int16, true);
        offset += 2;
      }
    }
  }

  return new Uint8Array(buffer);
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
