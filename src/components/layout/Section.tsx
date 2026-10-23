import type { ReactNode } from 'react';

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Removes the default vertical rhythm (used by the hero). */
  bare?: boolean;
  /** Renders the section on the muted sage surface. */
  muted?: boolean;
};

export function Section({ id, children, className = '', bare, muted }: SectionProps) {
  return (
    <section
      id={id}
      className={[bare ? '' : 'py-20 sm:py-24', muted ? 'bg-surface-muted/25' : '', className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'center',
  onDark = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: 'center' | 'left';
  onDark?: boolean;
}) {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  return (
    <div className={`flex flex-col ${alignment} gap-4`}>
      {eyebrow ? (
        <p className={`eyebrow ${onDark ? 'text-teal' : 'text-blue'}`}>{eyebrow}</p>
      ) : null}
      <h2
        className={`text-3xl sm:text-4xl lg:text-[2.75rem] ${onDark ? 'text-white' : 'text-ink'}`}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={`max-w-2xl text-base sm:text-lg ${onDark ? 'text-white/80' : 'text-ink-soft'}`}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
