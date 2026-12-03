import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExportFilename,
  DEFAULT_EXPORT_OPTIONS,
  describeExportSummary,
  encodeAiff,
  encodeAudioToFormat,
  encodeFlac,
  encodeMp3,
  estimateExportSizeBytes,
  EXPORT_FORMATS,
  prepareAudioForExport,
} from './exportFormats';

function makeSineAudio(sampleRate = 44100, seconds = 0.25, channels = 2) {
  const length = Math.round(sampleRate * seconds);
  const ch0 = new Float32Array(length);
  const ch1 = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const val = 0.25 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
    ch0[i] = val;
    ch1[i] = -val;
  }
  return {
    sampleRate,
    numberOfChannels: channels,
    length,
    getChannelData: (c: number) => (c === 0 ? ch0 : ch1),
  };
}

test('prepareAudioForExport handles mono downmix, resampling, and -1 dBFS normalization', () => {
  const quiet = new Float32Array([0.1, -0.2, 0.05, 0.0]);
  const right = new Float32Array([0.1, -0.2, 0.05, 0.0]);
  const prepared = prepareAudioForExport(
    {
      sampleRate: 44100,
      numberOfChannels: 2,
      length: 4,
      getChannelData: (c) => (c === 0 ? quiet : right),
    },
    { targetChannels: 1, targetSampleRate: 22050, normalize: true }
  );

  assert.equal(prepared.numberOfChannels, 1);
  assert.equal(prepared.sampleRate, 22050);
  assert.equal(prepared.length, 2);

  let peak = 0;
  const out = prepared.getChannelData(0);
  for (let i = 0; i < out.length; i++) {
    peak = Math.max(peak, Math.abs(out[i]));
  }
  assert.ok(Math.abs(peak - 0.89125) < 0.01);
});

test('encodeMp3 produces non-empty valid MPEG audio frames', () => {
  const audio = makeSineAudio(44100, 0.25, 2);
  const mp3 = encodeMp3(audio, 192);
  assert.ok(mp3.byteLength > 1500);
  // MP3 frame sync starts with 0xFF 0xFB (or 0xFF 0xFA)
  assert.equal(mp3[0], 0xff);
  assert.equal(mp3[1] & 0xe0, 0xe0);
});

test('encodeAiff writes valid FORM/AIFF/COMM/SSND chunks', () => {
  const audio = makeSineAudio(44100, 0.1, 2);
  const aiff = encodeAiff(audio);
  const ascii = (start: number, len: number) =>
    String.fromCharCode(...aiff.slice(start, start + len));
  assert.equal(ascii(0, 4), 'FORM');
  assert.equal(ascii(8, 4), 'AIFF');
  assert.equal(ascii(12, 4), 'COMM');
  assert.equal(ascii(38, 4), 'SSND');
  assert.equal(aiff.byteLength, 54 + audio.length * 2 * 2);
});

test('encodeFlac writes valid fLaC magic, STREAMINFO, and frame sync bytes', () => {
  const audio = makeSineAudio(44100, 0.12, 2);
  const flac = encodeFlac(audio);
  const magic = String.fromCharCode(...flac.slice(0, 4));
  assert.equal(magic, 'fLaC');
  // Last metadata block flag (0x80) + length 34 (0x000022)
  assert.equal(flac[4], 0x80);
  assert.equal(flac[7], 34);
  // First audio frame sync immediately follows 42-byte header
  assert.equal(flac[42], 0xff);
  assert.equal(flac[43], 0xf8);
});

test('encodeAudioToFormat handles all 8 export formats cleanly', () => {
  const audio = makeSineAudio(44100, 0.1, 2);
  for (const fmt of EXPORT_FORMATS) {
    const bytes = encodeAudioToFormat(audio, fmt.id);
    assert.ok(bytes.byteLength > 100, `Expected non-empty bytes for ${fmt.id}`);
  }
});

test('export metadata helpers format filenames, estimates, and summaries cleanly', () => {
  assert.equal(
    buildExportFilename('Robot', 'mp3-320'),
    'voxforging-robot.mp3'
  );
  assert.equal(
    buildExportFilename('Original', 'flac-16'),
    'voxforging-original.flac'
  );
  const est = estimateExportSizeBytes(2.0, 44100, {
    ...DEFAULT_EXPORT_OPTIONS,
    formatId: 'mp3-192',
  });
  assert.ok(est > 45_000 && est < 55_000);
  const summary = describeExportSummary(44100, 2.0, {
    ...DEFAULT_EXPORT_OPTIONS,
    formatId: 'wav-24',
    channels: 'mono',
    sampleRate: 48000,
  });
  assert.match(summary, /WAV 24-bit · 48 kHz · Mono/);
});
