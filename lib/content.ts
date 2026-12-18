import type { StaticImageData } from "next/image";
import lmsImage from "../public/images/lms.webp";
import rideItImage from "../public/images/cab-booking.webp";
import ecommerceImage from "../public/images/e-commerce.webp";
import portraitImage from "../public/images/portrait.webp";
import portraitCutoutImage from "../public/images/portrait-cutout.webp";
import type { TechIconKey } from "./tech-icons";

/* ================= PROFILE ================= */

export const profile = {
  name: "Shivam Singh",
  firstName: "Shivam",
  lastName: "Singh",
  role: "Full Stack Developer",
  /** What the role covers: shown under the name in the hero. */
  disciplines: ["Web", "Mobile", "APIs", "Databases", "Cloud"],
  email: "shivamsingh.s1991@gmail.com",
  phone: { display: "+91 96530 81173", href: "tel:+919653081173" },
  resume: "/docs/Shivam_Singh.pdf",
  portrait: portraitImage,
  /** Same photo with the studio backdrop removed, so it sits on the page background. */
  portraitCutout: portraitCutoutImage,
  current: { company: "Hubblehox", focus: "owning core features of a production EdTech LMS" },
  intro:
    "I take features and products from idea to production: the screens, the APIs, the data and the background jobs. I also stay with them after launch: I read the logs, find the root cause and fix it.",
  availability: "Open to full-time roles and freelance projects",
};

/** Proof up front: numbers from real work, shown in the hero. */
export const proofStats = [
  { value: "600+", label: "commits on a production LMS" },
  { value: "7", label: "major features owned end to end" },
  { value: "70+", label: "REST endpoints shipped" },
  { value: "140", label: "automated API tests on Ride-It" },
];

/** Shown one by one on the hero's flip calendar. */
export const flipSkills = ["React", "Next.js", "React Native", "TypeScript", "Node.js", "NestJS", "MongoDB", "MySQL", "GCP", "AWS"];

export type SocialKey = "github" | "linkedin" | "instagram";

export const socials: { key: SocialKey; label: string; handle: string; href: string }[] = [
  { key: "github", label: "GitHub", handle: "@shivam1991git", href: "https://github.com/shivam1991git" },
  {
    key: "linkedin",
    label: "LinkedIn",
    handle: "in/shivam-singh-010a61250",
    href: "https://www.linkedin.com/in/shivam-singh-010a61250",
  },
  {
    key: "instagram",
    label: "Instagram",
    handle: "@onenonly_shiv",
    href: "https://www.instagram.com/onenonly_shiv?igsh=MXJpMmMwZm1vNGFpeQ%3D%3D&utm_source=qr",
  },
];

/* ================= NAVIGATION ================= */

