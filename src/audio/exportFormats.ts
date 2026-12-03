import { Mp3Encoder } from '@breezystack/lamejs';
import { AudioDataLike, encodeWav } from './wavEncoder';

export type ExportFormatId =
  | 'wav-16'
  | 'wav-24'
  | 'wav-32f'
  | 'mp3-128'
  | 'mp3-192'
  | 'mp3-320'
  | 'flac-16'
  | 'aiff-16';

export type ExportSampleRateOption = 'source' | 48000 | 44100 | 22050 | 16000;
export type ExportChannelOption = 'stereo' | 'mono';
export type ExportSelectionOption = 'trimmed' | 'full';

export interface ExportOptions {
  formatId: ExportFormatId;
  sampleRate: ExportSampleRateOption;
  channels: ExportChannelOption;
  normalize: boolean;
  selection: ExportSelectionOption;
}

export interface ExportFormatMeta {
  id: ExportFormatId;
  label: string;
  shortLabel: string;
  extension: string;
  mimeType: string;
  description: string;
  category: 'Lossless' | 'Compressed';
}

export const EXPORT_FORMATS: ExportFormatMeta[] = [
  {
    id: 'wav-16',
    label: 'WAV · 16-bit PCM',
    shortLabel: 'WAV 16-bit',
    extension: 'wav',
    mimeType: 'audio/wav',
    description: 'Universal uncompressed studio WAV',
    category: 'Lossless',
  },
  {
    id: 'wav-24',
    label: 'WAV · 24-bit PCM',
    shortLabel: 'WAV 24-bit',
    extension: 'wav',
    mimeType: 'audio/wav',
    description: 'High-resolution mastering PCM WAV',
    category: 'Lossless',
  },
  {
    id: 'wav-32f',
    label: 'WAV · 32-bit Float',
    shortLabel: 'WAV 32-bit',
    extension: 'wav',
    mimeType: 'audio/wav',
    description: 'IEEE float DAW headroom WAV',
    category: 'Lossless',
  },
  {
    id: 'mp3-320',
    label: 'MP3 · 320 kbps',
    shortLabel: 'MP3 320k',
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    description: 'Maximum studio MP3 fidelity',
    category: 'Compressed',
  },
  {
    id: 'mp3-192',
    label: 'MP3 · 192 kbps',
    shortLabel: 'MP3 192k',
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    description: 'Balanced podcast & voice sharing',
    category: 'Compressed',
  },
  {
    id: 'mp3-128',
    label: 'MP3 · 128 kbps',
    shortLabel: 'MP3 128k',
    extension: 'mp3',
    mimeType: 'audio/mpeg',
    description: 'Lightweight compact MP3 download',
    category: 'Compressed',
  },
  {
    id: 'flac-16',
    label: 'FLAC · 16-bit Lossless',
    shortLabel: 'FLAC',
    extension: 'flac',
    mimeType: 'audio/flac',
    description: 'Open lossless audio container',
    category: 'Lossless',
  },
  {
    id: 'aiff-16',
    label: 'AIFF · 16-bit PCM',
    shortLabel: 'AIFF',
    extension: 'aiff',
    mimeType: 'audio/aiff',
    description: 'Apple & Pro Tools uncompressed PCM',
    category: 'Lossless',
  },
];

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  formatId: 'wav-16',
  sampleRate: 'source',
  channels: 'stereo',
  normalize: false,
  selection: 'trimmed',
};

export function getExportFormatMeta(formatId: ExportFormatId): ExportFormatMeta {
  return (
    EXPORT_FORMATS.find((item) => item.id === formatId) ?? EXPORT_FORMATS[0]
  );
}

export function resolveExportSampleRate(
  sourceSampleRate: number,
  option: ExportSampleRateOption
): number {
  if (option === 'source') {
    return Math.max(8000, Math.round(sourceSampleRate || 44100));
  }
  return option;
}

export function resolveExportChannels(option: ExportChannelOption): 1 | 2 {
  return option === 'mono' ? 1 : 2;
}

