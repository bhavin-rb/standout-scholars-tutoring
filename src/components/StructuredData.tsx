/**
 * JSON-LD structured data + the canonical link.
 *
 * The site is a static SPA, so the markup is rendered at runtime from the
 * same `site` / `tutor` constants the page uses â€” the two can never drift.
 * `__SITE_URL__` is injected by `vite.config.ts` from Vercel's build
 * environment; when it is empty the origin the page was served from is used.
 */

import { useEffect } from 'react';

import { site, tutor } from '../data/site';
import { absoluteUrl, canonicalUrl } from '../lib/seo';

function buildGraph() {
  const origin = canonicalUrl();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${origin}/#bhavin`,
        name: tutor.name,
        jobTitle: tutor.role,
        worksFor: { '@id': `${origin}/#organisation` },
        knowsAbout: ['Mathematics', 'Physics'],
        knowsLanguage: ['en', 'sw'],
        description: tutor.bio[0],
      },
      {
        '@type': 'TutoringService',
        '@id': `${origin}/#organisation`,
        name: site.brand,
        alternateName: 'Standout Scholars tutoring',
        description: site.description,
        url: origin,
        logo: absoluteUrl('/brand/crest-teal.png'),
        image: absoluteUrl('/brand/og-image.jpg'),
        email: site.email,
        telephone: site.whatsappE164,
        priceRange: `${site.priceLabel} per hour`,
        currenciesAccepted: 'TZS',
        founder: { '@id': `${origin}/#bhavin` },
        areaServed: 'Worldwide',
        availableLanguage: ['en', 'sw'],
        serviceType: ['Mathematics tutoring', 'Physics tutoring'],
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'TZ',
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '19:00',
            closes: '23:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: 'Saturday',
            opens: '14:00',
            closes: '23:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: 'Sunday',
            opens: '10:00',
            closes: '23:00',
          },
        ],
        makesOffer: [
          {
            '@type': 'Offer',
            name: 'Regular Lesson',
            price: site.priceTsh,
            priceCurrency: 'TZS',
            description: `One-to-one 60-minute online ${site.subjects.join(' and ')} lesson on Google Meet with an interactive whiteboard.`,
          },
          {
            '@type': 'Offer',
            name: site.lessonTypeFree,
            price: 0,
            priceCurrency: 'TZS',
            description:
              'A free one-hour trial lesson â€” experience the whiteboard and the teaching style before you commit.',
          },
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Lessons',
          itemListElement: [
            {
              '@type': 'Course',
              name: 'Mathematics',
              description:
                'One-to-one Mathematics lessons online â€” algebra, indices, functions, trigonometry, calculus and statistics.',
              provider: { '@id': `${origin}/#organisation` },
              hasCourseInstance: {
                '@type': 'CourseInstance',
                courseMode: 'online',
                courseWorkload: `PT${site.sessionMinutes}M`,
              },
            },
            {
              '@type': 'Course',
              name: 'Physics',
              description:
                'One-to-one Physics lessons online â€” kinematics, dynamics, forces, energy, electricity, waves and modern physics.',
              provider: { '@id': `${origin}/#organisation` },
              hasCourseInstance: {
                '@type': 'CourseInstance',
                courseMode: 'online',
                courseWorkload: `PT${site.sessionMinutes}M`,
              },
            },
          ],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: origin,
        name: site.brand,
        description: site.description,
        inLanguage: 'en',
        publisher: { '@id': `${origin}/#organisation` },
      },
    ],
  };
}

export function StructuredData() {
  useEffect(() => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = canonicalUrl();
    document.head.appendChild(canonical);
    return () => {
      canonical.remove();
    };
  }, []);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildGraph()) }}
    />
  );
}
