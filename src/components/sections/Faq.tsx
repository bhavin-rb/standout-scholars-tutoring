import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { faqs } from '../../data/faq';
import { Container } from '../layout/Container';
import { Section, SectionHeading } from '../layout/Section';

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section id="faq">
      <Container>
        <SectionHeading
          eyebrow="Questions"
          title={
            <>
              Everything you might <span className="text-blue">be wondering</span>
            </>
          }
        />

        <div className="divide-ink/10 rounded-card border-ink/10 shadow-soft mx-auto mt-12 max-w-3xl divide-y overflow-hidden border bg-white">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="hover:bg-surface/70 flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors sm:px-8"
                  >
                    <span className="font-display text-ink text-[1.0625rem] font-semibold">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`text-ink-muted h-5 w-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  hidden={!isOpen}
                  className="px-6 pb-6 sm:px-8"
                >
                  <p className="text-ink-soft text-[0.9375rem] leading-relaxed">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
