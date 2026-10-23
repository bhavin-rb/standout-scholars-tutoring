import { site } from './site';

export type Subject = (typeof site.subjects)[number];

export type SubjectDetail = {
  name: Subject;
  blurb: string;
  topics: readonly string[];
  icon: 'sigma' | 'atom';
};

export const subjectDetails: readonly SubjectDetail[] = [
  {
    name: 'Mathematics',
    blurb: 'From the number line to the derivative — built around the questions you actually have.',
    topics: [
      'Algebra',
      'Indices',
      'Functions',
      'Equations',
      'Trigonometry',
      'Calculus',
      'Statistics',
    ],
    icon: 'sigma',
  },
  {
    name: 'Physics',
    blurb: 'Diagrams first, formulas second — so the formula always makes sense when you meet it.',
    topics: [
      'Kinematics',
      'Dynamics',
      'Forces',
      'Energy',
      'Electricity',
      'Waves',
      'Modern Physics',
    ],
    icon: 'atom',
  },
] as const;
