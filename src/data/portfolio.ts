/**
 * Single source of truth for everything the site says.
 * All facts come from Mark's resume. Edit here; components only render.
 */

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
  resumePdf: PLACEHOLDER_URL,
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

export interface SkillGroup {
  id: string;
  label: string;
  skills: readonly string[];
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
      "AI Agents", "Multi-Agent Workflows", "LangChain", "LangGraph", "Retrieval-Augmented Generation",
      "OpenAI API", "Anthropic Claude API", "Prompt Engineering", "Structured Outputs & Function Calling",
      "Model Context Protocol", "Embeddings & Hybrid Search", "LLM Evaluation & Guardrails",
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: ["React", "Next.js", "Angular (9-11+)", "Vue.js", "TypeScript", "JavaScript", "RxJS", "NgRx", "Chart.js", "Plotly"],
  },
  {
    id: "styling",
    label: "UI and styling",
    skills: ["Tailwind CSS", "Material UI", "Vuetify", "Mantine", "shadcn/ui", "Bootstrap", "HTML5", "CSS3"],
  },
  {
    id: "backend",
    label: "Backend",
    skills: ["Node.js", "Express.js", "FastAPI", "MeteorJS", "Python", "PHP", "RESTful APIs", "Serverless Framework"],
  },
  {
    id: "data",
    label: "Databases",
    skills: ["PostgreSQL", "pgvector", "MySQL", "MongoDB", "DynamoDB", "Pinecone", "Chroma", "FAISS", "Weaviate", "SQL", "NoSQL"],
  },
  {
    id: "cloud",
    label: "Cloud and CI/CD",
    skills: [
      "AWS Lambda", "S3", "Amplify", "Cognito", "IAM", "SQS", "Step Functions", "CodeBuild", "CodePipeline",
      "CodeArtifact", "Google Cloud Platform", "Database Schema Design", "Google Data Studio", "Azure DevOps Pipelines", "CI/CD Automation",
    ],
  },
  {
    id: "testing",
    label: "Testing and monitoring",
    skills: ["Cypress", "Jest", "Pytest", "LangSmith", "Sentry", "Amplitude"],
  },
  {
    id: "tools",
    label: "Tools",
    skills: ["Cursor", "Claude", "Claude Code", "Git", "GitHub", "Bitbucket", "Apache", "XAMPP"],
  },
  {
    id: "practice",
    label: "Ways of working",
    skills: ["Agile", "Project Management", "Decision-Making", "Innovation", "Service Focus"],
  },
];

export const education: Education = {
  degree: "BS in Electronics and Communication Engineering",
  school: "Ateneo De Zamboanga University",
  location: "Zamboanga City, Philippines",
  year: 2018,
};