/**
 * Downmixes/upmixes channels, resamples when needed, and optionally normalizes
 * peak level to -1.0 dBFS (~0.89125) to maximize loudness cleanly without clipping.
 */
export function prepareAudioForExport(
  audio: AudioDataLike,
  config: {
    targetChannels: 1 | 2;
    targetSampleRate: number;
    normalize: boolean;
  }
): AudioDataLike {
  const srcChannels = Math.max(1, audio.numberOfChannels);
  const srcRate = Math.max(8000, Math.round(audio.sampleRate));
  const dstRate = Math.max(8000, Math.round(config.targetSampleRate));
  const dstChannels = config.targetChannels;

  // 1. Channel mapping (mono downmix or stereo expansion)
  const channelBuffers: Float32Array[] = [];
  if (dstChannels === 1) {
    if (srcChannels === 1) {
      channelBuffers.push(new Float32Array(audio.getChannelData(0)));
    } else {
      const left = audio.getChannelData(0);
      const right = audio.getChannelData(1);
      const mono = new Float32Array(audio.length);
      for (let i = 0; i < audio.length; i++) {
        mono[i] = 0.5 * ((left[i] ?? 0) + (right[i] ?? 0));
      }
      channelBuffers.push(mono);
    }
  } else {
    if (srcChannels === 1) {
      const mono = audio.getChannelData(0);
      channelBuffers.push(new Float32Array(mono), new Float32Array(mono));
    } else {
      channelBuffers.push(
        new Float32Array(audio.getChannelData(0)),
        new Float32Array(audio.getChannelData(1))
      );
    }
  }

  // 2. Linear resampling if target sample rate differs
  let finalChannels = channelBuffers;
  let finalLength = audio.length;

  if (dstRate !== srcRate && audio.length > 1) {
    const ratio = dstRate / srcRate;
    finalLength = Math.max(1, Math.round(audio.length * ratio));
    finalChannels = channelBuffers.map((src) => {
      const out = new Float32Array(finalLength);
      const srcMaxIdx = src.length - 1;
      for (let i = 0; i < finalLength; i++) {
        const srcPos = i / ratio;
        const idx0 = Math.min(srcMaxIdx, Math.floor(srcPos));
        const idx1 = Math.min(srcMaxIdx, idx0 + 1);
        const frac = srcPos - idx0;
        out[i] = src[idx0] * (1 - frac) + src[idx1] * frac;
      }
      return out;
    });
  }

  // 3. Peak normalization to -1 dBFS (0.89125)
  if (config.normalize) {
    let peak = 0;
    for (const ch of finalChannels) {
      for (let i = 0; i < ch.length; i++) {
        const abs = Math.abs(ch[i]);
        if (abs > peak) peak = abs;
      }
    }
    if (peak > 1e-4) {
      const targetPeak = 0.89125; // -1 dBFS
      const gain = targetPeak / peak;
      for (const ch of finalChannels) {
        for (let i = 0; i < ch.length; i++) {
          ch[i] = Math.max(-1, Math.min(1, ch[i] * gain));
        }
      }
    }
  }

  return {
    sampleRate: dstRate,
    numberOfChannels: dstChannels,
    length: finalLength,
    getChannelData: (ch: number) => finalChannels[ch] ?? finalChannels[0],
  };
}

export function encodeAudioToFormat(
  audio: AudioDataLike,
  formatId: ExportFormatId
): Uint8Array {
  switch (formatId) {
    case 'wav-16':
      return encodeWav(audio, 'pcm16');
    case 'wav-24':
      return encodeWav(audio, 'pcm24');
    case 'wav-32f':
      return encodeWav(audio, 'float32');
    case 'mp3-128':
      return encodeMp3(audio, 128);
    case 'mp3-192':
      return encodeMp3(audio, 192);
    case 'mp3-320':
      return encodeMp3(audio, 320);
    case 'flac-16':
      return encodeFlac(audio);
    case 'aiff-16':
      return encodeAiff(audio);
  }
}

function floatToInt16Array(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i] ?? 0));
    output[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return output;
}

/**
 * Encodes multi-channel audio into a standard MP3 stream locally via @breezystack/lamejs.
 */
