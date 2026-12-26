import type { Job } from '../jobs/job.schema.js';
import type { Application } from '../applications/application.schema.js';
import type { Candidate } from '../candidates/candidate.schema.js';

type SeedData<T> = Omit<T, 'createdAt' | 'updatedAt'>;

export const candidates: SeedData<Candidate>[] = [
  {
    firstName: 'Ana',
    lastName: 'Torres Quispe',
    email: 'ana.torres@example.com',
    phone: '+51 900 000 001',
    cvUrl: 'https://example.com/cv/ana-torres.pdf',
    skills: ['React', 'TypeScript', 'CSS'],
  },
  {
    firstName: 'Luis',
    lastName: 'Ramírez Soto',
    email: 'luis.ramirez@example.com',
    phone: '+51 900 000 002',
    skills: ['Node.js', 'NestJS', 'MongoDB'],
  },
  {
    firstName: 'Carla',
    lastName: 'Mendoza Ríos',
    email: 'carla.mendoza@example.com',
    skills: ['Figma', 'User research'],
  },
  {
    firstName: 'Diego',
    lastName: 'Flores Huamán',
    email: 'diego.flores@example.com',
    phone: '+51 900 000 004',
    skills: ['AWS', 'Terraform', 'Docker'],
  },
];

// Jobs have no natural key: a fixed _id avoids duplicates when seeding again.
export const jobs: (SeedData<Job> & { _id: string })[] = [
  {
    _id: '65a000000000000000000001',
    title: 'React Frontend Developer',
    description: 'Building interfaces with React and Next.js.',
    company: 'Demo Company',
    location: 'Lima, Peru',
    workMode: 'hybrid',
    salary: 5500,
    currency: 'PEN',
    requirements: ['2 years with React', 'TypeScript'],
    status: 'published',
    publishedAt: new Date('2026-12-01T14:00:00Z'),
  },
  {
    _id: '65a000000000000000000002',
    title: 'NestJS Backend Developer',
    description: 'Designing and building APIs with NestJS and MongoDB.',
    company: 'Demo Company',
    location: 'Remote',
    workMode: 'remote',
    salary: 2000,
    currency: 'USD',
    requirements: ['3 years with Node.js', 'MongoDB'],
    status: 'published',
    publishedAt: new Date('2026-12-05T14:00:00Z'),
  },
  {
    _id: '65a000000000000000000003',
    title: 'UX/UI Designer',
    description: 'Research, prototyping and product design.',
    company: 'Example Studio',
    location: 'Arequipa, Peru',
    workMode: 'onsite',
    currency: 'PEN',
    requirements: ['Portfolio', 'Figma'],
    status: 'draft',
  },
  {
    _id: '65a000000000000000000004',
    title: 'DevOps Engineer',
    description: 'Cloud infrastructure automation.',
    company: 'Example Studio',
    location: 'Lima, Peru',
    workMode: 'remote',
    salary: 8000,
    currency: 'PEN',
    requirements: ['AWS', 'Terraform'],
    status: 'closed',
    publishedAt: new Date('2026-11-01T14:00:00Z'),
  },
];

export const applications: (Pick<Application, 'status' | 'message'> & {
  email: string;
  jobId: string;
})[] = [
  {
    email: 'ana.torres@example.com',
    jobId: '65a000000000000000000001',
    message: 'I have 3 years of experience with React.',
    status: 'interview',
  },
  {
    email: 'luis.ramirez@example.com',
    jobId: '65a000000000000000000002',
    message: 'I am interested in the backend position.',
    status: 'in_review',
  },
  {
    email: 'luis.ramirez@example.com',
    jobId: '65a000000000000000000001',
    status: 'received',
  },
  {
    email: 'diego.flores@example.com',
    jobId: '65a000000000000000000004',
    status: 'hired',
  },
];
