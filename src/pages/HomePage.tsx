import { AdSlotZone } from '../components/AdSlotZone';
import { FaqSection } from '../components/FaqSection';
import { VoiceStudio } from '../components/VoiceStudio';
import { RoutePath } from '../seo/routes';

interface HomePageProps {
  studioRef: React.RefObject<HTMLElement | null>;
  demoTrigger: number;
  onNavigate: (path: RoutePath) => void;
}

const USE_CASES = [
  {
    title: 'Podcasts & Spoken Narration',
    body: 'Polish recorded commentary with Studio Vocal, add gentle baritone weight with Deep Voice, trim awkward pauses on the waveform, and export broadcast-ready 48 kHz WAV tracks.',
  },
  {
    title: 'Gaming & Character Roleplay',
    body: 'Switch into Robot, Cyborg, Walkie-Talkie, or Monster profiles to record character dialogue lines, squad callouts, and custom sound packs.',
  },
  {
    title: 'Short Videos & Social Reels',
    body: 'Transform voiceovers in seconds with Funny presets like Helium or Chipmunk, adjust pacing cleanly from 0.50x to 2.00x, and save compact MP3 downloads for mobile editors.',
  },
  {
    title: 'Sound Design & Audio Prototyping',
    body: 'Test Reverse Echo, Underwater, Ghost, and Vintage Radio textures across multiple recordings at once in Batch Queue mode, then inspect energy balance on the frequency analyzer.',
  },
];

const SUPPORTED_FORMATS_ROWS = [
  {
    stage: 'Audio Import',
    formats: 'MP3, WAV, OGG, M4A (up to 100 MB per file)',
    notes: 'Decoded locally via your browser’s Web Audio decoder; drag single or multiple files.',
  },
  {
    stage: 'Live Capture',
    formats: 'Browser Microphone (WebM/Opus or MP4)',
    notes: 'Recorded locally with live frequency level bars and one-click stop decoding.',
  },
  {
    stage: 'Lossless Export',
    formats: 'WAV (16-bit, 24-bit, 32-bit Float), FLAC (16-bit), AIFF (16-bit)',
    notes: 'Rendered offline via OfflineAudioContext at Source, 48 kHz, 44.1 kHz, 22.05 kHz, or 16 kHz.',
  },
  {
    stage: 'Compressed & Packs',
    formats: 'MP3 (128 / 192 / 320 kbps) · A/B & Batch ZIP Archives',
    notes: 'Includes Stereo or Mono channel output, optional -1 dBFS normalization, and full or trimmed range.',
  },
];

