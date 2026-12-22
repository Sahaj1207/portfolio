/**
 * Experience, education and recognition, as shown in "Where I've been".
 * Everything here is confirmed by Sahaj; the internship is shown without dates on purpose.
 */

export type Entry = { kicker: string; title: string; place: string; detail?: string; href?: string };

export const experience: Entry[] = [
  {
    kicker: "Internship",
    title: "Intern",
    place: "Antmark",
    detail: "Built PIE, an offline PDF and photo editor on a shared C++ engine, and PhotoProof, an offline inspection-report app.",
    href: "#work",
  },
];

/** Merged pull requests to other people's projects. */
export const openSource: Entry[] = [
  {
    kicker: "Merged · Dec 2026",
    title: "databrickslabs/dqx",
    place: "Databricks Labs' data-quality framework",
    detail: "Length limits from data contracts are now validated before they reach the generated SQL.",
    href: "https://github.com/databrickslabs/dqx/pull/1846",
  },
  {
    kicker: "Merged · Dec 2026",
    title: "SANTHAN-KUMAR/kllm",
    place: "Runs open models on free Kaggle GPUs",
    detail: "Added machine-readable status output that can't leak keys or tunnel addresses.",
    href: "https://github.com/SANTHAN-KUMAR/kllm/pull/19",
  },
  { kicker: "Contributor", title: "Social Winter of Code 2027", place: "Open-source program" },
];

export const education: Entry[] = [
  {
    kicker: "2025 – 2029 · 2nd year",
    title: "B.Tech, Artificial Intelligence & Data Science",
    place: "Sanjay Ghodawat University, Kolhapur",
    detail: "CGPA 8.42",
  },
];

export const recognition: Entry[] = [
  {
    kicker: "Top 500 finalist · team of 3",
    title: "Scaler x Wispr Flow: India Runs on Voice",
    place: "Arzi",
    detail: "Selected for the in-person grand finale on 13 December 2026.",
    href: "/work/arzi",
  },
  {
    kicker: "Finalist · team of 3",
    title: "Makers Conclave 2026",
    place: "NIAT",
    detail: "Presented a low-cost water monitoring and management system, with Wi-Fi sensors that gather every reading in one place.",
  },
  { kicker: "Built", title: "Razorpay AI Buildathon 2026", place: "VERITY", href: "/work/verity" },
  { kicker: "Built", title: "PayPal AI Hackathon 2026", place: "Crumb", href: "/work/crumb" },
  { kicker: "Built", title: "Atlassian Codegeist 2026", place: "Decision Guard", href: "/work/decision-guard" },
  { kicker: "Built", title: "Reddit Game of the Day", place: "Not On The List", href: "/work/not-on-the-list" },
  { kicker: "Built", title: "Meta Global AI Developer Hackathon", place: "MotherTongue Books", href: "/work/mothertongue-books" },
  { kicker: "Participant", title: "Smart India Hackathon 2025", place: "University round, SGU" },
];

/**
 * Skills by area, each with where it's been used: project slugs (linked to their case
 * studies), or "this site" / "coursework" where that's the honest answer.
 */
export type Skill = { name: string; used: string[] };
export type SkillArea = { id: string; area: string; mark: string; tint: [string, string]; items: Skill[] };

const SITE = "this site";
const COURSE = "coursework";

