import { Archive, Download, FileAudio, SlidersHorizontal } from 'lucide-react';
import {
  describeExportSummary,
  EXPORT_FORMATS,
  ExportChannelOption,
  ExportFormatId,
  ExportOptions,
  ExportSampleRateOption,
  ExportSelectionOption,
  getExportFormatMeta,
} from '../audio/exportFormats';
import { formatTimecode } from '../audio/waveform';

interface ExportOptionsPanelProps {
  options: ExportOptions;
  sourceSampleRate: number;
  trimmedDuration: number;
  fullDuration: number;
  isTrimActive: boolean;
  hasAudio: boolean;
  isBusy: boolean;
  activePresetName: string;
  onChange: (next: ExportOptions) => void;
  onDownloadProcessed: () => void;
  onDownloadOriginal: () => void;
  onDownloadABZip: () => void;
}

const SAMPLE_RATE_OPTIONS: Array<{
  value: ExportSampleRateOption;
  label: string;
}> = [
  { value: 'source', label: 'Source Rate (Auto)' },
  { value: 48000, label: '48,000 Hz (Video / Studio)' },
  { value: 44100, label: '44,100 Hz (CD / Music)' },
  { value: 22050, label: '22,050 Hz (Compact Voice)' },
  { value: 16000, label: '16,000 Hz (Lightweight Speech)' },
];

export function ExportOptionsPanel({
  options,
  sourceSampleRate,
  trimmedDuration,
  fullDuration,
  isTrimActive,
  hasAudio,
  isBusy,
  activePresetName,
  onChange,
  onDownloadProcessed,
  onDownloadOriginal,
  onDownloadABZip,
}: ExportOptionsPanelProps) {
  const formatMeta = getExportFormatMeta(options.formatId);
  const extUpper = formatMeta.extension.toUpperCase();
  const effectiveDuration =
    options.selection === 'full' || !isTrimActive
      ? fullDuration
      : trimmedDuration;
  const specSummary = describeExportSummary(
    sourceSampleRate,
    effectiveDuration,
    options
  );

  return (
    <div
      id="export-options-panel"
      aria-label="Audio export options"
      className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
    >
      <div className="flex flex-col gap-1.5 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-blue-700"
            aria-hidden="true"
          />
          <h3 className="font-display text-sm font-bold text-slate-900">
            Export Format &amp; Download Options
          </h3>
        </div>
        <p
          data-testid="export-spec-summary"
          className="font-mono-num text-xs font-medium text-slate-600"
        >
          {hasAudio ? specSummary : `${formatMeta.label} · Ready`}
        </p>
      </div>

      {/* Controls Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="export-format-detail"
            className="block text-xs font-semibold text-slate-700"
          >
            Audio Format &amp; Quality
          </label>
          <select
            id="export-format-detail"
            value={options.formatId}
            onChange={(e) =>
              onChange({
                ...options,
                formatId: e.target.value as ExportFormatId,
              })
            }
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-700/20 min-h-[40px]"
          >
            {EXPORT_FORMATS.map((fmt) => (
              <option key={fmt.id} value={fmt.id}>
                {fmt.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            {formatMeta.description}
          </p>
        </div>

        <div>
          <label
            htmlFor="export-sample-rate"
            className="block text-xs font-semibold text-slate-700"
          >
            Sample Rate
          </label>
          <select
            id="export-sample-rate"
            value={String(options.sampleRate)}
            onChange={(e) => {
              const raw = e.target.value;
              onChange({
                ...options,
                sampleRate:
                  raw === 'source'
                    ? 'source'
                    : (Number(raw) as ExportSampleRateOption),
              });
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-700 focus:outline-2 focus:outline-blue-700/20 min-h-[40px]"
          >
            {SAMPLE_RATE_OPTIONS.map((sr) => (
              <option key={String(sr.value)} value={String(sr.value)}>
                {sr.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700">
            Channels
          </span>
          <div
            role="group"
            aria-label="Export audio channels"
            className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 min-h-[40px]"
          >
            {(['stereo', 'mono'] as ExportChannelOption[]).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => onChange({ ...options, channels: ch })}
                aria-pressed={options.channels === ch}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  options.channels === ch
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2.5">
          {isTrimActive ? (
            <div>
              <span className="block text-xs font-semibold text-slate-700">
                Export Range
              </span>
              <div
                role="group"
                aria-label="Export trim range"
                className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 min-h-[40px]"
              >
                {(
                  [
                    {
                      id: 'trimmed',
                      label: `Trim (${formatTimecode(trimmedDuration)})`,
                    },
                    {
                      id: 'full',
                      label: `Full (${formatTimecode(fullDuration)})`,
                    },
                  ] as Array<{ id: ExportSelectionOption; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChange({ ...options, selection: item.id })
                    }
                    aria-pressed={options.selection === item.id}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                      options.selection === item.id
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 pt-1">
              <span className="block font-semibold text-slate-700">
                Loudness Mastering
              </span>
              <span className="text-[11px]">
                Optional -1.0 dBFS peak limiter normalization
              </span>
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              id="export-normalize-toggle"
              type="checkbox"
              checked={options.normalize}
              onChange={(e) =>
                onChange({ ...options, normalize: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Normalize Peak (-1.0 dBFS)</span>
          </label>
        </div>
      </div>

      {/* Multi-Target Download Actions */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-200 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          All encoding runs locally in your browser via Web Audio &amp; native encoders.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="download-original-btn"
            onClick={onDownloadOriginal}
            disabled={!hasAudio || isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <FileAudio className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            Original ({extUpper})
          </button>

          <button
            type="button"
            data-testid="download-ab-zip-btn"
            onClick={onDownloadABZip}
            disabled={!hasAudio || isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Archive className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            A/B Comparison Pack (.ZIP)
          </button>

          <button
            type="button"
            data-testid="download-processed-options-btn"
            onClick={onDownloadProcessed}
            disabled={!hasAudio || isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download {activePresetName} ({extUpper})
          </button>
        </div>
      </div>
    </div>
  );
}
