import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdSlotZone } from '../components/AdSlotZone';
import { RoutePath } from '../seo/routes';

interface AboutPageProps {
  onNavigate: (path: RoutePath) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs currentLabel="About" onNavigate={onNavigate} />

      <header className="border-b border-slate-200 pb-8">
        <p className="text-sm font-semibold text-blue-700">
          About VoxForging · Browser-Based Audio Studio
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl [text-wrap:balance]">
          A local-first online voice changer and audio workbench
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
          VoxForging is a browser-based audio editor and voice changer built to
          give creators, editors, and everyday speakers immediate access to
          creative voice effects, independent pitch and speed adjustments, and
          clean local exports without installing desktop software or uploading
          recordings to remote servers.
        </p>
      </header>

      <div className="mt-10 space-y-10 text-sm leading-relaxed text-slate-700 sm:text-base">
        <section aria-labelledby="about-mission-heading">
          <h2
            id="about-mission-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Purpose and mission
          </h2>
          <p className="mt-3">
            Many web-based audio tools either upload user recordings to external
            servers, lock basic export formats behind paywalls, or bundle heavy
            installers just to adjust pitch or apply a clean radio filter.
            VoxForging was designed around a simpler idea: modern browsers
            already include capable digital signal processing primitives through
            the Web Audio API, so voice editing should happen directly on your
            own device.
          </p>
          <p className="mt-3">
            Our focus is practical clarity—giving you a single workspace where
            you can record a voice note or import an existing clip, test effects
            in real time, compare before and after with A/B playback, and save a
            finished audio file to disk in seconds.
          </p>
        </section>

        <section
          aria-labelledby="about-audience-heading"
          className="border-t border-slate-200 pt-8"
        >
          <h2
            id="about-audience-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Who VoxForging is built for
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Podcasters &amp; Narrators
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Shape vocal warmth with Studio Vocal or Deep Voice presets, trim
                leading silence, adjust pacing without altering pitch, and
                normalize peaks cleanly before publishing.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Video &amp; Short-Form Creators
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Create character dialogue, comedic skits, walkie-talkie
                callouts, or dramatic narration clips in WAV or MP3 ready to
                drop straight into a video timeline.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Gamers &amp; Indie Sound Designers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Prototype sci-fi radio transmissions, robot commlinks, demon or
                ghost lines, and multi-file character callout packs using the
                Batch Queue and ZIP export.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Educators, Musicians &amp; Everyday Users
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Slow down spoken recordings to 0.50x for transcription or
                language practice, transpose practice clips by semitones, or
                experiment with acoustic room and echo textures.
              </p>
            </div>
          </div>
        </section>

        <AdSlotZone zoneId="about-mid-editorial" placement="editorial-divider" />

        <section
          aria-labelledby="about-architecture-heading"
          className="border-t border-slate-200 pt-8"
        >
          <h2
            id="about-architecture-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl"
          >
            What makes browser-based audio processing different
          </h2>
          <p className="mt-3">
            When you load an MP3, WAV, OGG, or M4A recording or capture audio
            from your microphone, decoding and signal routing stay completely
            inside your browser tab:
          </p>
          <ul className="mt-4 space-y-2.5 text-slate-700 list-disc pl-5">
            <li>
              <strong>Zero server uploads:</strong> Your raw audio buffers and
              finished exports never leave your device memory.
            </li>
            <li>
              <strong>Immediate A/B feedback:</strong> Pitch shifting (-12 to
              +12 semitones), playback speed (0.50x to 2.00x), and effect
              intensity update locally so you can flip between Original and
              Processed sound instantaneously.
            </li>
            <li>
              <strong>Flexible local downloads:</strong> Export uncompressed
              WAV (16-bit PCM, 24-bit PCM, or 32-bit Float), MP3, FLAC, AIFF,
              or bundled batch ZIP archives directly from offline browser
              rendering.
            </li>
            <li>
              <strong>No account barrier:</strong> Every studio tool works right
              away without signing in. Optional accounts exist solely if you
              choose to maintain a basic profile dashboard.
            </li>
          </ul>
        </section>

        <section
          aria-labelledby="about-transparency-heading"
          className="border-t border-slate-200 pt-8"
        >
          <h2
            id="about-transparency-heading"
            className="font-display text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Transparency &amp; helpful links
          </h2>
          <p className="mt-3">
            VoxForging focuses strictly on client-side DSP voice shaping and
            editing—it does not perform AI voice cloning or synthetic
            text-to-speech generation. To explore the exact controls, review our
            documentation and policies:
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <a
              href="/how-it-works"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/how-it-works');
              }}
              className="text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
            >
              Read the How It Works guide
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
            >
              Review our Privacy Policy
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
            >
              Contact VoxForging
            </a>
          </div>
        </section>
      </div>

      <AdSlotZone zoneId="about-footer-editorial" placement="article-footer" />

      <div className="mt-12 rounded-xl border border-slate-200 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Start shaping your sound
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Open the Audio Workbench to record your microphone, upload an audio
            file, or test the built-in demo clip.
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
