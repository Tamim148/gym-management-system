import { ChevronDown } from 'lucide-react';
import { FAQS } from './content';

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-black py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <h2 data-reveal className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
          Questions
        </h2>
        <div data-reveal className="mt-10 divide-y divide-steel border-y border-steel">
          {FAQS.map((item, i) => (
            <details key={item.q} className="va-faq group py-5" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-chalk [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-chrome transition-transform duration-200 group-open:rotate-180 group-open:text-crimson"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 max-w-[65ch] leading-relaxed text-silver">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
