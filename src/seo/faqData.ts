export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const VOXFORGING_FAQS: FaqItem[] = [
  {
    id: 'is-voxforging-free',
    question: 'Is VoxForging free?',
    answer:
      'Yes. VoxForging is free to use in your browser, including all 32 voice effects, live microphone recording, pitch and speed controls, A/B comparison, batch processing, and local audio file exports with no paid subscriptions or watermarks.',
  },
  {
    id: 'audio-upload-privacy',
    question: 'Does VoxForging upload my audio to a server?',
    answer:
      'No. All microphone capture, file decoding, WSOLA pitch shifting, speed scaling, effect filtering, and output file encoding run locally inside your browser memory using the Web Audio API. Your recordings and audio files are never uploaded to remote servers.',
  },
  {
    id: 'supported-audio-formats',
    question: 'Which audio formats are supported?',
    answer:
      'You can import MP3, WAV, OGG, and M4A audio files up to 100 MB per file (or record directly from a microphone) and export locally in WAV (16-bit PCM, 24-bit PCM, or 32-bit Float), MP3 (128, 192, or 320 kbps), FLAC (16-bit lossless), or AIFF (16-bit PCM), as well as A/B and batch ZIP archives.',
  },
  {
    id: 'mobile-compatibility',
    question: 'Can I use VoxForging on mobile?',
    answer:
      'Yes. VoxForging adapts to mobile and tablet viewports on modern iOS and Android browsers, with touch-friendly sliders, collapsible export controls, and responsive navigation so you can record or import clips on the go.',
  },
  {
    id: 'change-voice-pitch',
    question: 'Can I change voice pitch?',
    answer:
      'Yes. Use the Pitch Shift slider to shift voice pitch independently from -12 to +12 semitones in 0.5-semitone steps without distorting speech tempo, or choose one of the 32 presets to load pre-tuned pitch and EQ curves automatically.',
  },
  {
    id: 'adjust-audio-speed',
    question: 'Can I adjust audio speed?',
    answer:
      'Yes. The Playback Speed slider lets you slow audio down to 0.50x or speed it up to 2.00x in 0.05x increments independently of pitch shifting, allowing faster narration or dramatic slow-motion effects without unwanted pitch drift.',
  },
  {
    id: 'download-processed-audio',
    question: 'Can I download processed audio?',
    answer:
      'Yes. Click Download WAV (or switch the quick format selector to MP3, FLAC, or AIFF) to render and save the processed clip directly to your device. Export Options also let you download the original clip, choose sample rates, normalize peaks, or save an A/B comparison ZIP pack.',
  },
  {
    id: 'account-requirement',
    question: 'Does VoxForging require an account?',
    answer:
      'No. Every tool in the Voice Studio works immediately with no sign-up required. Creating a VoxForging account is completely optional and only provides access to a personal account profile dashboard.',
  },
  {
    id: 'supported-browsers',
    question: 'Which browsers are supported?',
    answer:
      'VoxForging runs in current desktop and mobile versions of Google Chrome, Microsoft Edge, Mozilla Firefox, and Apple Safari that support the Web Audio API. Live microphone capture also requires MediaRecorder and microphone permission support.',
  },
  {
    id: 'audio-processing-failures',
    question: 'Why might an audio file fail to process?',
    answer:
      'An import can fail if the file is empty (0 bytes), larger than the 100 MB per-file limit, corrupted, DRM-protected, or encoded with a codec variant your browser decoder does not support. Exporting or converting the source clip to standard WAV or MP3 usually resolves decoding issues.',
  },
];
