/**
 * Single source of truth for everything the site says.
 * All facts come from Mark's resume. Edit here; components only render.
 */

import type { IconId } from "./icons";

/* ------------------------------------------------------------------ */
/* Links: swap placeholders here                                       */
/* ------------------------------------------------------------------ */

/** Marks a link that does not exist yet. The UI hides these until replaced. */
export const PLACEHOLDER_URL = "#todo";

export const isLive = (url: string): boolean => url !== PLACEHOLDER_URL;

export type ProjectId =
  | "resman-ai"
  | "resman-platform"
  | "canapii-events"
  | "red-asia-serverless"
  | "concentrix-data"
  | "scribe-web";

export interface ProjectLinks {
  live: string;
  repo: string;
}

export const PROFILE_LINKS = {
  github: "https://github.com/markharji",
  linkedin: PLACEHOLDER_URL,
  /**
   * Direct download from Google Drive. The file must stay shared with anyone
   * who has the link. Upload a new version in Drive to update it here.
   */
  resumePdf: "https://drive.google.com/uc?export=download&id=1bbR53B5rvn4qpC8fpvQCVkDKFy8amjXZ",
} as const satisfies Record<string, string>;

export const PROJECT_LINKS: Record<ProjectId, ProjectLinks> = {
  "resman-ai": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
  "resman-platform": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
  "canapii-events": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
  "red-asia-serverless": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
  "concentrix-data": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
  "scribe-web": { live: PLACEHOLDER_URL, repo: PLACEHOLDER_URL },
};

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/** Each role owns one stripe of the sail; its colour follows it everywhere. */
export type SailColor = "marigold" | "rose" | "red" | "green" | "shell";

export type RoleId = "resman" | "canapii" | "red-asia" | "concentrix" | "scribe";

/** "YYYY-MM" */
export type YearMonth = `${number}-${number}`;

export interface Profile {
  name: string;
  title: string;
  headline: string;
  summary: string;
  location: string;
  email: string;
}

export interface Role {
  id: RoleId;
  company: string;
  context?: string;
  title: string;
  location: string;
  start: YearMonth;
  end: YearMonth | "present";
  color: SailColor;
  highlights: readonly string[];
  /** Tools named in the resume for this role. Names match `skillGroups` to pick up a logo. */
  tech: readonly string[];
}