export function encodeMp3(audio: AudioDataLike, kbps: 128 | 192 | 320): Uint8Array {
  const channels = audio.numberOfChannels >= 2 ? 2 : 1;
  const sampleRate = Math.max(8000, Math.round(audio.sampleRate));
  const encoder = new Mp3Encoder(channels, sampleRate, kbps);

  const chunks: Uint8Array[] = [];
  const blockSize = 1152;
  const left = floatToInt16Array(audio.getChannelData(0));

  if (channels === 2) {
    const right = floatToInt16Array(audio.getChannelData(1));
    for (let i = 0; i < left.length; i += blockSize) {
      const encoded = encoder.encodeBuffer(
        left.subarray(i, i + blockSize),
        right.subarray(i, i + blockSize)
      );
      if (encoded.length > 0) chunks.push(encoded);
    }
  } else {
    for (let i = 0; i < left.length; i += blockSize) {
      const encoded = encoder.encodeBuffer(left.subarray(i, i + blockSize));
      if (encoded.length > 0) chunks.push(encoded);
    }
  }

  const tail = encoder.flush();
  if (tail.length > 0) chunks.push(tail);

  let totalBytes = 0;
  for (const chunk of chunks) totalBytes += chunk.length;
  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

/**
 * Encodes multi-channel audio into a big-endian 16-bit PCM AIFF file.
 */
export function encodeAiff(audio: AudioDataLike): Uint8Array {
  const numChannels = Math.max(1, audio.numberOfChannels);
  const sampleRate = Math.max(8000, Math.round(audio.sampleRate));
  const numFrames = audio.length;
  const bytesPerSample = 2;
  const soundDataSize = numFrames * numChannels * bytesPerSample;
  const ssndChunkSize = 8 + soundDataSize; // offset(4) + blockSize(4) + PCM
  const commChunkSize = 18;
  const formBodySize = 4 + (8 + commChunkSize) + (8 + ssndChunkSize);
  const totalSize = 8 + formBodySize;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);

  // FORM header
  writeAsciiBE(view, 0, 'FORM');
  view.setUint32(4, formBodySize, false);
  writeAsciiBE(view, 8, 'AIFF');

  // COMM chunk
  writeAsciiBE(view, 12, 'COMM');
  view.setUint32(16, commChunkSize, false);
  view.setInt16(20, numChannels, false);
  view.setUint32(22, numFrames, false);
  view.setInt16(26, 16, false); // sampleSize
  writeExtended80(view, 28, sampleRate);

  // SSND chunk
  const ssndOffset = 38;
  writeAsciiBE(view, ssndOffset, 'SSND');
  view.setUint32(ssndOffset + 4, ssndChunkSize, false);
  view.setUint32(ssndOffset + 8, 0, false); // offset
  view.setUint32(ssndOffset + 12, 0, false); // blockSize

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(audio.getChannelData(ch));
  }

  let writePos = ssndOffset + 16;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] ?? 0));
      const int16 =
        sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
      view.setInt16(writePos, int16, false);
      writePos += 2;
    }
  }

  return new Uint8Array(buffer);
}

/**
 * Encodes multi-channel 16-bit PCM audio into a compliant fLaC lossless stream
 * using fixed-blocksize verbatim subframes with standard CRC-8 and CRC-16 checksums.
 */
