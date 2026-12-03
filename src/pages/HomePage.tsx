import { RoutePath } from '../seo/routes';
import { VoiceStudio } from '../components/VoiceStudio';

interface HomePageProps {
  studioRef: React.RefObject<HTMLElement | null>;
  demoTrigger: number;
  onNavigate: (path: RoutePath) => void;
}

export function HomePage({ studioRef, demoTrigger, onNavigate }: HomePageProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Focused Hero Header */}
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold text-blue-700">
          VoxForging · Online Voice Changer &amp; Audio Studio
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl [text-wrap:balance]">
          Forge Your Voice. Shape Your Sound.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
          Transform your voice with VoxForging, a powerful browser-based voice
          changer and audio studio. Explore creative voice effects, adjust pitch
          and playback speed, process audio and export your creations.
        </p>
        <p className="mt-3 text-xs font-medium text-slate-500 sm:text-sm">
          32 Voice Presets · Microphone Recording · MP3 &amp; WAV Import · Batch
          Processing · 100% Browser-Based
        </p>
      </div>

      {/* Interactive Voice Studio Workbench */}
      <VoiceStudio studioRef={studioRef} demoTrigger={demoTrigger} />

      {/* Workflow & Capabilities Overview Section */}
      <section aria-labelledby="workflow-heading" className="mt-16 border-t border-slate-200 pt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="workflow-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950"
            >
              Three steps from raw audio to studio export
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Every filter, delay line, and pitch-shift window executes locally inside your browser memory.
            </p>
          </div>
          <a
            href="/how-it-works"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/how-it-works');
            }}
            className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline underline-offset-4 whitespace-nowrap"
          >
            Read technical overview
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">01</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Capture, Import &amp; Batch Queue
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Record directly from your microphone with live metering, import
              existing MP3 or WAV files, trim clip boundaries, or queue multiple
              tracks for batch audio processing.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">02</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              32 Voice Presets &amp; Manual Controls
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Browse 32 categorized voice presets or fine-tune manual pitch
              shifting, independent playback speed, and effect intensity in real
              time.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="font-mono-num text-xs font-semibold text-blue-700">03</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
              Visualize, Compare &amp; Multi-Format Export
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Monitor output through the live frequency visualizer, switch A/B
              comparison between original and processed audio, and download
              WAV (16/24/32-bit), MP3, FLAC, AIFF, A/B packs, or batch ZIP archives.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