export const PROJECT_CATEGORIES = ["AI", "Cloud", "Frontend", "Data"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface Project {
  id: ProjectId;
  roleId: RoleId;
  title: string;
  teaser: string;
  categories: readonly ProjectCategory[];
  problem: string;
  architecture: readonly string[];
  stack: readonly string[];
  impact: readonly string[];
}

export interface Skill {
  name: string;
  icon: IconId;
  /** Brand colour, or the sail's yellow for concepts. Left out for black-and-white logos. */
  color?: `#${string}`;
}

export interface SkillGroup {
  id: string;
  label: string;
  skills: readonly Skill[];
}

export interface Education {
  degree: string;
  school: string;
  location: string;
  year: number;
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

export const profile: Profile = {
  name: "Mark Harji Quine Mating",
  title: "Full-Stack Software Engineer",
  headline: "Full-stack engineer for web apps that stay up and AI features that ship.",
  summary:
    "I architect and scale high-availability web applications and AI-driven apps across the full development lifecycle, from React interfaces to serverless APIs, RAG workflows and agents.",
  location: "Philippines",
  email: "matingmarkharji@gmail.com",
};

/** The film in public/film. It has music and on-screen words, no narration. */
export const film = {
  title: "Meet Mark in 50 seconds",
  description:
    "A film with music and no speech. A sailboat gains a stripe for each of Mark's five roles, from Scribe Team in 2016 to ResMan today. It then shows 99.9% uptime, 90%+ code coverage and 6+ years of experience, his frontend, backend, cloud and AI skills, and how to contact him.",
} as const;

/** The sailing game. Each log line says in a few words what the job was. */
export const game = {
  title: "Sail through my career",
  intro:
    "Steer the vinta from my first job to today. Pick up the skills I used at each company, and keep clear of the rocks and the bugs.",
  log: {
    scribe: "Built responsive websites and ran their servers.",
    concentrix: "Moved spreadsheets into structured SQL.",
    "red-asia": "Reached 90%+ code coverage and automated delivery.",
    canapii: "Shipped APIs and live analytics for online events.",
    resman: "Shipping AI features at 99.9% uptime.",
  } satisfies Record<RoleId, string>,
} as const;

export const metrics = {
  uptime: {
    value: "99.9%",
    label: "uptime sustained across high-traffic production releases at ResMan",
  },
  coverage: {
    value: "90%+",
    percent: 90,
    label: "code coverage across Jest, Cypress and Pytest at Red Asia Engineering",
  },
  experience: {
    value: "6+ years",
    label: "building and scaling web applications",
  },
} as const;

export const roles: readonly Role[] = [
  {
    id: "resman",
    company: "ResMan",
    context: "Property management system",
    title: "Software Engineer",
    location: "Remote (Makati City)",
    start: "2021-11",
    end: "present",
    color: "marigold",
    highlights: [
      "Sustain 99.9% uptime across high-traffic releases while shipping product and client-facing features in React, Vue.js, MeteorJS and TypeScript.",
      "Build AI features on OpenAI APIs: intelligent workflows, structured prompt pipelines and automated assistance inside the platform.",
      "Speed up delivery, refactoring and debugging with AI-assisted development in Cursor.",
      "Resolve production defects, manage deployments and tailor client websites with low-code configuration and custom CSS.",
      "Shape requirements and technical roadmaps with stakeholders through sprint planning and backlog refinement.",
    ],
    tech: ["React", "Vue.js", "MeteorJS", "JavaScript", "TypeScript", "OpenAI API", "Cursor"],
  },
  {
    id: "canapii",
    company: "Canapii",
    context: "Online event management",
    title: "Software Engineer",
    location: "Remote (Singapore)",
    start: "2021-08",
    end: "2021-11",
    color: "rose",
    highlights: [
      "Supported a global online event platform with scalable REST APIs in TypeScript on AWS Lambda, S3 and DynamoDB.",
      "Delivered real-time event analytics with Chart.js and Plotly, with sign-in through AWS Cognito and Amplify.",
      "Built and maintained reactive Angular features with RxJS and NgRx, from new work to hotfixes.",
      "Led and contributed to Agile sprint ceremonies.",
    ],
    tech: ["TypeScript", "Angular", "RxJS", "NgRx", "AWS Lambda", "S3", "DynamoDB", "Cognito", "Amplify", "Chart.js", "Plotly"],
  },
  {
    id: "red-asia",
    company: "Red Asia Engineering",
    title: "Software Engineer",
    location: "Makati City, Philippines",
    start: "2021-01",
    end: "2021-08",
    color: "red",
    highlights: [
      "Reached 90%+ code coverage across Jest unit tests, Cypress end-to-end suites and Pytest backend tests.",
      "Architected microservices, domain-driven design and serverless REST APIs to improve modularity and scale.",
      "Automated CI/CD with AWS CodeBuild, CodePipeline, CodeArtifact and Azure DevOps Pipelines.",
      "Orchestrated asynchronous workflows with AWS SQS, Step Functions and GCP.",
      "Built reactive frontends in React and Angular with RxJS, NgRx, Chart.js and Plotly.",
    ],
    tech: ["React", "Angular", "RxJS", "NgRx", "AWS Lambda", "DynamoDB", "SQS", "Step Functions", "Azure DevOps", "Jest", "Cypress", "Pytest"],
  },
  {
    id: "concentrix",
    company: "Concentrix",
    context: "Google program",
    title: "Software Developer / Architect",
    location: "Makati City, Philippines",
    start: "2020-08",
    end: "2021-01",
    color: "green",
    highlights: [
      "Improved data integrity and query performance by moving Google Sheets and legacy formats into structured SQL databases.",
      "Automated internal workflows and reporting with custom tools and dashboards on Google Data Studio and GCP.",
      "Developed, scaled and documented global web apps to Google's UI, performance and accessibility standards.",
    ],
    tech: ["Google Cloud Platform", "Google Data Studio", "SQL"],
  },
  {
    id: "scribe",
    company: "Scribe Team",
    title: "Full-Stack Developer",
    location: "Zamboanga City, Philippines",
    start: "2016-04",
    end: "2018-03",
    color: "shell",
    highlights: [
      "Built responsive websites in HTML, CSS, JavaScript and Bootstrap with PHP backends and custom Google Maps API configurations.",
      "Ran the Apache, XAMPP and MySQL environments: monitored uptime, resolved bugs and maintained application and infrastructure security.",
    ],
    tech: ["PHP", "MySQL", "JavaScript", "Bootstrap", "Google Maps API", "Apache", "XAMPP"],
  },
];

export const projects: readonly Project[] = [
  {
    id: "resman-ai",
    roleId: "resman",
    title: "AI features inside a property management platform",
    teaser: "Intelligent workflows and automated assistance, built on OpenAI APIs.",
    categories: ["AI", "Frontend"],
    problem:
      "Bring AI-driven assistance and workflow automation into a property management platform.",
    architecture: [
      "OpenAI APIs integrated directly into product features",
      "Structured prompt pipelines behind intelligent workflows",
      "Automated assistance surfaced within the platform",
    ],
    stack: ["OpenAI API", "React", "Vue.js", "MeteorJS", "TypeScript"],
    impact: [
      "AI-driven features integrated into the property management platform",
      "Released in a product that sustains 99.9% uptime",
    ],
  },
  {
    id: "red-asia-serverless",
    roleId: "red-asia",
    title: "Serverless microservices with automated delivery",
    teaser: "Domain-driven services, asynchronous workflows and 90%+ test coverage.",
    categories: ["Cloud", "Frontend"],
    problem:
      "Make the system more modular and easier to scale, with releases that are tested and shipped automatically.",
    architecture: [
      "Microservices shaped by domain-driven design",
      "Serverless REST APIs on AWS Lambda, S3 and DynamoDB",
      "Asynchronous workflows through SQS, Step Functions and GCP",
      "CI/CD on CodeBuild, CodePipeline, CodeArtifact and Azure DevOps Pipelines",
    ],
    stack: ["AWS Lambda", "DynamoDB", "SQS", "Step Functions", "React", "Angular", "Jest", "Cypress", "Pytest"],
    impact: [
      "90%+ code coverage across unit, end-to-end and backend tests",
      "Improved modularity and scalability",
    ],
  },
  {
    id: "canapii-events",
    roleId: "canapii",
    title: "APIs and live analytics for global online events",
    teaser: "Serverless TypeScript APIs with real-time charts for event data.",
    categories: ["Cloud", "Frontend", "Data"],
    problem:
      "Support a global online event management platform with APIs that scale and analytics that update in real time.",
    architecture: [
      "REST APIs in TypeScript on the AWS Serverless Framework",
      "Lambda, S3 and DynamoDB behind the API",
      "Reactive Angular frontend with RxJS and NgRx",
      "Authentication through AWS Cognito and Amplify",
    ],
    stack: ["TypeScript", "AWS Lambda", "S3", "DynamoDB", "Angular", "RxJS", "NgRx", "Chart.js", "Plotly", "Cognito"],
    impact: [
      "Scalable APIs supporting a global event platform",
      "Real-time event analytics integrated into the product",
    ],
  },
  {
    id: "concentrix-data",
    roleId: "concentrix",
    title: "From spreadsheets to structured SQL",
    teaser: "Schema design, migrations and automated reporting for a Google program.",
    categories: ["Data", "Cloud"],
    problem:
      "Operational data lived in Google Sheets and legacy formats, and internal workflows and reporting needed automating.",
    architecture: [
      "Database schemas designed on Google Cloud Platform",
      "Migrations from Google Sheets and legacy formats into SQL",
      "Custom tools and dashboards in Google Data Studio",
    ],
    stack: ["Google Cloud Platform", "SQL", "Google Data Studio", "Google Sheets"],
    impact: [
      "Better data integrity and query performance",
      "Automated internal workflows and reporting",
    ],
  },
  {
    id: "resman-platform",
    roleId: "resman",
    title: "High-traffic product features at 99.9% uptime",
    teaser: "Product and client-facing work across React, Vue.js and MeteorJS.",
    categories: ["Frontend"],
    problem:
      "Keep shipping scalable product and client-facing features without disturbing high-traffic production releases.",
    architecture: [
      "Features delivered in React, Vue.js, MeteorJS, JavaScript and TypeScript",
      "Client websites tailored with low-code configuration and custom CSS",
      "Managed code deployments and production defect resolution",
    ],
    stack: ["React", "Vue.js", "MeteorJS", "JavaScript", "TypeScript", "CSS", "Cursor"],
    impact: [
      "99.9% uptime sustained across high-traffic production releases",
      "Faster feature delivery and debugging with AI-assisted development",
    ],
  },
  {
    id: "scribe-web",
    roleId: "scribe",
    title: "Responsive websites, from page to server",
    teaser: "PHP-backed sites with custom maps, plus the servers that ran them.",
    categories: ["Frontend"],
    problem: "Build responsive websites and keep the environments behind them running and secure.",
    architecture: [
      "Responsive pages in HTML, CSS, JavaScript and Bootstrap",
      "PHP backend integrations and custom Google Maps API configurations",
      "Apache, XAMPP and MySQL environments",
    ],
    stack: ["PHP", "MySQL", "JavaScript", "Bootstrap", "Google Maps API", "Apache"],
    impact: [
      "Responsive sites delivered with backend and map integrations",
      "Uptime monitored and application and infrastructure security maintained",
    ],
  },
];

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "ai",
    label: "AI and LLMs",
    skills: [
      { name: "AI Agents", icon: "agent", color: "#f5b82e" },
      { name: "Multi-Agent Workflows", icon: "multiagent", color: "#f5b82e" },
      { name: "LangChain", icon: "langchain" },
      { name: "LangGraph", icon: "langgraph" },
      { name: "Retrieval-Augmented Generation", icon: "rag", color: "#f5b82e" },
      { name: "OpenAI API", icon: "openai" },
      { name: "Anthropic Claude API", icon: "anthropic" },
      { name: "Prompt Engineering", icon: "prompt", color: "#f5b82e" },
      { name: "Structured Outputs & Function Calling", icon: "structured", color: "#f5b82e" },
      { name: "Model Context Protocol", icon: "mcp" },
      { name: "Embeddings & Hybrid Search", icon: "embeddings", color: "#f5b82e" },
      { name: "LLM Evaluation & Guardrails", icon: "guardrails", color: "#f5b82e" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      { name: "React", icon: "react", color: "#61dafb" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Angular (9-11+)", icon: "angular", color: "#dd0031" },
      { name: "Vue.js", icon: "vue", color: "#4fc08d" },
      { name: "TypeScript", icon: "typescript", color: "#3178c6" },
      { name: "JavaScript", icon: "javascript", color: "#f7df1e" },
      { name: "RxJS", icon: "rxjs", color: "#b7178c" },
      { name: "NgRx", icon: "ngrx", color: "#ba2bd2" },
      { name: "Chart.js", icon: "chartjs", color: "#ff6384" },
      { name: "Plotly", icon: "plotly", color: "#7a76ff" },
    ],
  },
  {
    id: "styling",
    label: "UI and styling",
    skills: [
      { name: "Tailwind CSS", icon: "tailwind", color: "#06b6d4" },
      { name: "Material UI", icon: "mui", color: "#007fff" },
      { name: "Vuetify", icon: "vuetify", color: "#1867c0" },
      { name: "Mantine", icon: "mantine", color: "#339af0" },
      { name: "shadcn/ui", icon: "shadcn" },
      { name: "Bootstrap", icon: "bootstrap", color: "#7952b3" },
      { name: "HTML5", icon: "html5", color: "#e34f26" },
      { name: "CSS3", icon: "css", color: "#663399" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      { name: "Node.js", icon: "nodejs", color: "#5fa04e" },
      { name: "Express.js", icon: "express" },
      { name: "FastAPI", icon: "fastapi", color: "#009688" },
      { name: "MeteorJS", icon: "meteor", color: "#de4f4f" },
      { name: "Python", icon: "python", color: "#3776ab" },
      { name: "PHP", icon: "php", color: "#777bb4" },
      { name: "RESTful APIs", icon: "api", color: "#f5b82e" },
      { name: "Serverless Framework", icon: "serverless", color: "#fd5750" },
    ],
  },
  {
    id: "data",
    label: "Databases",
    skills: [
      { name: "PostgreSQL", icon: "postgresql", color: "#4169e1" },
      { name: "pgvector", icon: "postgresql", color: "#4169e1" },
      { name: "MySQL", icon: "mysql", color: "#4479a1" },
      { name: "MongoDB", icon: "mongodb", color: "#47a248" },
      { name: "DynamoDB", icon: "database", color: "#ff9900" },
      { name: "Pinecone", icon: "vectordb", color: "#f5b82e" },
      { name: "Chroma", icon: "vectordb", color: "#f5b82e" },
      { name: "FAISS", icon: "similarity", color: "#f5b82e" },
      { name: "Weaviate", icon: "vectordb", color: "#f5b82e" },
      { name: "SQL", icon: "sql", color: "#f5b82e" },
      { name: "NoSQL", icon: "table", color: "#f5b82e" },
    ],
  },
  {
    id: "cloud",
    label: "Cloud and CI/CD",
    skills: [
      { name: "AWS Lambda", icon: "lambda", color: "#ff9900" },
      { name: "S3", icon: "bucket", color: "#ff9900" },
      { name: "Amplify", icon: "amplify", color: "#ff9900" },
      { name: "Cognito", icon: "identity", color: "#ff9900" },
      { name: "IAM", icon: "key", color: "#ff9900" },
      { name: "SQS", icon: "queue", color: "#ff9900" },
      { name: "Step Functions", icon: "steps", color: "#ff9900" },
      { name: "CodeBuild", icon: "build", color: "#ff9900" },
      { name: "CodePipeline", icon: "pipeline", color: "#ff9900" },
      { name: "CodeArtifact", icon: "artifact", color: "#ff9900" },
      { name: "Google Cloud Platform", icon: "gcp", color: "#4285f4" },
      { name: "Database Schema Design", icon: "schema", color: "#f5b82e" },
      { name: "Google Data Studio", icon: "dashboard", color: "#4285f4" },
      { name: "Azure DevOps Pipelines", icon: "azuredevops", color: "#0078d4" },
      { name: "CI/CD Automation", icon: "cicd", color: "#f5b82e" },
    ],
  },
  {
    id: "testing",
    label: "Testing and monitoring",
    skills: [
      { name: "Cypress", icon: "cypress", color: "#69d3a7" },
      { name: "Jest", icon: "jest", color: "#c21325" },
      { name: "Pytest", icon: "pytest", color: "#0a9edc" },
      { name: "LangSmith", icon: "trace", color: "#f5b82e" },
      { name: "Sentry", icon: "sentry" },
      { name: "Amplitude", icon: "analytics", color: "#1e61f0" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    skills: [
      { name: "Cursor", icon: "cursor" },
      { name: "Claude", icon: "claude", color: "#d97757" },
      { name: "Claude Code", icon: "claudecode", color: "#d97757" },
      { name: "Git", icon: "git", color: "#f05032" },
      { name: "GitHub", icon: "github" },
      { name: "Bitbucket", icon: "bitbucket", color: "#0052cc" },
      { name: "Apache", icon: "apache", color: "#d22128" },
      { name: "XAMPP", icon: "xampp", color: "#fb7a24" },
    ],
  },
  {
    id: "practice",
    label: "Ways of working",
    skills: [
      { name: "Agile", icon: "agile", color: "#f5b82e" },
      { name: "Project Management", icon: "planning", color: "#f5b82e" },
      { name: "Decision-Making", icon: "decision", color: "#f5b82e" },
      { name: "Innovation", icon: "idea", color: "#f5b82e" },
      { name: "Service Focus", icon: "service", color: "#f5b82e" },
    ],
  },
];

export const education: Education = {
  degree: "BS in Electronics and Communication Engineering",
  school: "Ateneo De Zamboanga University",
  location: "Zamboanga City, Philippines",
  year: 2018,
};
