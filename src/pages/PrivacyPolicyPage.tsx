import { Breadcrumbs } from '../components/Breadcrumbs';
import { RoutePath } from '../seo/routes';

interface PrivacyPolicyPageProps {
  onNavigate: (path: RoutePath) => void;
}

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs currentLabel="Privacy Policy" onNavigate={onNavigate} />

      <header className="border-b border-slate-200 pb-8">
        <p className="text-sm font-medium text-blue-700">
          Effective Date: December 2026
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          VoxForging is engineered around local-first audio processing. Your
          voice recordings and uploaded audio files stay inside your browser and
          are never transmitted to remote audio servers.
        </p>
      </header>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-slate-700 sm:text-base">
        <section>
          <h2 className="font-display text-xl font-bold text-slate-900">
            1. Zero Audio Uploads or Server Media Storage
          </h2>
          <p className="mt-2">
            All audio decoding, WSOLA pitch shifting, speed scaling, preset
            effect filtering, and WAV/MP3/FLAC/AIFF file encoding run entirely
            inside your browser using the Web Audio API and local device memory.
            VoxForging does not upload microphone recordings or imported audio
            files (MP3, WAV, OGG, M4A) to any server.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <h2 className="font-display text-xl font-bold text-slate-900">
            2. Microphone Permission Usage
          </h2>
          <p className="mt-2">
            Microphone access is requested only when you click{' '}
            <strong>Record Voice</strong>. Your browser displays a native
            permission prompt, and audio capture stops immediately when you
            click <strong>Stop Recording</strong> or close the browser tab.
            In-memory audio buffers are cleared when you clear the clip, refresh,
            or leave the site.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <h2 className="font-display text-xl font-bold text-slate-900">
            3. Contact Form Inquiries
          </h2>
          <p className="mt-2">
            If you choose to submit a note on the{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="font-semibold text-blue-700 hover:underline underline-offset-4"
            >
              Contact Us
            </a>{' '}
            page or send an email to our support address, your name, email
            address, and message are used solely to review and reply to your
            inquiry. We do not sell or rent contact details to third parties.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <h2 className="font-display text-xl font-bold text-slate-900">
            4. Local Preferences, Cookies &amp; Google AdSense
          </h2>
          <p className="mt-2">
            VoxForging stores only lightweight UI preferences in browser{' '}
            <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
              localStorage
            </code>{' '}
            (specifically your starred favorite presets and recently used voice
            effects) so your studio picks remain convenient on repeat visits.
          </p>
          <p className="mt-3">
            Public pages may load Google AdSense scripts (client ID{' '}
            <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">
              ca-pub-1621341797565931
            </code>
            ). When advertising is enabled, Google and its partners may use
            cookies or device identifiers to deliver and measure ads in
            accordance with Google&apos;s Privacy &amp; Terms. You can review or
            manage ad personalization controls in your Google Ad Settings at
            any time. Advertising scripts never inspect or access your local
            microphone streams or audio files.
          </p>
        </section>

        <section className="border-t border-slate-200 pt-7">
          <h2 className="font-display text-xl font-bold text-slate-900">
            5. Optional Account Profiles
          </h2>
          <p className="mt-2">
            Using the Voice Studio does not require an account. If you choose to
            create a VoxForging account, authentication is handled by Firebase
            Authentication and only your user ID, full name, email address, and
            account creation timestamp are stored in your private Firestore
            profile. Passwords are never stored in Firestore, and audio files
            are still never uploaded.
          </p>
        </section>
      </div>
    </article>
  );
}
