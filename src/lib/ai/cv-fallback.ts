
import {
  parsedCVSchema,
  type ParsedCV,
} from "./matching";

const TECH_SKILLS = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C#",
  "C++",
  "PHP",
  "Ruby",
  "Go",
  "Rust",
  "Kotlin",
  "Swift",
  "Dart",
  "SQL",
  "HTML",
  "CSS",
  "React",
  "Next.js",
  "Vue.js",
  "Angular",
  "Node.js",
  "Express.js",
  "NestJS",
  "FastAPI",
  "Django",
  "Flask",
  "Laravel",
  "Spring Boot",
  "ASP.NET",
  "REST API",
  "GraphQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "SQLite",
  "SQLAlchemy",
  "Prisma",
  "Docker",
  "Kubernetes",
  "Git",
  "GitHub",
  "GitHub Actions",
  "Linux",
  "Bash",
  "AWS",
  "Azure",
  "Google Cloud",
  "Firebase",
  "Supabase",
  "Pytest",
  "Jest",
  "Cypress",
  "Playwright",
  "OpenAPI",
  "Figma",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
];

const KNOWN_TITLES = [
  "Back-End Developer",
  "Frontend Developer",
  "Front-End Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Full-Stack Developer",
  "Software Engineer",
  "Software Developer",
  "Mobile Developer",
  "Web Developer",
  "DevOps Engineer",
  "Data Analyst",
  "Data Scientist",
  "AI Engineer",
  "Machine Learning Engineer",
  "Cybersecurity Engineer",
  "مطور برمجيات",
  "مطور ويب",
  "مطور تطبيقات",
  "مطور واجهات أمامية",
  "مطور واجهات خلفية",
  "مهندس برمجيات",
  "محلل بيانات",
  "مهندس بيانات",
];

function normalizeDigits(text: string): string {
  return text.replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

    const arabicIndex = arabicDigits.indexOf(digit);
    if (arabicIndex !== -1) return String(arabicIndex);

    const persianIndex = persianDigits.indexOf(digit);
    if (persianIndex !== -1) return String(persianIndex);

    return digit;
  });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsExactTerm(text: string, term: string): boolean {
  const pattern = new RegExp(
    `(^|[^A-Za-z0-9])${escapeRegex(term)}(?=$|[^A-Za-z0-9])`,
    "i"
  );

  return pattern.test(text);
}

function extractEmail(text: string): string | undefined {
  const match = text.match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );

  return match?.[0];
}

function extractPhone(text: string): string | undefined {
  const normalized = normalizeDigits(text);

  const matches = normalized.match(
    /(?:\+?\d[\d\s().-]{7,}\d)/g
  );

  if (!matches) return undefined;

  const valid = matches.find((candidate) => {
    const digits = candidate.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  });

  return valid?.trim();
}

function extractSkills(text: string): string[] {
  return TECH_SKILLS.filter((skill) =>
    containsExactTerm(text, skill)
  );
}

function extractTitle(text: string): string | undefined {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines.slice(0, 25)) {
    const title = KNOWN_TITLES.find((candidate) =>
      containsExactTerm(line, candidate)
    );

    if (title) return title;
  }

  return undefined;
}

function extractExperienceYears(
  text: string
): number | undefined {
  const normalized = normalizeDigits(text);

  const patterns = [
    /(\d{1,2})\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/i,
    /experience\s*(?:of)?\s*(\d{1,2})\s*\+?\s*(?:years?|yrs?)/i,
    /خبرة\s*(?:لا تقل عن)?\s*(\d{1,2})\s*(?:سنة|سنوات|عام|أعوام)/,
    /(\d{1,2})\s*(?:سنة|سنوات|عام|أعوام)\s*(?:من\s*)?الخبرة/,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);

    if (match) {
      const years = Number(match[1]);

      if (Number.isInteger(years) && years >= 0 && years <= 60) {
        return years;
      }
    }
  }

  return undefined;
}

export function parseCvWithFallback(
  cvText: string
): ParsedCV {
  if (!cvText || cvText.trim().length < 30) {
    throw new Error("CV text is empty or too short.");
  }

  const text = normalizeDigits(cvText);
  const skills = extractSkills(text);
  const title = extractTitle(text);
  const experienceYears = extractExperienceYears(text);

  const result = {
    email: extractEmail(text),
    phone: extractPhone(text),
    title,
    skills,
    experienceYears,

    experience: [],
    education: [],
    languages: [],
    certifications: [],
    specialization: [],
    projects: [],
    skillEvidence: [],

    informationStatus: {
      skills: skills.length > 0 ? "FOUND" : "UNCERTAIN",
      experience:
        experienceYears !== undefined ? "FOUND" : "UNCERTAIN",
      projects: "UNCERTAIN",
      specialization: title ? "FOUND" : "UNCERTAIN",
      education: "UNCERTAIN",
      certifications: "UNCERTAIN",
      languages: "UNCERTAIN",
    },
  };

  const validation = parsedCVSchema.safeParse(result);

  if (!validation.success) {
    console.error(
      "[cv-fallback] Invalid fallback result:",
      validation.error.issues
    );

    throw new Error("Fallback CV parsing produced invalid data.");
  }

  return validation.data;
}
