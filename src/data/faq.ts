export type FaqItem = {
  question: string;
  answer: string;
};

export const faqs: readonly FaqItem[] = [
  {
    question: 'What subjects and levels do you teach?',
    answer:
      'Mathematics and Physics only, from primary school through to university. That focus means I know exactly which syllabus, which exam board and which question style you are working with — and I can explain it the way it is taught in your classroom.',
  },
  {
    question: 'How does the online lesson work? Do I need to install anything?',
    answer:
      'You join a Google Meet link with your camera and microphone. We share an Excalidraw whiteboard, so you watch every step being written out, draw your own diagrams, and annotate the work in real time. You need a laptop, tablet or phone and a stable connection — that is it. No software to install.',
  },
  {
    question: 'What happens in a free test class?',
    answer:
      'A free test class is a full one-hour session, exactly the same format as a paid lesson. You tell me what you are struggling with, we work through it on the whiteboard, and you get a written summary of your weak points afterwards. No charge, no card, no obligation — you decide afterwards whether to continue.',
  },
  {
    question: 'How much does a lesson cost, and how do I pay?',
    answer:
      'TSh 25,000 per hour for a one-to-one 60-minute online session. Payment is arranged directly with me — there is no online payment on this site, so nothing is charged until you have decided to go ahead.',
  },
  {
    question: 'What if I need to reschedule or cancel?',
    answer:
      'Message me on WhatsApp. As long as I am not teaching at that time I will happily move your session to another slot in the schedule. Please give me at least 24 hours notice where you can, so I can offer the slot to another student.',
  },
  {
    question: 'Will my lesson be recorded?',
    answer:
      'No. Lessons are never recorded. Every session ends with a written recap of the topic we covered and what to practise next, which you keep — that is yours to refer back to whenever you need it.',
  },
] as const;