/** Work comes first: what I've built, then where, then the tools and the rest. */
export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "approach", label: "How I Work" },
  { id: "learning", label: "Learning" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/* ================= ABOUT ================= */

export const about = {
  lead: "I build software that people use every day at work, and I stay with it after it ships.",
  paragraphs: [
    "I'm a full stack developer and have worked professionally since 2024. I like the whole path of a feature: understanding the problem, designing the API and the data, building the screens, and fixing what breaks in production.",
    "At Hubblehox I work on a production EdTech LMS used by schools, across the web app, the APIs, the cloud jobs and now the mobile app. The features I've owned are written up as case studies in the Work section.",
    "Outside work I'm rebuilding Ride-It, my MCA project, into a real car-rental product. Building it on my own has taught me to think about pricing rules, policies and what the operations team needs, not only about code.",
  ],
  facts: [
    { label: "Currently", value: "Full Stack Developer at Hubblehox" },
    { label: "Working since", value: "2024 · web, API & mobile" },
    { label: "Education", value: "MCA, Tezpur University" },
    { label: "Open to", value: "Full-time roles · freelance projects" },
  ],
};

/* ================= SKILLS ================= */

/** `note` replaces the "used in" hint for skills learned outside project work. */
export type Skill = { name: string; icon?: TechIconKey; note?: string };

export type SkillGroup = { title: string; blurb: string; items: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend & Mobile",
    blurb: "Screens for six kinds of LMS users, on the web and on phones.",
    items: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs" },
      { name: "React Native", icon: "reactnative" },
      { name: "Expo Router" },
      { name: "HTML", icon: "html" },
      { name: "CSS", icon: "css" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "MUI", icon: "mui" },
      { name: "Redux", icon: "redux" },
      { name: "TanStack Query", note: "server state in Ride-It and the e-commerce store" },
      { name: "React Hook Form", note: "assessment and master-data forms in the LMS" },
    ],
  },
  {
    title: "Backend",
    blurb: "APIs, background jobs and document pipelines in production.",
    items: [
      { name: "Node.js", icon: "nodejs" },
      { name: "Express.js", icon: "express" },
      { name: "NestJS", icon: "nestjs" },
      { name: "REST APIs" },
      { name: "Swagger / OpenAPI", note: "documented NestJS APIs in the LMS" },
      { name: "Socket.IO", note: "live booking notifications in Ride-It" },
      { name: "Redis", icon: "redis" },
      { name: "Puppeteer", note: "bulk report-card PDFs in the LMS" },
      { name: "Cron Jobs" },
    ],
  },
  {
    title: "Databases",
    blurb: "Schemas, reports and writes that stay correct under load.",
    items: [
      { name: "MongoDB", icon: "mongodb" },
      { name: "MySQL", icon: "mysql" },
      { name: "PostgreSQL", icon: "postgresql", note: "completed self-study" },
      { name: "Aggregation Pipelines", note: "role-based reports and dashboards in the LMS" },
      { name: "Indexing & Query Tuning", note: "LMS assessments; partial unique indexes in Ride-It" },
    ],
  },
  {
    title: "Languages",
    blurb: "Typed where it matters.",
    items: [
      { name: "TypeScript", icon: "typescript" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Java", icon: "java" },
    ],
  },
  {
    title: "Auth & Security",
    blurb: "Access control built in, not bolted on.",
    items: [
      { name: "JWT", icon: "jwt" },
      { name: "RBAC" },
      { name: "Bcrypt" },
      { name: "zod / class-validator", note: "input validation on every endpoint" },
      { name: "Rate limiting & helmet", note: "Ride-It security hardening" },
    ],
  },
  {
    title: "Cloud · GCP & AWS",
    blurb: "GCP in production; AWS self-taught with hands-on practice.",
    items: [
      { name: "GCP Cloud Run Jobs" },
      { name: "Cloud Storage" },
      { name: "Vercel & Render", note: "Ride-It deployment" },
      { name: "EC2", note: "self-taught · hands-on practice" },
      { name: "S3", note: "self-taught · hands-on practice" },
      { name: "IAM", note: "self-taught · hands-on practice" },
    ],
  },
  {
    title: "AI-Assisted Development",
    blurb: "AI tools that speed up the work; I review what they write.",
    items: [
      { name: "Claude Code", icon: "claudecode", note: "part of my development workflow" },
      { name: "Codex", note: "part of my development workflow" },
      { name: "ChatGPT", note: "part of my development workflow" },
    ],
  },
  {
    title: "Testing, Tools & Teamwork",
    blurb: "How I ship alongside product, QA and other engineers.",
    items: [
      { name: "Jest & Supertest", note: "API test suite in Ride-It" },
      { name: "Playwright", note: "browser checks in Ride-It" },
      { name: "Postman", icon: "postman" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Bitbucket", icon: "bitbucket" },
      { name: "Jira", icon: "jira" },
      { name: "Agile / Scrum" },
      { name: "Mammoth · JSDOM · docx", note: "Word import and export in the LMS" },
      { name: "Excel import/export", note: "bulk uploads with row-level error logs" },
    ],
  },
];

/* ================= PROJECTS ================= */

export type Stat = { value: string; label: string };

/** A simple layered system diagram: who uses it → apps → API → what the API talks to. */
export type Diagram = {
  users: string[];
  clients: { name: string; note: string }[];
  api: { name: string; note: string };
  services: { name: string; note: string }[];
  footnote?: string;
};

export type CaseStudy = {
  id: string;
  title: string;
  /** My part in it, e.g. "Main developer · Web + API + Cloud". */
  scope: string;
  /** One line for the collapsed card. */
  summary: string;
  problem: string;
  built: string;
  flow: string[];
  decisions?: string[];
  challenges?: { problem: string; solution: string }[];
  result?: string;
  tech: string[];
};

export type Group = { title: string; items: string[] };

export type Project = {
  id: string;
  title: string;
  context: string;
  image: StaticImageData;
  imageAlt: string;
  frameLabel: string;
  /** Plain-language summary: what it is and who it is for. */
  description: string;
  /** My part in the project. */
  role: string;
  /** Short outcome-style highlights: the door preview shows the first four. */
  features: string[];
  tech: string[];
  links: { github?: string; live?: string };
  note?: string;
  /** Shown as a live badge, for work that is still being built. */
  status?: string;
  stats?: Stat[];
  diagram?: Diagram;
  caseStudies?: CaseStudy[];
  /** Cross-cutting engineering work, grouped. */
  engineering?: Group[];
  /** Smaller modules, listed briefly. */
  modules?: Group[];
  stack?: Group[];
  next?: string[];
};

export const projects: Project[] = [
  /* ---------------------------------------------------------------- LMS */
  {
    id: "lms",
    title: "Learning Management System",
    context: "Hubblehox · EdTech · Web + Mobile",
    image: lmsImage,
    imageAlt: "Learning Management System dashboards, course catalog, quizzes and reports",
    frameLabel: "enterprise-lms · web + api + mobile",
    description:
      "A production LMS used by schools. Admins, content teams, coordinators, teachers, students and parents each get their own experience. I work across the whole stack: the Next.js web app, NestJS APIs, MongoDB, Google Cloud and the React Native mobile app.",
    role: "Full Stack Developer · Jan 2025 – present · web, API, cloud & mobile",
    features: [
      "Developed a bulk-upload pipeline that processes a ZIP of lesson plans on Cloud Run Jobs",
      "Generated report-card PDFs for an entire grade with headless Chromium",
      "Built progress tracking with resume for video, PDF, PPT and SCORM content",
      "Developed role-based reports on MongoDB aggregation pipelines",
      "Developed the teacher assessment screens for the React Native app",
    ],
    tech: [
      "React",
      "Next.js",
      "React Native",
      "Expo Router",
      "TypeScript",
      "NestJS",
      "Node.js",
      "MongoDB",
      "GCP Cloud Run",
      "Cloud Storage",
      "Puppeteer",
      "MUI",
      "Redux",
      "Jira",
      "Bitbucket",
      "Postman",
    ],
    links: {},
    note: "Company product: the source code is private.",
    stats: [
      { value: "616+", label: "commits (web 333 · API 280 · mobile in progress)" },
      { value: "6", label: "user types served, from admins to parents" },
      { value: "70+", label: "REST endpoints developed" },
      { value: "7", label: "major features owned end to end" },
    ],
    diagram: {
      users: ["Admin", "Content team", "Coordinator", "Teacher", "Student", "Parent"],
      clients: [
        { name: "Web app", note: "Next.js · MUI · Redux" },
        { name: "Mobile app", note: "React Native · Expo" },
      ],
      api: { name: "REST APIs · NestJS", note: "JWT auth · role-based permissions · DTO validation · Swagger" },
      services: [
        { name: "MongoDB", note: "LMS data" },
        { name: "Sendgrid", note: "Emails" },
        { name: "Cloud Storage", note: "files, SCORM, images" },
        { name: "Cloud Run Jobs", note: "heavy bulk processing" },
        { name: "Headless Chromium", note: "PDF report cards" },
      ],
    },
    caseStudies: [
      {
        id: "lp-upload",
        title: "Lesson-plan bulk upload pipeline",
        scope: "Main developer · Web + API + Cloud",
        summary:
          "Replaced one-by-one form entry with a single-ZIP bulk upload for lesson plans and their resources (DOCX, video, PDF and SCORM). The browser uploads straight to Google Cloud Storage through V4 signed URLs, and the NestJS API validates the whole package before writing anything. It then hands the heavy DOCX parsing and linking to a Cloud Run Job, while users track progress and download a file-by-file error report.",
        problem:
          "Content teams were creating hundreds of lesson plans one at a time through forms. They needed to upload a whole set at once: Word documents plus videos, PDFs and SCORM packages, all in one ZIP.",
        built:
          "The full pipeline, from the upload screen to the database. It validates everything before writing anything, does the heavy work in a separate Cloud Run Job, and tells the user exactly which file failed and why.",
        flow: [
          "The user picks a ZIP. The web app asks the API for a V4 signed URL, and the browser uploads straight to Google Cloud Storage, so the API server never handles the large file.",
          "The API extracts the ZIP and validates the folder structure, file names, resource types, SCORM packages and clashes with existing resources. Any failure returns one combined error list, and nothing is saved.",
          "If every check passes, it creates a batch record, starts a Cloud Run Job and returns a request ID right away.",
          "For each lesson plan, the job converts the DOCX to HTML (Mammoth), reads its tables in a single JSDOM parse, checks values against master data held in memory, links teaching aids, quizzes and outcomes, uploads embedded images and saves the plan.",
          "Each file's status is recorded. The user follows progress through status and error-log endpoints and can download a per-file error report.",
        ],
        decisions: [
          "Async job pattern: the API only validates the upload and hands it off, so it stays fast.",
          "Master data is loaded once per batch into Maps, so each value check is an O(1) lookup instead of a DB call per field.",
          "A small concurrency helper runs uploads in parallel with a cap. This is much faster than uploading one file at a time, and the cap prevents crashes from too many open files.",
          "Large video and audio files are streamed to storage instead of being loaded into memory.",
          "Custom error classes for each failure type (ZIP structure, DOCX parsing, SCORM, cloud upload, concurrent change). Temp files are cleaned up in finally, and a failed job marks its batch FAILED so nothing stays stuck.",
        ],
        challenges: [
          {
            problem: "Large uploads timed out the API server",
            solution: "The browser uploads straight to GCS through signed URLs, and the heavy work runs in a separate Cloud Run Job",
          },
          {
            problem: "Re-uploading created duplicate images",
            solution: "Images are named by a content hash, so the same image always maps to one stored file",
          },
          {
            problem: "Two uploads at once could overwrite each other",
            solution: "Conditional cloud-storage writes and upserts that are safe from duplicate keys. A clash becomes a clear message instead of a crash",
          },
          {
            problem: "Re-uploads broke the approval workflow",
            solution: "Re-uploads keep the original creator, move rejected or draft plans back to pending, and never overwrite approved ones",
          },
          {
            problem: "One broken image failed the whole lesson plan",
            solution: "Each image is handled separately, so one failure no longer stops the lesson plan",
          },
        ],
        result:
          "Content teams upload a complete set of lesson plans and resources as one ZIP instead of entering them form by form, and they get a file-by-file report of anything that needs fixing.",
        tech: ["Next.js", "NestJS", "MongoDB", "Cloud Storage", "Cloud Run Jobs", "Mammoth", "JSDOM", "unzipper"],
      },
      {
        id: "report-cards",
        title: "Student report-card PDF generation",
        scope: "Web + API · performance owner",
        summary:
          "Built bulk generation of designed, multi-page report cards for an entire grade. The API fetches the whole class's assessment data in one call, fills HTML/CSS templates, renders each one to PDF with Puppeteer and zips the result. To keep it fast, I tuned the renderer with a shared, pre-warmed Chromium instance, a reusable tab pool and capped parallel rendering.",
        problem: "Schools needed designed, multi-page report cards for every student in a grade, that could be downloaded together.",
        built:
          "A coordinator picks a grade, year and term. The API gathers each student's assessment data in one bulk call, fills HTML/CSS templates (a cover page per grade level, then content pages), renders each to PDF with Puppeteer and zips them. The web app also previews a single card.",
        flow: [
          "The coordinator chooses grade, academic year and term.",
          "One bulk call fetches the whole class's assessment data, reusing the existing assessment-score service instead of copying its logic.",
          "Templates are filled and rendered to PDF in parallel, up to a cap.",
          "All PDFs go into one ZIP (archiver). If any student fails, their ID is reported, and the rest still download.",
        ],
        decisions: [
          "One shared Chromium browser, warmed up when the app starts, so the first request is not slow.",
          "A pool of reusable tabs instead of a new tab per student, with tuned launch flags to cut each tab's overhead.",
          "Capped parallel rendering with a small concurrency helper, so several PDFs render at once without overloading the CPU.",
          "Background images are converted once by a build script, so no conversion happens at request time.",
          "Timing logs for each step (page setup, fonts, images, PDF) show exactly which step is slow.",
        ],
        result: "Coordinators download a whole grade's report cards in one click, and the renderer stays responsive as classes grow.",
        tech: ["NestJS", "Puppeteer", "Chromium", "HTML/CSS templates", "archiver", "Next.js"],
      },
      {
        id: "lp-download",
        title: "Lesson-plan bulk download (HTML → Word)",
        scope: "Main developer · API + Web",
        summary:
          "Wrote a custom HTML-to-Word converter with the docx library and JSDOM, so teams can download lesson plans, edit them offline and upload them again. It preserves nested lists, inline images and resource tags, and produces exactly the table format the bulk upload reads back. Plans are zipped in parallel, and a failing plan is reported instead of breaking the whole download.",
        problem: "Teams wanted to download existing lesson plans as Word files, edit them offline and upload them again.",
        built:
          "A converter built on the docx library and JSDOM that walks the HTML tree. Each lesson plan becomes a two-column Word table in exactly the format the bulk upload reads, so a download and re-upload round trip works.",
        flow: [
          "The user selects lesson plans, up to a set limit per download.",
          "Each plan's HTML is parsed once and converted, keeping nested bullet lists, inline images (scaled to the page using sizes read from the image bytes) and resource or YouTube tags.",
          "The files are zipped with capped concurrency. A bad lesson plan is skipped and reported instead of failing the download.",
        ],
        decisions: ["Single-pass parsing: each document is parsed once, never again per table cell.", "Partial success instead of all-or-nothing: one bad plan never stops the download."],
        tech: ["NestJS", "docx", "JSDOM", "archiver", "Next.js"],
      },
      {
        id: "progress",
        title: "Learning progress, SCORM & content protection",
        scope: "Web + API",
        summary:
          "Implemented learning-progress tracking with resume-from-last-position for video, audio, PDF, PPT and SCORM content. Progress is sent only when the learner crosses a new 10% milestone and is saved when the tab closes, which replaced constant polling and cut API calls sharply. SCORM completion is captured through the standard SCORM API, with a fallback for packages that don't follow it.",
        problem:
          "The LMS needed to know how much of each piece of content a learner had actually finished, and to let them pick up where they left off.",
        built:
          "Resume for video and audio, SCORM completion tracking, a PDF viewer (up to 5× zoom), PPT progress for each role, mark-as-complete rules that depend on the role, a recap step at 100%, and a reusable content-protection hook.",
        flow: [
          "Playback resumes from whichever saved position is further ahead: the browser session's or the server's.",
          "Progress is sent only when the learner crosses a new 10% step, and never again after 100%. This replaced time-based polling.",
          "The position is saved after a 2-second debounce, and again when the tab is hidden or closed.",
          "SCORM courses report completion through the standard SCORM API, with a fallback for packages that don't follow the standard.",
        ],
        decisions: [
          "Refs instead of state for values that change often, like playback time, so the page doesn't re-render constantly.",
          "Stable refs, so listeners, timers and the SCORM hooks always call the latest handler. Each is attached once and removed on unmount.",
          "A reusable React hook that discourages copying of protected content.",
        ],
        tech: ["React hooks", "HTML5 media APIs", "SCORM 1.2 / 2004", "NestJS", "MongoDB"],
      },
      {
        id: "reports",
        title: "Reports & dashboards",
        scope: "Web + API",
        summary:
          "Developed eight role-based reports and summary dashboards on MongoDB aggregation pipelines. Every listing API supports filtering, search, sorting and server-side pagination, and returns rows and totals in a single round trip using $facet. On the frontend, the reports use MUI DataGrid tables with filter panels and Excel export.",
        problem: "Managers at each level needed to see completion, usage and workload across schools without exporting raw data.",
        built:
          "Eight role-based reports covering lesson-plan and assessment completion, resource usage, logins, teacher progress and workload, plus summary dashboard APIs.",
        flow: [
          "Backend: aggregation pipelines ($match, $lookup, $unwind, $group, $facet, $project) with filters, search, sorting and pagination.",
          "Rows and total counts come back in one round trip with $facet. DTOs are validated with class-validator and documented in Swagger.",
          "Frontend: MUI DataGrid tables, filter panels with search, Excel export and breadcrumbs.",
        ],
        decisions: ["Optimised slow aggregations with .lean() reads, field projections and countDocuments for totals."],
        tech: ["MongoDB aggregation", "NestJS", "class-validator", "Swagger", "MUI DataGrid", "xlsx"],
      },
      {
        id: "assessments",
        title: "Assessment system",
        scope: "Web + API",
        summary:
          "Built the assessment module end to end: term-end assessments with rubric-based scoring, regular assessments, reusable blueprints, pre/post tests and per-course scoring rules. Assignments support online and offline submission, feedback and deadline-extension requests. Re-submitting an evaluation updates the existing record instead of creating a duplicate, and new indexes keep the term-end queries fast.",
        problem: "Teachers needed one place to plan, run and score assessments, and the school needed consistent rubrics across classes.",
        built:
          "Term-end assessments in which teachers record observations by student or by parameter and score them against rubrics; regular assessments with criteria and scores; blueprints that can be duplicated; pre/post-test setup for each curriculum level; scoring rules for each course; and assignments with online and offline submission, feedback and deadline-extension requests.",
        flow: [
          "Teachers record observations against rubric parameters, viewed by student or by parameter.",
          "Submitting an evaluation again updates it instead of creating a duplicate.",
          "Teachers and students see separate assignment views.",
        ],
        decisions: ["Added database indexes for the term-end assessment queries."],
        tech: ["Next.js", "MUI", "React Hook Form", "NestJS", "MongoDB", "class-validator"],
      },
      {
        id: "mobile",
        title: "React Native mobile app",
        scope: "Mobile · Expo · current work",
        summary:
          "Bringing teacher assessments to the React Native (Expo) app. I developed the Regular Assessment screens, with filters, rubric options and learner- and parameter-level detail views, and I'm now building Term-End Assessment. The web layouts were redesigned for touch (drawers became modals and tables became lists), and the app reuses the same NestJS APIs as the web.",
        problem: "Teachers record assessments in the classroom, where a phone is easier to use than a laptop.",
        built:
          "Completed the Regular Assessment screens: a list screen, a filter drawer, rubric options, and learner-wise and parameter-wise detail modals. Term-End Assessment, with filters, rubric controls and student and parameter detail views, is in progress.",
        flow: [
          "Adapted the web patterns for mobile: drawers became modals, tables became lists, and controls were made touch-friendly.",
          "The same NestJS APIs are reused, so web and mobile stay consistent.",
          "Tokens are kept in expo-secure-store, and layouts respect the safe area.",
        ],
        tech: ["React Native", "Expo", "Expo Router", "TypeScript", "expo-secure-store"],
      },
    ],
    engineering: [
      {
        title: "Code structure",
        items: [
          "Layered NestJS modules: thin controllers, with the logic in services and repositories that have their own DTOs and error classes",
          "Shared DTOs for pagination, search and sorting, reused by every listing API",
          "Existing services reused instead of copied, so a fix in one place applies everywhere",
        ],
      },
      {
        title: "Frontend performance",
        items: [
          "AbortController cancels stale requests, so an old response can't overwrite newer data",
          "Debounced search and saves; the rich-text editor is loaded only on the client",
          "useMemo, useCallback and refs to cut needless re-renders",
        ],
      },
      {
        title: "Production support & debugging",
        items: [
          "Investigated production issues from the logs, reproduced them, fixed the root cause and shipped the fix",
          "Fixed many production bugs across the web app and the API, including a duplicate API-call bug on the frontend",
          "Structured NestJS logging with timings for each step, to find slow operations from evidence",
          "Specific, descriptive errors, so every failure cause can be told apart in the logs",
        ],
      },
    ],
    modules: [
      {
        title: "User & school management",
        items: [
          "Single and bulk student registration from Excel, with row-level validation and a downloadable error log",
          "Teacher management: creation, bulk upload and download, and onboarding emails",
          "School clusters and cluster users; courses and batches mapped to teachers",
        ],
      },
      {
        title: "Course & programme builder",
        items: [
          "Programmes, levels, skills and certificates",
          "Masters for strands, sub-strands, learning outcomes and tags, with full CRUD",
          "Approval workflow, content freezing, duplicate handling, course codes and thumbnails",
        ],
      },
      {
        title: "Academic calendar",
        items: [
          "Vacation master with an Excel import that checks exact headers and rejects impossible dates such as 31 Feb",
          "Overlap check: two vacations clash only if their dates overlap and they share a school (an indexed range query, then set checks in memory)",
          "Weekly-off master",
        ],
      },
      {
        title: "Access control (RBAC)",
        items: [
          "Permissions and menus for each of seven roles, from super admin to parent",
        ],
      },
      {
        title: "Reference hub & support",
        items: [
          "Role-based browsing and download of reference files from cloud storage, filtered by grade and subject",
          "Support tickets raised from inside the app, with an email confirmation",
        ],
      },
      {
        title: "UI/UX",
        items: ["Multi-language UI (i18next), breadcrumbs, help text and in-app video tutorials", "Mobile sidebar, error dialogs and clear error messages"],
      },
    ],
    stack: [
      { title: "Frontend", items: ["React", "Next.js", "TypeScript", "MUI + DataGrid", "Redux Toolkit", "React Hook Form", "Axios", "i18next"] },
      { title: "Mobile", items: ["React Native", "Expo", "Expo Router"] },
      { title: "Backend", items: ["Node.js", "NestJS", "Express", "Mongoose", "class-validator", "Swagger", "@nestjs/schedule"] },
      { title: "Data", items: ["MongoDB (aggregation, indexing)"] },
      { title: "Cloud", items: ["Cloud Storage (signed URLs)", "Cloud Run Jobs"] },
      { title: "Documents & content", items: ["Puppeteer", "Mammoth", "docx", "JSDOM", "archiver", "xlsx", "SCORM", "HTML5 media"] },
      { title: "Workflow", items: ["Git", "Bitbucket", "Jira", "Postman"] },
    ],
  },

  /* ---------------------------------------------------------------- RIDE-IT */
  {
    id: "ride-it",
    title: "Ride-It",
    context: "Chauffeur car rentals · Varanasi · own product",
    status: "v3 in progress · since Nov 2026",
    image: rideItImage,
    imageAlt: "Ride-It car rental platform landing page",
    frameLabel: "ride-it · customer · operations · chauffeur",
    description:
      "A chauffeur-driven car rental platform for Varanasi. Customers see the full price before they book and send a request. The operations team approves it and assigns a compliant car and a verified chauffeur. The chauffeur runs the trip from the app, through to the final bill. It started as my MCA major project (A+), and I'm now rebuilding it as a production-grade product.",
    role: "Solo · product decisions, design, frontend, backend, testing & deployment",
    features: [
      "Built three apps in one: customer booking, an operations console and a chauffeur app",
      "Prevented double booking with atomic MongoDB slot locks",
      "Audited my own v1 and fixed 12 security issues, each backed by a test",
      "Designed upfront pricing for five trip types with an itemised final bill",
      "Added trip PINs, SOS and document compliance checks for safety",
    ],
    tech: [
      "React",
      "Vite",
      "MUI",
      "TanStack Query",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Socket.IO",
      "Leaflet",
      "zod",
      "JWT",
      "Jest",
      "Playwright",
    ],
    links: {
      github: "https://github.com/shivam1991git/RIDE-IT",
      live: "https://ride-it-aed.vercel.app",
    },
    stats: [
      { value: "3", label: "apps in one: customer, operations and chauffeur" },
      { value: "16", label: "backend feature modules" },
      { value: "~140", label: "automated API tests" },
      { value: "12", label: "security issues fixed and covered by tests" },
      { value: "5", label: "trip types with upfront pricing" },
      { value: "0", label: "known npm vulnerabilities (Nov 2026)" },
    ],
    diagram: {
      users: ["Customer", "Operations (super admin · ops · support)", "Chauffeur"],
      clients: [{ name: "Web app · Vercel", note: "React · Vite · MUI · TanStack Query · Leaflet" }],
      api: { name: "REST API · Express · Render", note: "zod validation · JWT in httpOnly cookies · admin roles · rate limits · helmet" },
      services: [
        { name: "MongoDB Atlas", note: "bookings, slot locks, audit log" },
        { name: "Socket.IO", note: "live notifications" },
        { name: "OpenStreetMap", note: "places & routes, with an offline fallback" },
        { name: "Nodemailer", note: "emails" },
        { name: "Background sweeps", note: "closes requests nobody approved" },
      ],
    },
    caseStudies: [
      {
        id: "slots",
        title: "No double booking: atomic slot locks",
        scope: "Backend · concurrency",
        summary:
          "Guaranteed that a car or chauffeur can never be double-booked, even when two requests arrive at the same moment. Each reservation is a single conditional MongoDB update that adds a time slot only if no active slot overlaps it, and the slot covers the trip, the drive back and a turnaround buffer. Concurrency tests confirm that exactly one of two simultaneous requests succeeds.",
        problem:
          "A check-then-write approach (\"is the car free? then book it\") lets two simultaneous requests both pass the check and both book the same car.",
        built:
          "Every car and chauffeur document holds its booked time slots. Reserving is a single conditional MongoDB update: add this slot only if no active slot overlaps it. If nothing was modified, someone else got there first.",
        flow: [
          "The window covers the trip, any empty drive back and a turnaround buffer.",
          "The car is reserved first, then the chauffeur. If the second step fails, the first is released.",
          "Rescheduling moves the booking's own slot, but only if nothing else overlaps the new window.",
          "Cancelling or rejecting a booking releases its slots with arrayFilters.",
        ],
        decisions: [
          "The lock lives on the resource itself, so there is no separate lock collection to keep in sync.",
          "Partial unique indexes enforce one active ride per customer and one active job per driver.",
          "Every status change is an update filtered by the current status, so a stale screen can't overwrite newer data.",
        ],
        result: "Concurrency tests run two requests at the same moment and assert that exactly one wins.",
        tech: ["MongoDB", "Mongoose", "Jest", "mongodb-memory-server"],
      },
      {
        id: "lifecycle",
        title: "Booking lifecycle & operations console",
        scope: "Full stack · state machine",
        summary:
          "Modelled the booking lifecycle as a state machine, where one transition table defines which actor may move a booking from which state to which. Every change is an atomic update guarded by the current status, so a stale screen can never overwrite newer data. On top of it I built the operations console for approvals, car and chauffeur assignment, rescheduling, payments and cancellations, all recorded in an audit log.",
        problem:
          "A rental passes through customers, admins and chauffeurs. Its status must never make an illegal jump, such as completing a cancelled trip, and every change must be traceable.",
        built:
          "A transition table where each action lists the states it is allowed from, the state it leads to and who may perform it. The ops console covers approve or reject with a reason, assign or swap the car and chauffeur, reschedule, record payments and refunds, and cancel with a refund share.",
        flow: [
          "pending_approval → confirmed → arrived → in_progress → completed, plus rejected and cancelled.",
          "Requests nobody approves before pickup are closed by a background sweep, which also releases the car.",
          "Every step sends notifications over Socket.IO and email, and the audit log records sign-ins, admin changes, transitions and payments.",
          "Three admin roles: super admin, operations and support. Role changes apply immediately, and the last super admin can't be removed.",
        ],
        tech: ["Express", "MongoDB", "Socket.IO", "React", "MUI", "TanStack Query"],
      },
      {
        id: "pricing",
        title: "Pricing, final bill & cancellation policy",
        scope: "Product + backend",
        summary:
          "Designed upfront pricing for five trip types (hourly, full day, airport, outstation one-way and round trip) from a rate card per car class. Each booking stores a snapshot of its rates, and the final bill adds extra km, extra hours, GST, tolls and parking. Payment status is always calculated from the payment records, and refunds follow a configurable tiered cancellation policy.",
        problem: "Customers want a price before they commit. The business needs extras, taxes and refunds handled the same way every time.",
        built:
          "A rate card for each car class (hatchback, sedan, SUV, MUV) and five trip types with their own formulas. At completion, the final bill adds extra km, extra hours after 15 minutes' grace, GST on those extras, and tolls and parking at actual cost.",
        flow: [
          "Each booking stores a snapshot of the rates it was priced with, so later rate changes never alter existing bookings.",
          "Payment status (unpaid, advance paid, paid, refund pending and so on) is always calculated from the payment records, never typed in by hand.",
          "Cancellation: free before confirmation, a full refund more than 24 hours before pickup, 50% between 6 and 24 hours, nothing under 6 hours. The charge never exceeds what the customer has paid.",
          "Customer limits: no overlapping trips, at most 5 pending requests, and pickup between 2 hours and 30 days ahead, all configurable.",
        ],
        tech: ["Node.js", "MongoDB", "zod", "React"],
      },
      {
        id: "security",
        title: "Security audit of my own v1",
        scope: "Security · testing",
        summary:
          "Audited my own v1 the way an attacker would and found 12 issues, two of them critical, such as clients being able to set their own fare. In v2, zod validates every input, fares are recalculated on the server, and sessions use short-lived JWTs in httpOnly cookies with revocation. I also added rate limits, helmet, CSP and ownership checks, and an automated test proves each fix.",
        problem:
          "v1 trusted the client. A request could set its own fare and driver, payment was only cosmetic, and anyone could create the first admin.",
        built: "A v2 that recalculates everything on the server and treats every input as untrusted. Each finding is linked to the test that verifies its fix.",
        flow: [
          "zod strips unknown fields, and fares are recalculated on the server from the route and config.",
          "15-minute access tokens and 7-day refresh tokens in httpOnly cookies, with tokenVersion revocation (sign out everywhere, password change, suspension).",
          "bcrypt with 12 rounds, NoSQL-injection-safe parsing, rate limits per IP and per account, helmet, CSP, and a CORS allowlist with an origin check.",
          "Ownership checks on every booking read and write (IDOR tests). Reset tokens are stored as SHA-256 hashes, can be used once and expire after 30 minutes.",
        ],
        result: "All 12 findings are fixed and verified by tests, and npm audit reports 0 known vulnerabilities in the API and the client.",
        tech: ["zod", "JWT", "bcrypt", "helmet", "express-rate-limit", "Jest", "Supertest"],
      },
      {
        id: "chauffeur",
        title: "Chauffeur app, compliance & trip safety",
        scope: "Full stack",
        summary:
          "Built the chauffeur's trip flow: acknowledge the job, mark arrival, start with the customer's 4-digit PIN and the odometer reading, then complete it with tolls, parking and cash collected to produce the final bill. Only cars with valid documents and chauffeurs with a verified licence and police check can be assigned. Customers get an SOS button that raises an urgent ticket and offers a one-tap call to 112.",
        problem: "Operations needs trips handled correctly on the road, and customers need to feel safe with a chauffeur they have never met.",
        built:
          "The chauffeur flow: acknowledge or decline, mark arrival (from 3 hours before pickup), start with the customer's 4-digit PIN and the odometer reading, then complete with odometer, tolls, parking and cash collected, which produces the final bill.",
        flow: [
          "The PIN is never sent to the chauffeur, and start attempts are limited to 10 per 10 minutes.",
          "SOS opens an urgent ticket and offers one tap to call 112 or text a trusted contact. Chauffeurs can report a breakdown or an accident.",
          "Cars need a valid RC, insurance, permit, fitness and PUC until the trip ends. Chauffeurs need a valid licence and a verified police check. Documents that are about to expire show on the dashboard.",
        ],
        tech: ["React", "Express", "MongoDB", "Socket.IO"],
      },
    ],
    engineering: [
      {
        title: "Code that others can work in",
        items: [
          "Feature modules with the same file names everywhere (.model, .routes, .service): routes validate, services hold the rules",
          "An architecture map with a \"where to find…\" table for every rule",
          "A seed that covers every booking state, plus migration, index and backup scripts",
        ],
      },
      {
        title: "Testing",
        items: [
          "Jest and Supertest against an in-memory MongoDB: concurrency, IDOR, rate-limit and security-header tests",
          "Playwright browser checks",
        ],
      },
      {
        title: "Product delivery",
        items: [
          "Kept Phase 1 focused: instant rides are built but switched off by a flag, and the web app adapts through /api/meta",
          "A fully offline local mode: no maps, AI, Stripe or SMTP needed",
          "Deployed on Vercel (web), Render (API) and MongoDB Atlas",
        ],
      },
    ],
    next: [
      "Phase 2: Switch on instant city rides, which are already built behind a flag (multi-stop rides, Darshan circuits, promo codes, live trip sharing)",
      "Add email and phone verification at sign-up",
      "Test card payments end to end with real Stripe test keys",
      "Accept online UPI payments instead of recording payments by hand",
    ],
  },

  /* ---------------------------------------------------------------- E-COMMERCE */
  {
    id: "ecommerce",
    title: "E-Commerce Store",
    context: "Full-stack storefront · personal project",
    image: ecommerceImage,
    imageAlt: "E-Commerce platform illustration",
    frameLabel: "e-commerce-website",
    description:
      "An online store with a product catalogue, a basket and orders, plus an admin panel for managing products and orders. I built it to learn how a typical commerce backend handles sign-in, roles, caching and abuse protection.",
    role: "Personal project · frontend and backend",
    features: [
      "Built a product catalogue with infinite scroll using React Query",
      "Added a basket, order placement and an admin panel",
      "Implemented access and refresh JWTs with role-based permissions",
      "Added Redis response caching and Redis-backed rate limiting",
    ],
    tech: ["React", "React Query", "Chakra UI", "Formik", "Node.js", "Express.js", "MongoDB", "Redis", "JWT", "Joi"],
    links: { github: "https://github.com/shivam1991git/e-commerce-website" },
    caseStudies: [
      {
        id: "store",
        title: "Storefront, basket & admin panel",
        scope: "Frontend",
        summary:
          "Built a React storefront with an infinitely scrolling product catalogue (React Query), product detail pages, a basket and order placement. Admins get a separate panel to create products and manage orders, and every form is validated with Formik and Yup.",
        problem: "Shoppers need a fast catalogue and a simple checkout, and admins need a protected place to manage products and orders.",
        built:
          "The shopper side has a product list with infinite scroll, product detail pages, a basket and order placement. The admin side lets admins create products and review orders.",
        flow: [
          "React Query loads products page by page as the shopper scrolls, and caches what has already been fetched.",
          "The basket lives in React context, so it stays in sync across every page.",
          "Protected routes keep the profile and admin pages behind sign-in and the admin role.",
        ],
        tech: ["React", "React Query", "Chakra UI", "Formik", "Yup"],
      },
      {
        id: "auth",
        title: "Sign-in, tokens & roles",
        scope: "Backend",
        summary:
          "Implemented sign-in with short-lived access tokens and refresh tokens that the client renews automatically. Role-based permissions (accesscontrol) separate shoppers from admins, so only admins can create products, and request bodies are validated with Joi.",
        problem: "The API must know who is calling and what they are allowed to do, without asking users to sign in again every few minutes.",
        built: "JWT authentication with access and refresh tokens, a role model built on accesscontrol, and Joi validation on every request body.",
        flow: [
          "Signing in returns an access token and a refresh token, and the client requests a new access token when the old one expires.",
          "Roles are defined once: users can read products, and admins inherit that and can also create them.",
          "Passwords are hashed with bcrypt, and invalid input is rejected before it reaches the database.",
        ],
        tech: ["Express", "JWT", "accesscontrol", "bcrypt", "Joi", "MongoDB"],
      },
      {
        id: "cache",
        title: "Caching & abuse protection",
        scope: "Backend",
        summary:
          "Added Redis to the Express API in two roles: product responses are cached for 60 seconds to reduce database load, and a Redis-backed rate limiter protects every endpoint. Errors are returned in one consistent format using Boom.",
        problem: "Popular product pages hit the database on every request, and an open API can be flooded with requests.",
        built: "A Redis response cache for product routes and a rate limiter whose counters live in Redis, so the limit holds across server restarts.",
        flow: [
          "Product responses are served from Redis for 60 seconds before the database is queried again.",
          "Every request passes through the rate limiter, and clients over the limit receive a 429 error.",
          "Boom turns every error into a consistent JSON response.",
        ],
        tech: ["Redis", "express-redis-cache", "express-rate-limit", "Boom"],
      },
    ],
  },
];

/* ================= EXPERIENCE ================= */

export type TimelineEntry = {
  title: string;
  org: string;
  location?: string;
  duration: string;
  current?: boolean;
  stack?: string[];
  badges?: string[];
  highlightsLabel: string;
  highlights: string[];
  detailsLabel: string;
  details: string[];
};

export const experience: TimelineEntry[] = [
  {
    title: "Full Stack Developer",
    org: "Hubblehox",
    location: "On-site",
    duration: "Jan 2025 — Present",
    current: true,
    stack: ["Next.js", "React Native", "TypeScript", "NestJS", "MongoDB", "GCP Cloud Run", "Cloud Storage", "Puppeteer"],
    highlightsLabel: "What I did",
    highlights: [
      "Core developer on a production EdTech LMS used by schools, working across the Next.js web app, the NestJS APIs, Google Cloud jobs and, the React Native app.",
      "Owned major features end to end, from the first requirement to production. The full write-ups are in the LMS case studies under Work.",
      "Handled production support: investigated issues from the logs, reproduced them, fixed the root cause and shipped the fix.",
    ],
    detailsLabel: "How I work there",
    details: [
      "Turn requirements from the product and content teams into API contracts, schemas and screens",
      "Work in Jira sprints with Bitbucket pull requests, and test APIs with Postman before handing them to QA",
    ],
  },
  {
    title: "Associate Web Developer",
    org: "BVG India",
    location: "On-site",
    duration: "Sep 2024 — Jan 2025",
    stack: ["React", "JavaScript", "REST APIs", "MySQL"],
    highlightsLabel: "What I did",
    highlights: [
      "Built responsive pages and reusable React components for production web applications",
      "Connected interfaces to backend REST APIs and fixed UI and performance issues reported by users",
    ],
    detailsLabel: "Responsibilities",
    details: [
      "Turned designs into responsive React screens",
      "Built shared components to keep pages consistent",
      "Integrated backend APIs and handled loading and error states",
      "Found and fixed slow renders and layout bugs",
    ],
  },
];

/* ================= EDUCATION ================= */

export const education: TimelineEntry[] = [
  {
    title: "Master of Computer Applications (MCA)",
    org: "Tezpur University, Assam",
    duration: "2022 — 2024",
    badges: ["CGPA 7.98 / 10", "Major Project: Ride-It (A+)", "Mini Project: Cataract Detection"],
    highlightsLabel: "Key achievements",
    highlights: [
      "A+ Grade in Major Project",
      "Strong academic performance in DBMS, Operating Systems, Algorithms, and Data Mining",
    ],
    detailsLabel: "Details",
    details: [
      "Strengthened foundations in scalable software development, database design, and system architecture",
    ],
  },
  {
    title: "Bachelor of Computer Applications (BCA)",
    org: "Mahatma Gandhi Kashi Vidyapith, Varanasi",
    duration: "2019 — 2022",
    badges: ["First Division · 76.5%"],
    highlightsLabel: "Key achievements",
    highlights: ["Topper of the college"],
    detailsLabel: "Details",
    details: [
      "Studied Programming, Data Structures, DBMS, Software Engineering, Computer Networks, Operating Systems, E-Commerce, and Web Development",
      "Developed multiple academic projects focused on software development and database applications",
      "Built strong programming foundations using C, C++, Java, and Database Systems",
    ],
  },
];

/* ================= LEARNING ================= */

export type LearningStatus = "In progress" | "Completed" | "Self-taught";

export type LearningItem = {
  title: string;
  status: LearningStatus;
  text: string;
  topics: string[];
};

export const learning: LearningItem[] = [
  {
    title: "System Design",
    status: "In progress",
    text: "Learning how to design scalable, reliable systems — the architecture decisions behind applications that keep working as traffic and data grow.",
    topics: ["Scalability", "Architecture", "Trade-offs"],
  },
  {
    title: "PostgreSQL",
    status: "Completed",
    text: "Learned PostgreSQL through self-study, adding a second relational database alongside the MySQL I used at BVG India and the MongoDB I use in production at Hubblehox.",
    topics: ["PostgreSQL", "SQL"],
  },
  {
    title: "AWS",
    status: "Self-taught",
    text: "Learned core AWS services on my own with hands-on practice — compute, storage, access control and keeping applications available under load.",
    topics: ["EC2", "S3", "IAM", "Load Balancing", "Auto Scaling"],
  },
];

/* ================= HOW I WORK ================= */

/** What I can take on, depending on who is reading. */
export const offers = [
  {
    title: "Join your team",
    audience: "For companies hiring",
    text: "Full-stack, frontend, backend or React Native roles. I pick up an existing codebase quickly and ship features that hold up in production.",
    points: ["Own features from the API to the UI", "Production debugging from logs", "Clear pull requests and documented APIs"],
  },
  {
    title: "Build your product",
    audience: "For founders & freelance clients",
    text: "An MVP or internal tool built end to end: web app, mobile app, API, database, admin console and deployment.",
    points: ["Customer app plus an operations or admin console", "Auth, roles, notifications, payments and audit log", "Tested and deployed, with docs to hand over"],
  },
  {
    title: "Own a module end to end",
    audience: "For teams that need an owner",
    text: "Give me a problem, not just a ticket. I'll scope it, design the data and APIs, plan the work, build it and support it after launch.",
    points: ["Requirements → API contract → schema → UI", "Designed for failure, scale and re-runs", "Stays with it after release"],
  },
];

/** Principles, each backed by something I actually built. */
export const principles = [
  {
    title: "I own it end to end",
    text: "I follow a feature from the first requirement to production and keep supporting it after release.",
    proof: "LMS bulk upload: upload screen → signed-URL upload → validation API → Cloud Run Job → status and error-log endpoints.",
  },
  {
    title: "I debug from evidence",
    text: "When something breaks in production, I start from the logs, reproduce the problem, fix the root cause, and make the next failure easier to read.",
    proof: "Step timings found the slow step in PDF generation. Descriptive errors made failures easy to tell apart. I fixed a duplicate API-call bug.",
  },
  {
    title: "I design for failure",
    text: "Real data is messy. I validate before writing anything, let one bad item fail on its own, and make re-runs safe.",
    proof: "Partial success with the failed IDs listed, content-hash dedup, conditional cloud writes, and cleanup that always runs.",
  },
  {
    title: "I make it fast where users wait",
    text: "I find the expensive step and remove it, instead of adding more servers.",
    proof: "O(1) in-memory lookups instead of a DB call per field, a shared Chromium tab pool, and progress saved at 10% steps instead of polling.",
  },
  {
    title: "I think like the product owner",
    text: "I ask who uses it and which rules the business needs, then enforce those rules on the server.",
    proof: "Ride-It: upfront pricing, a refund policy with tiers, compliance checks on cars and chauffeurs, and admin roles with an audit log.",
  },
  {
    title: "I make the team faster",
    text: "I write code that others can pick up: clear layers, shared DTOs, documented APIs and reused services.",
    proof: "Swagger-documented NestJS APIs shared by the web and mobile apps. Ride-It has an architecture map and an automated test suite.",
  },
];

/* ================= DERIVED ================= */

const normalize = (name: string) => name.toLowerCase().replace(/\.js$/, "").replace(/[^a-z0-9]/g, "");

/** Where a technology was actually used — derived from the projects and roles above. */
export function usedIn(skill: string): string[] {
  const key = normalize(skill);
  const places = [
    ...projects.filter((p) => p.tech.some((t) => normalize(t) === key)).map((p) => p.title),
    ...experience.filter((e) => e.stack?.some((t) => normalize(t) === key)).map((e) => e.org),
  ];
  return [...new Set(places)];
}
