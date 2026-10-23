import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';

import { site } from '../../data/site';
import { whatsappLink } from '../../data/site';
import { LinkButton } from '../ui/Button';

const links = [
  { label: 'Subjects', href: '/#subjects' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Schedule', href: '/#schedule' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-ink/10 bg-surface/90 backdrop-blur-md'
          : 'bg-surface/70 border-transparent backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5"
          aria-label="Standout Scholars home"
        >
          <img
            src="/brand/crest-teal.png"
            alt=""
            width={448}
            height={573}
            className="h-9 w-auto"
          />
          <span className="font-display text-ink text-[1.0625rem] font-semibold tracking-tight">
            Standout<span className="text-blue"> Scholars</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              className="text-ink-soft hover:text-blue inline-block py-1.5 text-[0.9375rem] font-medium transition-colors"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={whatsappLink('Hi Bhavin, I would like to ask about a tutoring lesson.')}
            target="_blank"
            rel="noopener noreferrer"
            className="border-ink/15 text-ink hover:border-blue hover:text-blue inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-[0.9375rem] font-semibold transition-colors"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {site.whatsappDisplay}
          </a>
          <LinkButton to="/book">Book a class</LinkButton>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="border-ink/15 text-ink inline-flex h-11 w-11 items-center justify-center rounded-full border-2 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-ink/10 bg-surface border-t lg:hidden">
          <nav
            className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-5 sm:px-8"
            aria-label="Mobile"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-display text-ink hover:bg-ink/5 rounded-xl px-3 py-3 text-lg font-medium transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="border-ink/10 mt-3 flex flex-col gap-3 border-t pt-5">
              <LinkButton to="/book" size="lg" onClick={() => setOpen(false)}>
                Book a class
              </LinkButton>
              <a
                href={whatsappLink('Hi Bhavin, I would like to ask about a tutoring lesson.')}
                target="_blank"
                rel="noopener noreferrer"
                className="border-ink/15 font-display text-ink inline-flex items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-base font-semibold"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {site.whatsappDisplay}
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
