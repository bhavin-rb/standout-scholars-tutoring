import { ArrowRight, MessageCircle } from 'lucide-react';

import { site, whatsappLink } from '../../data/site';
import { Container } from '../layout/Container';
import { AnchorButton, LinkButton } from '../ui/Button';

export function BookingCta() {
  return (
    <section className="bg-brand-deep relative overflow-hidden py-20 text-white sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(100% 100% at 50% 100%, #000 20%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(100% 100% at 50% 100%, #000 20%, transparent 75%)',
        }}
      />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <img
            src="/brand/crest-white.png"
            alt=""
            width={448}
            height={573}
            loading="lazy"
            decoding="async"
            className="mx-auto h-16 w-auto"
          />
          <h2 className="mt-7 text-3xl text-white sm:text-[2.75rem]">Ready to get unstuck?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            Book a free test class and find out what a focused hour makes possible. It takes under
            two minutes.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton to="/book" variant="teal" size="lg">
              Book a class
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
            <AnchorButton
              href={whatsappLink('Hi Bhavin, I would like to ask about a tutoring lesson.')}
              external
              variant="onDark"
              size="lg"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message on WhatsApp
            </AnchorButton>
          </div>
          <p className="mt-7 text-sm text-white/60">
            {site.whatsappDisplay} · {site.email} · {site.timezoneLabel}
          </p>
        </div>
      </Container>
    </section>
  );
}