export const skillAreas: SkillArea[] = [
  {
    id: "ai",
    area: "Generative AI",
    mark: "AI",
    tint: ["#7c5cff", "#c56bff"],
    items: [
      { name: "LLM applications", used: ["harika", "arzi", "crumb", "mothertongue-books"] },
      { name: "Multi-agent pipelines", used: ["mothertongue-books"] },
      { name: "Prompt engineering", used: ["mothertongue-books", "crumb", "harika"] },
      { name: "Tool calling & MCP", used: ["crumb", "harika", "decision-guard"] },
      { name: "Embeddings & semantic search", used: ["harika"] },
      { name: "Vision models", used: ["crumb", "mothertongue-books"] },
      { name: "Gemini", used: ["crumb", "verity"] },
      { name: "Groq / Ollama", used: ["harika"] },
      { name: "Speech (TTS, STT)", used: ["arzi", "mothertongue-books", "harika"] },
    ],
  },
  {
    id: "ml",
    area: "Machine learning",
    mark: "ML",
    tint: ["#00b4e0", "#3a7bff"],
    items: ["scikit-learn", "XGBoost", "SHAP", "pandas", "NumPy", "MLflow", "Time-series forecasting", "Streamlit"].map((name) => ({
      name,
      used: ["vayucast"],
    })),
  },
  {
    id: "backend",
    area: "Backend & data",
    mark: "API",
    tint: ["#17a36b", "#00c2a8"],
    items: [
      { name: "Python", used: ["harika", "vayucast", "verity", "mothertongue-books"] },
      { name: "Node.js & Express", used: ["arzi", "unstack"] },
      { name: "FastAPI", used: ["harika", "vayucast", "verity"] },
      { name: "Pydantic", used: ["harika"] },
      { name: "SQL & PostgreSQL", used: ["crumb"] },
      { name: "SQLite", used: ["arzi"] },
      { name: "Redis", used: ["not-on-the-list"] },
      { name: "Supabase", used: ["mothertongue-books"] },
      { name: "REST APIs", used: ["harika", "vayucast", "verity", "crumb"] },
      { name: "Webhooks", used: ["crumb"] },
    ],
  },
  {
    id: "mobile",
    area: "Mobile",
    mark: "APP",
    tint: ["#ff7a59", "#ff4f8b"],
    items: [
      { name: "React Native", used: ["pie", "photoproof"] },
      { name: "Expo", used: ["photoproof"] },
      { name: "C++ (PDFium)", used: ["pie"] },
      { name: "Kotlin", used: ["pie"] },
    ],
  },
  {
    id: "desktop",
    area: "Desktop",
    mark: "OS",
    tint: ["#3b4a6b", "#1f2a44"],
    items: [
      { name: "Rust", used: ["float"] },
      { name: "Tauri", used: ["float", "harika"] },
      { name: "ONNX Runtime", used: ["harika"] },
      { name: "Windows UI Automation", used: ["harika"] },
    ],
  },
  {
    id: "web",
    area: "Web & graphics",
    mark: "WEB",
    tint: ["#f2a93b", "#ff6b3d"],
    items: [
      { name: "TypeScript", used: ["float", "crumb", "pie", "not-on-the-list", SITE] },
      { name: "React", used: ["float", "arzi", "harika", "not-on-the-list"] },
      { name: "Three.js", used: ["unstack"] },
      { name: "Next.js", used: ["crumb", SITE] },
      { name: "WebGL / GLSL", used: [SITE] },
      { name: "Web Audio", used: [SITE] },
    ],
  },
  {
    id: "tools",
    area: "Tools",
    mark: "CLI",
    tint: ["#5b6475", "#2e3442"],
    items: [
      { name: "Git & GitHub", used: [SITE] },
      { name: "GitHub Actions", used: ["vayucast"] },
      { name: "Docker", used: ["vayucast", "arzi"] },
      { name: "Vercel", used: ["crumb", SITE] },
      { name: "pytest", used: ["verity", "vayucast"] },
      { name: "Jest", used: ["pie"] },
    ],
  },
  {
    id: "cs",
    area: "Foundations",
    mark: "CS",
    tint: ["#9aa3b5", "#5d6577"],
    items: [
      { name: "Data structures & algorithms", used: [COURSE] },
      { name: "C++ programming", used: [COURSE, "pie"] },
      { name: "Database systems (SQL, MongoDB)", used: [COURSE, "crumb", "arzi"] },
      { name: "Web application development", used: [COURSE, SITE] },
      { name: "Server-side engineering", used: [COURSE, "arzi"] },
      { name: "Building LLM applications · grade A+", used: [COURSE, "harika"] },
      { name: "Introduction to generative AI · grade O", used: [COURSE] },
      { name: "Mathematics for computer science", used: [COURSE] },
    ],
  },
];
