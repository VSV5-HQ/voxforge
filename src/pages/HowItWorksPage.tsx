import { AdSlotZone } from '../components/AdSlotZone';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { RoutePath } from '../seo/routes';

interface HowItWorksPageProps {
  onNavigate: (path: RoutePath) => void;
}

const GUIDE_STEPS = [
  {
    number: '01',
    title: 'How to import audio',
    summary:
      'Load existing recordings directly from your computer, phone, or tablet into browser memory.',
    instructions:
      'Click Upload MP3 / WAV in the Audio Workbench toolbar—or drag and drop a file onto the studio panel—to import MP3, WAV, OGG, or M4A recordings (up to 100 MB per file). Once decoded, the full clip appears inside the waveform viewer where you can refine the Start Time and End Time trim sliders down to 0.2 seconds.',
    example:
      'Example: Drop two or more voiceover lines onto the workbench at once to switch automatically into Batch Queue mode and process every file with one shared effect configuration.',
  },
  {
    number: '02',
    title: 'How to record audio',
    summary:
      'Capture live voice takes straight from a USB, headset, or built-in device microphone.',
    instructions:
      'Select Record Voice and approve your browser microphone permission prompt. While recording, VoxForging displays an elapsed timer and live input level bars so you can verify signal strength before clicking Stop Recording. Your take decodes locally and loads onto the interactive waveform.',
    example:
      'Example: Don’t have a mic connected right now? Click Try Demo Voice to load the built-in MP3 preview track immediately and explore every control.',
  },
  {
    number: '03',
    title: 'How to choose voice effects',
    summary:
      'Filter, preview, and favorite 32 categorized Web Audio presets built for speech and character design.',
    instructions:
      'Browse presets by category—Funny, Robot & Sci-Fi, Cinematic, Music & Studio, and Special Effects—or filter by keyword in the Effect Library search bar. Click the play icon on any preset card for an instant quick preview, click the card body to apply its full parameter curve, and click the star icon to save favorites.',
    example:
      'Example: Pick Walkie-Talkie Radio under Cinematic for tactical team comms, or Auto-Tune and Studio Vocal under Music & Studio for clean vocal presence.',
  },
  {
    number: '04',
    title: 'How to adjust pitch and speed',
    summary:
      'Control vocal register (-12 to +12 semitones) and pacing (0.50x to 2.00x) independently.',
    instructions:
      'Use the Pitch Shift slider in 0.5-semitone increments from -12 st (one full octave down) to +12 st (one full octave up) without speeding up or slowing down your words. Adjust Playback Speed independently from 0.50x to 2.00x in 0.05x steps to tighten pacing or create deliberate slow-motion delivery.',
    example:
      'Example: Set Pitch Shift to -4.0 st and Speed to 0.95x for a grounded trailer narrator tone, or keep Pitch Shift at 0 st and raise Speed to 1.25x for brisk tutorial voiceovers.',
  },
  {
    number: '05',
    title: 'How to adjust effect intensity',
    summary:
      'Dial in subtle enhancement or full character transformation from 0% to 100%.',
    instructions:
      'Whenever an effect preset other than Normal is active, the Effect Intensity slider blends the dry voice signal with the preset’s equalization, modulation, echo, or distortion chain in 5% increments.',
    example:
      'Example: Lower Cave Echo or Demon intensity to 35%–50% for atmospheric dialogue that still remains clear and intelligible under background music.',
  },
  {
    number: '06',
    title: 'How to compare original and processed audio',
    summary:
      'Flip instantaneously between your dry recording and the transformed signal during playback.',
    instructions:
      'Press Play Preview and switch between A Original and B Processed—or tap the C key on your keyboard—to hear an immediate before/after comparison. VoxForging maps playback timing proportionally even if your speed setting changed the clip length, while the Frequency Spectrum analyzer graphs live energy across low, mid, and high bands.',
    example:
      'Example: Toggle between A and B mid-sentence to check whether a vocal preset clips sibilance or hides spoken clarity before exporting.',
  },
  {
    number: '07',
    title: 'How to export processed audio',
    summary:
      'Render offline inside your browser and save clean audio files or ZIP bundles to disk.',
    instructions:
      'Choose a target format directly next to the download button or open Export Options to select WAV (16-bit PCM, 24-bit PCM, 32-bit Float), MP3 (128, 192, or 320 kbps), FLAC (16-bit lossless), or AIFF (16-bit PCM). You can also pick sample rate (Source, 48 kHz, 44.1 kHz, 22.05 kHz, or 16 kHz), Stereo or Mono channels, -1 dBFS normalization, trimmed vs. full duration, or an A/B Comparison Pack (.zip).',
    example:
      'Example: Enable Peak Normalization (-1 dBFS) and export 48,000 Hz 24-bit WAV for video post-production, or pick MP3 192 kbps Mono for lightweight voice notes.',
  },
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs currentLabel="How It Works" onNavigate={onNavigate} />

      <header className="border-b border-slate-200 pb-8">
        <p className="text-sm font-semibold text-blue-700">
          Step-by-Step Studio Guide · Web Audio Architecture
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance]">
          How VoxForging transforms your voice locally
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
          Follow the seven studio steps below to record or import audio, layer
          any of 32 online audio effects, tune pitch and speed independently,
          compare results, and download finished files directly in your browser.
        </p>
      </header>

      {/* Practical 7-Step Walkthrough */}
      <section aria-labelledby="guide-steps-heading" className="mt-10">
        <h2
          id="guide-steps-heading"
          className="font-display text-2xl font-bold tracking-tight text-slate-950"
        >
          Step-by-step workflow
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Every stage executes locally using your browser&apos;s Web Audio API—no
          cloud queue or file upload is required.
        </p>

        <ol className="mt-8 space-y-6">
          {GUIDE_STEPS.map((step) => (
            <li
              key={step.number}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono-num text-xs font-semibold text-blue-700">
                  {step.number}
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                  {step.title}
                </h3>
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-700">
                {step.summary}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {step.instructions}
              </p>
              <p className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {step.example}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <AdSlotZone zoneId="how-it-works-mid" placement="editorial-divider" />

      {/* Technical Architecture */}
      <section
        aria-labelledby="dsp-engine-heading"
        className="mt-14 border-t border-slate-200 pt-10 space-y-8"
      >
        <div>
          <h2
            id="dsp-engine-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            Under the hood: digital signal processing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Changing playback speed naively alters vocal pitch at the same time.
            VoxForging separates pitch and tempo using Waveform Similarity
            Overlap-Add (WSOLA) time-stretching paired with linear resampling.
            That lets you drop voice pitch by 12 semitones without dragging
            tempo down, or accelerate speech to 2.00x without sounding high
            pitched.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">
              Deep Voice, Demon &amp; Chipmunk
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Combines semitone shifting with targeted low-shelf warmth, analog
              saturation curves, or upper-mid presence filters so character
              voices stay articulate.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">
              Robot, Cyberpunk &amp; Space Alien
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Uses ring-modulation oscillators, short comb-filter delays, and
              LFO formant sweeps to synthesize crisp metallic and sci-fi
              timbres.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">
              Cave Echo, Ghost &amp; Stadium
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Routes audio through damped stereo feedback delays alongside
              synthesized acoustic impulse responses via{' '}
              <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
                ConvolverNode
              </code>
              .
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">
              Walkie-Talkie, Telephone &amp; Vintage Radio
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Applies steep bandpass filtering, mid-band vocal peaking, and
              subtle waveshaper overdrive for authentic handheld transceiver and
              broadcast character.
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Offline multi-format browser rendering
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            When you export an audio file, VoxForging rebuilds the exact active
            filter graph inside an{' '}
            <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
              OfflineAudioContext
            </code>{' '}
            with a mastering safety limiter, applies optional mono downmixing,
            resampling, and -1 dBFS normalization, and encodes the resulting
            samples locally into WAV, MP3, FLAC, AIFF, or ZIP archives.
          </p>
        </div>
      </section>

      <AdSlotZone zoneId="how-it-works-footer" placement="article-footer" />

      <div className="mt-12 rounded-xl border border-slate-200 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Ready to test the audio workbench?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Launch the Voice Studio to test your microphone, import a file, or
            explore our{' '}
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
              className="font-semibold text-blue-700 hover:underline underline-offset-4"
            >
              About VoxForging
            </a>{' '}
            overview.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          Open Voice Studio
        </button>
      </div>
    </article>
  );
}
