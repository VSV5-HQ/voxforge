import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  __resetPreviewAudioCacheForTests,
  DEFAULT_PREVIEW_AUDIO_NAME,
  DEFAULT_PREVIEW_AUDIO_PATH,
  fetchPreviewAudioBytes,
  loadDefaultPreviewAudio,
  resolvePreviewAudioUrl,
} from './previewAudio';

test('preview MP3 asset exists in public/assets/aistudio and resolves reliably', () => {
  const relativeWorkspacePath = DEFAULT_PREVIEW_AUDIO_PATH.replace(/^\/+/, '');
  const diskPath = resolve(process.cwd(), 'public', relativeWorkspacePath);

  assert.equal(DEFAULT_PREVIEW_AUDIO_NAME, 'file_example_MP3_5MG.mp3');
  assert.ok(existsSync(diskPath), `Missing preview asset at ${diskPath}`);
  assert.ok(statSync(diskPath).size > 5_000_000, 'Expected ~5MB MP3 file');

  assert.equal(resolvePreviewAudioUrl('/'), DEFAULT_PREVIEW_AUDIO_PATH);
  assert.equal(
    resolvePreviewAudioUrl('/subpath/'),
    `/subpath${DEFAULT_PREVIEW_AUDIO_PATH}`
  );
});

test('fetchPreviewAudioBytes and loadDefaultPreviewAudio cache single download and recover from failures', async () => {
  __resetPreviewAudioCacheForTests();

  let fetchCalls = 0;
  let shouldFail = true;
  const mockFetcher: typeof fetch = async () => {
    fetchCalls += 1;
    if (shouldFail) {
      return new Response(null, { status: 503 });
    }
    return new Response(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]), {
      status: 200,
      headers: { 'Content-Type': 'audio/mpeg' },
    });
  };

  await assert.rejects(
    () => fetchPreviewAudioBytes(mockFetcher, '/'),
    /HTTP 503/
  );
  assert.equal(fetchCalls, 1);

  // Subsequent attempt retries cleanly after failure
  shouldFail = false;
  let decodeCalls = 0;
  const fakeDecoded = {
    duration: 132.96,
    sampleRate: 44100,
    numberOfChannels: 2,
    length: Math.round(132.96 * 44100),
  } as unknown as AudioBuffer;

  const fakeCtx = {
    decodeAudioData: async (buf: ArrayBuffer) => {
      decodeCalls += 1;
      assert.equal(buf.byteLength, 8);
      return fakeDecoded;
    },
  };

  const [first, second] = await Promise.all([
    loadDefaultPreviewAudio(fakeCtx, { fetcher: mockFetcher, baseUrl: '/' }),
    loadDefaultPreviewAudio(fakeCtx, { fetcher: mockFetcher, baseUrl: '/' }),
  ]);

  assert.equal(first, fakeDecoded);
  assert.equal(second, fakeDecoded);
  assert.equal(fetchCalls, 2); // 1 failed + 1 succeeded total
  assert.equal(decodeCalls, 1);

  // Subsequent call resolves from cache without additional fetch or decode
  const third = await loadDefaultPreviewAudio(fakeCtx, {
    fetcher: mockFetcher,
    baseUrl: '/',
  });
  assert.equal(third, fakeDecoded);
  assert.equal(fetchCalls, 2);
  assert.equal(decodeCalls, 1);

  __resetPreviewAudioCacheForTests();
});
