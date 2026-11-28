/**
 * Public URL of the deployed site, used for canonical URLs, Open Graph,
 * the sitemap and robots.txt. Set NEXT_PUBLIC_SITE_URL in production
 * (e.g. https://swasti.dev). Falls back to the Vercel production URL,
 * then to localhost for local development.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_CONFIG = {
  title: "Swasti | AI/ML Engineer & Data Scientist",
  shortName: "Swasti",
  description:
    "Portfolio of Swasti, an AI/ML Engineer and Data Scientist specializing in machine learning, deep learning, NLP, and data engineering.",
  keywords: [
    "AI Engineer",
    "ML Engineer",
    "Machine Learning",
    "Data Scientist",
    "Deep Learning",
    "NLP",
    "Data Engineering",
    "Python",
    "PyTorch",
    "TensorFlow",
    "Portfolio",
  ],
  themeColor: "#000000",
  locale: "en_US",
};

export const PERSONAL_INFO = {
  name: "Swasti",
  title: "AI/ML Engineer & Data Scientist",
  email: "swasti@example.com",
  location: "Bhubaneswar, Odisha",
  tagline: "Building intelligent systems with data and modern AI technologies",
  resume: "/resume.pdf",
  bio: [
    "I'm a passionate AI/ML engineer focused on building scalable, impactful data-driven solutions that solve real-world problems.",
    "My expertise spans machine learning, deep learning, NLP, and data engineering using Python, TensorFlow, PyTorch, and cloud platforms.",
    "When I'm not training models, I explore emerging AI research, contribute to open-source projects, and mentor aspiring data scientists.",
  ],
};

export const SOCIAL_LINKS = {
  github: "https://github.com",
  linkedin: "https://linkedin.com",
  twitter: "https://twitter.com",
};

export const STATS = [
  { label: "Years Experience", value: "2+" },
  { label: "ML Projects", value: "20+" },
  { label: "Tools & Frameworks", value: "15+" },
  { label: "Model Accuracy", value: "90%+" },
];

export const ABOUT_STATS = [
  { label: "Research Papers Read", value: "50+" },
  { label: "Code Commits", value: "1K+" },
  { label: "GitHub Stars", value: "100+" },
];

export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];
