import { BookingCta } from '../components/sections/BookingCta';
import { Faq } from '../components/sections/Faq';
import { Hero } from '../components/sections/Hero';
import { HowItWorks } from '../components/sections/HowItWorks';
import { Pricing } from '../components/sections/Pricing';
import { ScheduleSection } from '../components/sections/ScheduleSection';
import { Subjects } from '../components/sections/Subjects';
import { TrustBar } from '../components/sections/TrustBar';
import { Tutor } from '../components/sections/Tutor';

export function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <Subjects />
      <HowItWorks />
      <ScheduleSection />
      <Tutor />
      <Pricing />
      <Faq />
      <BookingCta />
    </>
  );
}
