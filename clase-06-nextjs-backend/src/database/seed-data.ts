import { WORK_MODES, type Job } from '../jobs/job.schema.js';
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

type SeedJob = SeedData<Job> & { _id: string };

// Jobs have no natural key: a fixed _id avoids duplicates when seeding again.
const baseJobs: SeedJob[] = [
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

// Together with levels, they define one generated job per role and level.
const roles = [
  {
    name: 'Frontend Developer',
    description: 'Building accessible web interfaces with React.',
    salary: 5500,
    skills: ['React', 'TypeScript'],
  },
  {
    name: 'Backend Developer',
    description: 'Designing and maintaining REST APIs.',
    salary: 6000,
    skills: ['Node.js', 'MongoDB'],
  },
  {
    name: 'Full Stack Developer',
    description: 'Delivering features from the database to the interface.',
    salary: 6500,
    skills: ['Next.js', 'PostgreSQL'],
  },
  {
    name: 'Angular Developer',
    description: 'Evolving enterprise applications built with Angular.',
    salary: 5500,
    skills: ['Angular', 'RxJS'],
  },
  {
    name: 'Vue Developer',
    description: 'Developing single-page applications with Vue.',
    salary: 5300,
    skills: ['Vue', 'Pinia'],
  },
  {
    name: 'Java Developer',
    description: 'Building microservices for transactional systems.',
    salary: 6500,
    skills: ['Java', 'Spring Boot'],
  },
  {
    name: '.NET Developer',
    description: 'Developing business applications on the .NET platform.',
    salary: 6200,
    skills: ['C#', 'SQL Server'],
  },
  {
    name: 'Python Developer',
    description: 'Building services and automations with Python.',
    salary: 6000,
    skills: ['Python', 'FastAPI'],
  },
  {
    name: 'Go Developer',
    description: 'Building high-performance distributed services.',
    salary: 7500,
    skills: ['Go', 'gRPC'],
  },
  {
    name: 'Android Developer',
    description: 'Developing native Android applications.',
    salary: 6000,
    skills: ['Kotlin', 'Jetpack Compose'],
  },
  {
    name: 'iOS Developer',
    description: 'Developing native iOS applications.',
    salary: 6500,
    skills: ['Swift', 'SwiftUI'],
  },
  {
    name: 'React Native Developer',
    description: 'Building cross-platform mobile applications.',
    salary: 6000,
    skills: ['React Native', 'TypeScript'],
  },
  {
    name: 'QA Automation Engineer',
    description: 'Designing and automating test suites.',
    salary: 5000,
    skills: ['Playwright', 'API testing'],
  },
  {
    name: 'DevOps Engineer',
    description: 'Automating deployments and cloud infrastructure.',
    salary: 7500,
    skills: ['Docker', 'Terraform'],
  },
  {
    name: 'Site Reliability Engineer',
    description: 'Improving the availability and observability of services.',
    salary: 8000,
    skills: ['Kubernetes', 'Prometheus'],
  },
  {
    name: 'Cloud Engineer',
    description: 'Designing and operating cloud environments.',
    salary: 7500,
    skills: ['AWS', 'Networking'],
  },
  {
    name: 'Data Analyst',
    description: 'Turning business data into reports and insights.',
    salary: 4500,
    skills: ['SQL', 'Power BI'],
  },
  {
    name: 'Data Engineer',
    description: 'Building and maintaining data pipelines.',
    salary: 7000,
    skills: ['Apache Spark', 'Airflow'],
  },
  {
    name: 'Data Scientist',
    description: 'Building predictive models for business problems.',
    salary: 7500,
    skills: ['Python', 'Statistics'],
  },
  {
    name: 'Machine Learning Engineer',
    description: 'Taking machine learning models to production.',
    salary: 8500,
    skills: ['PyTorch', 'MLOps'],
  },
  {
    name: 'Security Engineer',
    description: 'Protecting applications and infrastructure.',
    salary: 8000,
    skills: ['OWASP', 'Vulnerability management'],
  },
  {
    name: 'Database Administrator',
    description: 'Managing the performance and backups of databases.',
    salary: 6500,
    skills: ['PostgreSQL', 'Query tuning'],
  },
  {
    name: 'Product Designer',
    description: 'Designing digital products from research to prototype.',
    salary: 5500,
    skills: ['Figma', 'User research'],
  },
  {
    name: 'Product Manager',
    description: 'Defining the product roadmap and its priorities.',
    salary: 8000,
    skills: ['Roadmapping', 'Agile methodologies'],
  },
];

const levels = [
  { name: 'Junior', experience: '1 year of experience', salaryFactor: 0.6 },
  { name: 'Mid-level', experience: '3 years of experience', salaryFactor: 1 },
  { name: 'Senior', experience: '5 years of experience', salaryFactor: 1.5 },
  { name: 'Lead', experience: '7 years of experience', salaryFactor: 2 },
];

const companies = [
  'Demo Company',
  'Example Studio',
  'Sample Labs',
  'Acme Peru',
  'Test Solutions',
  'Placeholder Tech',
  'Mock Industries',
];

const locations = [
  'Lima, Peru',
  'Arequipa, Peru',
  'Trujillo, Peru',
  'Cusco, Peru',
  'Piura, Peru',
];

const DAY_MS = 24 * 60 * 60 * 1000;
const PEN_PER_USD = 3.75;
const firstPublishedAt = Date.parse('2026-09-15T14:00:00Z');

// Derived only from the position, so every run produces the same jobs.
// Append new levels at the end: reordering would change what each _id means.
const generatedJobs = levels.flatMap((level, levelIndex) =>
  roles.map((role, roleIndex): SeedJob => {
    const index = levelIndex * roles.length + roleIndex;
    const workMode = WORK_MODES[(index + levelIndex) % WORK_MODES.length];
    const isRemote = workMode === 'remote';
    const salary = role.salary * level.salaryFactor;
    // Out of every 10 jobs: 7 published, 2 drafts and 1 closed.
    const slot = index % 10;
    const status = slot < 7 ? 'published' : slot < 9 ? 'draft' : 'closed';

    return {
      _id: `65a${String(baseJobs.length + index + 1).padStart(21, '0')}`,
      title: `${level.name} ${role.name}`,
      description: role.description,
      company: companies[index % companies.length],
      location: isRemote ? 'Remote' : locations[index % locations.length],
      workMode,
      // Some jobs do not disclose the salary.
      ...(index % 9 !== 8 && {
        salary: isRemote
          ? Math.round(salary / PEN_PER_USD / 100) * 100
          : salary,
      }),
      currency: isRemote ? 'USD' : 'PEN',
      requirements: [level.experience, ...role.skills],
      status,
      ...(status !== 'draft' && {
        publishedAt: new Date(firstPublishedAt + index * DAY_MS),
      }),
    };
  }),
);

/** 100 jobs: 4 written by hand and 96 generated (24 roles x 4 levels). */
export const jobs: SeedJob[] = [...baseJobs, ...generatedJobs];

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
