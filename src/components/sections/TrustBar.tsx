import { Container } from '../layout/Container';

const items = [
  { value: '2', label: 'Subjects only — Mathematics & Physics' },
  { value: '60', label: 'Minutes per lesson, one-to-one' },
  { value: '0', label: 'Fee for your first test class' },
  { value: `${new Date().getFullYear()}`, label: 'Sessions taught online, worldwide' },
];

export function TrustBar() {
  return (
    <div className="border-ink/10 border-b bg-white">
      <Container>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="text-center lg:text-left">
              <dt className="font-display text-ink text-3xl font-semibold sm:text-4xl">
                {item.value}
              </dt>
              <dd className="text-ink-soft mt-1.5 text-sm leading-snug">{item.label}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  );
}