export function HomePage({ studioRef, demoTrigger, onNavigate }: HomePageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Focused Hero Header */}
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold text-blue-700">
          VoxForging · Free Online Voice Changer &amp; Browser-Based Audio Editor
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl [text-wrap:balance]">
          Forge Your Voice. Shape Your Sound.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
          Transform spoken recordings directly inside your web browser with
          VoxForging. Record from your microphone or import MP3, WAV, OGG, and
          M4A files, explore 32 voice effects, adjust pitch and speed
          independently, compare A/B results, and export clean audio locally.
        </p>
        <p className="mt-3 text-xs font-medium text-slate-500 sm:text-sm">
          32 Voice Effects · Pitch (-12 to +12 st) · Speed (0.50x to 2.00x) ·
          A/B Compare · Batch Processing · 100% Client-Side
        </p>
      </div>

      {/* Interactive Voice Studio Workbench (Zero ads inside/over workbench) */}
      <VoiceStudio studioRef={studioRef} demoTrigger={demoTrigger} />

      {/* 1. How the Online Voice Changer Works */}
      <section
        aria-labelledby="how-studio-works-heading"
        className="mt-16 border-t border-slate-200 pt-12"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="how-studio-works-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]"
            >
              How the online voice changer works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every filter, WSOLA pitch window, and export encoder executes
              inside your browser memory—nothing is uploaded to external media
              servers.
            </p>
          </div>
          <a
            href="/how-it-works"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/how-it-works');
            }}
            className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Read full 7-step guide
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">
              01
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Record or Import Audio
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Capture live microphone takes with real-time level bars, load the
              demo clip, or import MP3, WAV, OGG, and M4A tracks up to 100 MB.
              Trim start and end markers or drop multiple files into Batch
              Queue.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">
              02
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Shape Effects, Pitch &amp; Speed
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Browse 32 voice effects across Funny, Robot &amp; Sci-Fi,
              Cinematic, Music &amp; Studio, and Special Effects. Fine-tune
              pitch (-12 to +12 semitones), speed (0.50x to 2.00x), and effect
              intensity (0%–100%).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">
              03
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Compare A/B &amp; Export Locally
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Watch live FFT energy on the frequency analyzer, toggle A Original
              versus B Processed instantly, and export WAV, MP3, FLAC, AIFF, or
              bundled ZIP archives directly to disk.
            </p>
          </div>
        </div>
      </section>

      {/* Non-intrusive prepared informational divider container */}
      <AdSlotZone zoneId="home-editorial-divider" placement="editorial-divider" />

      {/* 2. Main Features & Browser-Based Audio Benefits */}
      <section
        aria-labelledby="features-benefits-heading"
        className="mt-16 border-t border-slate-200 pt-12"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2
              id="features-benefits-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]"
            >
              Built as a complete browser-based audio editor
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Rather than forcing you through one-button gimmicks, VoxForging
              pairs creative voice effects online with transparent studio
              controls so you can hear and shape every detail before saving.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <dt className="font-display text-base font-semibold text-slate-900">
                  Independent Audio Pitch Changer
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  WSOLA time-stretching alters vocal pitch between -12 and +12
                  semitones without squeezing or stretching your timing.
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <dt className="font-display text-base font-semibold text-slate-900">
                  Precision Playback Speed &amp; Trim
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Scale tempo cleanly from 0.50x to 2.00x and set exact start
                  and end points on the interactive waveform player.
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <dt className="font-display text-base font-semibold text-slate-900">
                  Live Frequency Analyzer &amp; A/B Toggle
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Inspect low, mid, and high frequency balance during playback
                  and press C to flip between dry and processed audio.
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <dt className="font-display text-base font-semibold text-slate-900">
                  Batch Queue &amp; Flexible Exports
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Apply one effect profile across multiple files, normalize
                  peaks to -1 dBFS, and export individual files or ZIP archives.
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Why client-side audio matters
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-slate-950">
                Private by architecture, instant in practice
              </h3>
              <ul className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600">
                <li>
                  <strong className="text-slate-900">
                    Your voice stays on your device:
                  </strong>{' '}
                  No microphone takes or uploaded recordings are sent to external
                  servers for processing.
                </li>
                <li>
                  <strong className="text-slate-900">
                    No downloads or plugins needed:
                  </strong>{' '}
                  Open the page on desktop, tablet, or mobile and start editing
                  immediately with zero sign-up barriers.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Zero queue delays:
                  </strong>{' '}
                  Because DSP runs locally, testing presets, tweaking sliders,
                  and rendering offline exports happen without waiting on remote
                  worker queues.
                </li>
                <li>
                  <strong className="text-slate-900">
                    Consistent full ownership:
                  </strong>{' '}
                  You keep complete ownership of every source clip and exported
                  audio file you create.
                </li>
              </ul>
            </div>

            <div className="mt-7 border-t border-slate-100 pt-5 flex flex-wrap gap-4 text-sm font-semibold">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about');
                }}
                className="text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
              >
                About VoxForging
              </a>
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/privacy-policy');
                }}
                className="text-slate-700 hover:text-slate-950 hover:underline underline-offset-4"
              >
                Privacy details
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Practical Use Cases */}
      <section
        aria-labelledby="use-cases-heading"
        className="mt-16 border-t border-slate-200 pt-12"
      >
        <div className="max-w-2xl">
          <h2
            id="use-cases-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]"
          >
            Practical ways creators use VoxForging
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            From quick dialogue adjustments to multi-clip batch rendering, the
            workbench supports real everyday audio tasks.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {USE_CASES.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h3 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Supported Audio Formats Table */}
      <section
        aria-labelledby="formats-heading"
        className="mt-16 border-t border-slate-200 pt-12"
      >
        <div className="max-w-2xl">
          <h2
            id="formats-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]"
          >
            Supported input and export formats
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Import common spoken-audio formats and render studio-ready exports
            at the bit depth, bitrate, and sample rate your project needs.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-700">
                <th scope="col" className="px-5 py-3.5">
                  Stage
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Supported Formats
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SUPPORTED_FORMATS_ROWS.map((row) => (
                <tr key={row.stage}>
                  <td className="px-5 py-4 font-semibold text-slate-900 whitespace-nowrap">
                    {row.stage}
                  </td>
                  <td className="px-5 py-4 font-mono-num text-xs sm:text-sm font-medium text-blue-800">
                    {row.formats}
                  </td>
                  <td className="px-5 py-4 text-slate-600 leading-relaxed">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <FaqSection onNavigate={onNavigate} />
    </div>
  );
}
