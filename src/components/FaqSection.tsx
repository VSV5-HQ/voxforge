import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { VOXFORGING_FAQS } from '../seo/faqData';
import { RoutePath } from '../seo/routes';

interface FaqSectionProps {
  onNavigate: (path: RoutePath) => void;
}

export function FaqSection({ onNavigate }: FaqSectionProps) {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set([VOXFORGING_FAQS[0].id, VOXFORGING_FAQS[1].id])
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const allExpanded = openIds.size === VOXFORGING_FAQS.length;

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIds(new Set());
    } else {
      setOpenIds(new Set(VOXFORGING_FAQS.map((item) => item.id)));
    }
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mt-16 border-t border-slate-200 pt-12"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2
            id="faq-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl [text-wrap:balance]"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Clear answers on pricing, browser-only privacy, supported formats,
            pitch and speed tools, and local audio downloads.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="self-start sm:self-auto text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer py-1"
        >
          {allExpanded ? 'Collapse all answers' : 'Expand all answers'}
        </button>
      </div>

      <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {VOXFORGING_FAQS.map((item) => {
          const isOpen = openIds.has(item.id);
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-btn-${item.id}`;

          return (
            <div key={item.id} className="px-5 sm:px-6">
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 py-4 sm:py-5 text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-blue-700 transition-colors min-h-[48px] cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-700' : ''
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-5 pr-8 text-sm leading-relaxed text-slate-600"
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-sm text-slate-600">
        Need detailed step-by-step instructions or troubleshooting help? Read the{' '}
        <a
          href="/how-it-works"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/how-it-works');
          }}
          className="font-semibold text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
        >
          How It Works guide
        </a>{' '}
        or reach out on our{' '}
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="font-semibold text-blue-700 hover:text-blue-900 hover:underline underline-offset-4"
        >
          Contact Us page
        </a>
        .
      </p>
    </section>
  );
}