export function encodeFlac(audio: AudioDataLike): Uint8Array {
  const numChannels = Math.min(2, Math.max(1, audio.numberOfChannels));
  const sampleRate = Math.max(8000, Math.round(audio.sampleRate));
  const totalSamples = audio.length;
  const maxBlockSize = 4096;
  const bitsPerSample = 16;

  const chData: Int16Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    chData.push(floatToInt16Array(audio.getChannelData(ch)));
  }

  const parts: Uint8Array[] = [];

  // 1. Magic + STREAMINFO metadata block (4 + 4 + 34 = 42 bytes)
  const headerBlock = new Uint8Array(42);
  headerBlock[0] = 0x66; // f
  headerBlock[1] = 0x4c; // L
  headerBlock[2] = 0x61; // a
  headerBlock[3] = 0x43; // C
  headerBlock[4] = 0x80; // isLast = 1, type = 0 (STREAMINFO)
  headerBlock[5] = 0x00;
  headerBlock[6] = 0x00;
  headerBlock[7] = 0x22; // 34 bytes

  const si = new DataView(headerBlock.buffer, 8, 34);
  const effectiveMinBlock = Math.min(maxBlockSize, Math.max(16, totalSamples));
  si.setUint16(0, effectiveMinBlock, false);
  si.setUint16(2, maxBlockSize, false);
  // minFrameSize (24-bit = 0), maxFrameSize (24-bit = 0) -> bytes 4..9 remain 0

  // Bytes 10..17 hold 20-bit sampleRate | 3-bit (channels-1) | 5-bit (bps-1) | 36-bit totalSamples
  const srHigh = (sampleRate >>> 12) & 0xff;
  const srMid = (sampleRate >>> 4) & 0xff;
  const srLow = sampleRate & 0x0f;
  const chBits = (numChannels - 1) & 0x07;
  const bpsBits = (bitsPerSample - 1) & 0x1f;
  const totalHi4 = Math.floor(totalSamples / 0x100000000) & 0x0f;
  const totalLo32 = totalSamples >>> 0;

  si.setUint8(10, srHigh);
  si.setUint8(11, srMid);
  si.setUint8(12, (srLow << 4) | (chBits << 1) | ((bpsBits >> 4) & 0x01));
  si.setUint8(13, ((bpsBits & 0x0f) << 4) | totalHi4);
  si.setUint32(14, totalLo32, false);
  // Bytes 18..33 remain 0 (uncomputed MD5 permitted by FLAC spec)

  parts.push(headerBlock);

  // 2. Encode frames
  let frameIndex = 0;
  for (let start = 0; start < totalSamples; start += maxBlockSize) {
    const blockSize = Math.min(maxBlockSize, totalSamples - start);
    const frameNumberBytes = encodeFlacUtf8Number(frameIndex);
    // Header: 4 fixed bytes + frameNumberBytes + 2 bytes (16-bit blocksize-1) + 1 byte CRC-8
    const headerLenWithoutCrc = 4 + frameNumberBytes.length + 2;
    const framePayloadLen = numChannels * (1 + blockSize * 2);
    const frameBytes = new Uint8Array(headerLenWithoutCrc + 1 + framePayloadLen + 2);

    // Sync code 0xFFF8 (fixed blocksize)
    frameBytes[0] = 0xff;
    frameBytes[1] = 0xf8;
    // Block size code 0111 (16-bit blockSize-1 at end of header) + sample rate code 0000 (from STREAMINFO)
    frameBytes[2] = 0x70;
    // Channel assignment: 0000 = mono, 0001 = stereo L/R; sample size 100 = 16-bit; reserved 0
    frameBytes[3] = ((numChannels === 2 ? 1 : 0) << 4) | (0x4 << 1);

    let pos = 4;
    frameBytes.set(frameNumberBytes, pos);
    pos += frameNumberBytes.length;

    const bsMinus1 = blockSize - 1;
    frameBytes[pos++] = (bsMinus1 >> 8) & 0xff;
    frameBytes[pos++] = bsMinus1 & 0xff;

    frameBytes[pos++] = flacCrc8(frameBytes.subarray(0, headerLenWithoutCrc));

    // Verbatim subframes
    for (let ch = 0; ch < numChannels; ch++) {
      // Subframe header: 0 (pad) | 000001 (verbatim) | 0 (no wasted bits) = 0x02
      frameBytes[pos++] = 0x02;
      const samples = chData[ch];
      for (let i = 0; i < blockSize; i++) {
        const s = samples[start + i] ?? 0;
        frameBytes[pos++] = (s >> 8) & 0xff;
        frameBytes[pos++] = s & 0xff;
      }
    }

    const crc16 = flacCrc16(frameBytes.subarray(0, pos));
    frameBytes[pos++] = (crc16 >> 8) & 0xff;
    frameBytes[pos++] = crc16 & 0xff;

    parts.push(frameBytes);
    frameIndex += 1;
  }

  let totalLen = 0;
  for (const part of parts) totalLen += part.length;
  const output = new Uint8Array(totalLen);
  let outOffset = 0;
  for (const part of parts) {
    output.set(part, outOffset);
    outOffset += part.length;
  }
  return output;
}

