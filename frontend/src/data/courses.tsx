import React from 'react';
import { Code2, Cpu, Database, BrainCircuit, Cloud, ShieldCheck, Palette } from 'lucide-react';

export interface Course {
  id: string;
  title: string;
  category: 'web' | 'ai' | 'cloud' | 'cyber' | 'core';
  description: string;
  duration: string;
  level: string;
  mode: string;
  icon: React.ReactNode;
  popular?: boolean;
  topics: string[];
}

export const COURSES: Course[] = [
  {
    id: 'frontend-web',
    title: 'Frontend Web Engineering',
    category: 'web',
    description: 'Master frontend architecture from scratch. Build pixel-perfect interfaces using HTML5, CSS3, ES6 JavaScript, React 19, and Tailwind CSS.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Online Live & Classroom',
    icon: <Code2 size={24} className="text-[#4285F4]" />,
    popular: true,
    topics: ['HTML5 Semantic Elements & SEO', 'CSS3 Flexbox, Grid & Animations', 'Modern ES6+ JavaScript & APIs', 'React 19 Hooks & State Management', 'Tailwind CSS & Responsive Layouts', 'Git, GitHub & Netlify/Vercel Deployment']
  },
  {
    id: 'backend-web',
    title: 'Backend Web Engineering',
    category: 'web',
    description: 'Build scalable, secure servers and API gateways. Master Node.js, Express, middleware engineering, JWT authentication, and server setups.',
    duration: '12 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <Cpu size={24} className="text-[#EA4335]" />,
    topics: ['Node.js Event Loop & File Systems', 'Express Server & RESTful APIs', 'JWT & Secure User Authentication', 'Middlewares, Cors & Error Handling', 'Postman Testing & API Documentation', 'Heroku, Render & AWS EC2 Deployments']
  },
  {
    id: 'database-systems',
    title: 'Database Systems & SQL Engineering',
    category: 'core',
    description: 'Master relational and document database architectures. Learn schema design, index optimization, SQL scripting, and MongoDB aggregations.',
    duration: '8 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#FBBC05]" />,
    topics: ['Relational DBs (PostgreSQL & MySQL)', 'SQL Queries, Joins & Subqueries', 'NoSQL DBs (MongoDB Document Model)', 'Indexes, Performance Tuning & Views', 'Transactions, ACID Properties & Security', 'Database Backup, Restore & Scaling']
  },
  {
    id: 'fullstack-web',
    title: 'Full-Stack Web Engineering',
    category: 'web',
    description: 'Master modern full-stack development. Integrate client frontends with backend APIs and cloud deployment pipelines in one program.',
    duration: '16 Weeks',
    level: 'Beginner to Advanced',
    mode: 'Online Live & Classroom',
    icon: <Code2 size={24} className="text-[#4285F4]" />,
    popular: true,
    topics: ['React 19 & TypeScript', 'Next.js 15 App Router', 'Node.js & Express API', 'MongoDB & PostgreSQL', 'Tailwind CSS & Motion', 'Vercel & AWS Deployment']
  },
  {
    id: 'python-ai',
    title: 'Python, AI & Data Science',
    category: 'ai',
    description: 'Dive deep into Artificial Intelligence, Machine Learning models, Neural Networks, and Generative AI application development with Python.',
    duration: '16 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <BrainCircuit size={24} className="text-[#34A853]" />,
    popular: true,
    topics: ['Python Data Stack (Pandas/NumPy)', 'Machine Learning Algorithms', 'Deep Learning & PyTorch', 'Generative AI & LLM APIs', 'Computer Vision & NLP', 'Model Deployment & MLOps']
  },
  {
    id: 'java-fullstack',
    title: 'Java Full Stack & Microservices',
    category: 'core',
    description: 'Build enterprise-grade software architecture using Java 21, Spring Boot 3, Microservices, and scalable RESTful API design.',
    duration: '16 Weeks',
    level: 'Intermediate to Advanced',
    mode: 'Classroom & Online',
    icon: <Cpu size={24} className="text-[#EA4335]" />,
    topics: ['Java 21 Core & Multithreading', 'Spring Boot 3 & Spring Security', 'Hibernate & JPA Persistence', 'Microservices & Docker', 'Apache Kafka & Redis', 'System Design & REST APIs']
  },
  {
    id: 'cloud-devops',
    title: 'Cloud Computing & DevOps',
    category: 'cloud',
    description: 'Learn infrastructure as code, container orchestration, and continuous integration/continuous deployment across AWS and Azure cloud.',
    duration: '12 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <Cloud size={24} className="text-[#FBBC05]" />,
    topics: ['AWS Core Services (EC2, S3, RDS)', 'Docker & Containerization', 'Kubernetes Cluster Ops', 'Terraform Infrastructure', 'CI/CD Pipelines (GitHub Actions)', 'Linux Admin & Bash Scripting']
  },
  {
    id: 'cyber-security',
    title: 'Cyber Security & Ethical Hacking',
    category: 'cyber',
    description: 'Master offensive and defensive security strategies, network penetration testing, web app vulnerability assessment, and threat response.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Classroom & Online',
    icon: <ShieldCheck size={24} className="text-[#4285F4]" />,
    topics: ['Network Security & Wireshark', 'Web App Security (OWASP Top 10)', 'Metasploit & Penetration Testing', 'SOC Operations & Incident Handling', 'Cryptography & Linux Security', 'CEH Exam Preparation']
  },
  {
    id: 'dsa-system-design',
    title: 'Data Structures & Algorithms (DSA)',
    category: 'core',
    description: 'Crack top tech company coding interviews. Master problem solving with DSA patterns and High-Level / Low-Level System Design.',
    duration: '10 Weeks',
    level: 'All Levels',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#34A853]" />,
    popular: true,
    topics: ['Arrays, HashMaps & Two Pointers', 'Trees, Graphs & BFS/DFS', 'Dynamic Programming Patterns', '300+ LeetCode Solved Problems', 'Low-Level System Design (LLD)', 'High-Level System Design (HLD)']
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design & Frontend Art',
    category: 'web',
    description: 'Learn modern visual design, wireframing, prototyping in Figma, user research, and converting designs into perfect interfaces.',
    duration: '10 Weeks',
    level: 'Beginner',
    mode: 'Classroom & Online',
    icon: <Palette size={24} className="text-[#EA4335]" />,
    topics: ['Figma Design Masterclass', 'Wireframing & User Flows', 'Design Systems & Tokens', 'Micro-Animations & Interaction', 'Responsive UI Layouts', 'HTML5/CSS3 & React Styling']
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics & Business Intelligence',
    category: 'ai',
    description: 'Transform raw data into actionable business insights using Advanced SQL, Power BI, Python for Data Analysis, and Excel modeling.',
    duration: '10 Weeks',
    level: 'Beginner',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#FBBC05]" />,
    topics: ['Advanced SQL Querying', 'Power BI Dashboarding', 'Python Data Cleaning', 'Excel Data Modeling', 'Statistical Analysis', 'Business Insight Reporting']
  }
];

export const CATEGORY_LABEL: Record<Course['category'], string> = {
  web: 'Web Dev & UI',
  ai: 'AI & Data',
  cloud: 'Cloud & DevOps',
  cyber: 'Cyber Security',
  core: 'Core CS & Java',
};

export const getCourse = (id?: string) => COURSES.find((c) => c.id === id);