function encodeFlacUtf8Number(val: number): Uint8Array {
  if (val < 0x80) return new Uint8Array([val]);
  if (val < 0x800) {
    return new Uint8Array([0xc0 | (val >> 6), 0x80 | (val & 0x3f)]);
  }
  if (val < 0x10000) {
    return new Uint8Array([
      0xe0 | (val >> 12),
      0x80 | ((val >> 6) & 0x3f),
      0x80 | (val & 0x3f),
    ]);
  }
  return new Uint8Array([
    0xf0 | (val >> 18),
    0x80 | ((val >> 12) & 0x3f),
    0x80 | ((val >> 6) & 0x3f),
    0x80 | (val & 0x3f),
  ]);
}

function flacCrc8(data: Uint8Array): number {
  let crc = 0;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function flacCrc16(data: Uint8Array): number {
  let crc = 0;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let b = 0; b < 8; b++) {
      crc =
        (crc & 0x8000) !== 0
          ? ((crc << 1) ^ 0x8005) & 0xffff
          : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function writeAsciiBE(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/** Writes positive integer sampleRate as 80-bit big-endian IEEE 754 extended float. */
function writeExtended80(view: DataView, offset: number, value: number): void {
  if (value <= 0) {
    for (let i = 0; i < 10; i++) view.setUint8(offset + i, 0);
    return;
  }
  const exp = Math.floor(Math.log2(value));
  const biasedExp = exp + 16383;
  const mantissa = Math.round(value * Math.pow(2, 31 - exp)) >>> 0;
  view.setUint16(offset, biasedExp, false);
  view.setUint32(offset + 2, mantissa, false);
  view.setUint32(offset + 6, 0, false);
}

export function estimateExportSizeBytes(
  durationSeconds: number,
  sourceSampleRate: number,
  options: ExportOptions
): number {
  const dur = Math.max(0, durationSeconds);
  const rate = resolveExportSampleRate(sourceSampleRate, options.sampleRate);
  const ch = resolveExportChannels(options.channels);
  switch (options.formatId) {
    case 'wav-16':
    case 'aiff-16':
    case 'flac-16':
      return Math.round(dur * rate * ch * 2) + 64;
    case 'wav-24':
      return Math.round(dur * rate * ch * 3) + 64;
    case 'wav-32f':
      return Math.round(dur * rate * ch * 4) + 64;
    case 'mp3-128':
      return Math.round((dur * 128_000) / 8) + 1024;
    case 'mp3-192':
      return Math.round((dur * 192_000) / 8) + 1024;
    case 'mp3-320':
      return Math.round((dur * 320_000) / 8) + 1024;
  }
}

export function formatExportBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function buildExportFilename(
  slug: string,
  formatId: ExportFormatId,
  prefix = 'voxforging'
): string {
  const meta = getExportFormatMeta(formatId);
  const cleanSlug =
    slug
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'audio';
  return `${prefix}-${cleanSlug}.${meta.extension}`;
}

export function describeExportSummary(
  sourceSampleRate: number,
  durationSeconds: number,
  options: ExportOptions
): string {
  const meta = getExportFormatMeta(options.formatId);
  const rate = resolveExportSampleRate(sourceSampleRate, options.sampleRate);
  const rateLabel =
    rate % 1000 === 0 ? `${rate / 1000} kHz` : `${(rate / 1000).toFixed(2)} kHz`;
  const chLabel = options.channels === 'mono' ? 'Mono' : 'Stereo';
  const est = formatExportBytes(
    estimateExportSizeBytes(durationSeconds, sourceSampleRate, options)
  );
  return `${meta.shortLabel} · ${rateLabel} · ${chLabel} · ~${est}`;
}
