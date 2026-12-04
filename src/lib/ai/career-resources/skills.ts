
import type { TechCategory, LocalizedText } from "./types";

export type SkillDefinition = {
  id: string;
  name: LocalizedText;
  category: TechCategory;
  relatedSkills?: string[];
};

export const SKILLS: SkillDefinition[] = [
  // Programming fundamentals
  { id: "programming-fundamentals", name: { ar: "أساسيات البرمجة", en: "Programming Fundamentals" }, category: "programming_fundamentals" },
  { id: "data-structures", name: { ar: "هياكل البيانات", en: "Data Structures" }, category: "programming_fundamentals" },
  { id: "algorithms", name: { ar: "الخوارزميات", en: "Algorithms" }, category: "programming_fundamentals" },
  { id: "oop", name: { ar: "البرمجة كائنية التوجه", en: "Object-Oriented Programming" }, category: "programming_fundamentals" },

  // Programming languages
  { id: "javascript", name: { ar: "جافاسكريبت", en: "JavaScript" }, category: "programming_fundamentals" },
  { id: "typescript", name: { ar: "تايب سكريبت", en: "TypeScript" }, category: "programming_fundamentals", relatedSkills: ["javascript"] },
  { id: "python", name: { ar: "بايثون", en: "Python" }, category: "programming_fundamentals" },
  { id: "java", name: { ar: "جافا", en: "Java" }, category: "programming_fundamentals" },
  { id: "c", name: { ar: "لغة C", en: "C" }, category: "programming_fundamentals" },
  { id: "cpp", name: { ar: "سي بلس بلس", en: "C++" }, category: "programming_fundamentals" },
  { id: "csharp", name: { ar: "سي شارب", en: "C#" }, category: "programming_fundamentals" },
  { id: "go", name: { ar: "جو", en: "Go" }, category: "programming_fundamentals" },
  { id: "rust", name: { ar: "رست", en: "Rust" }, category: "programming_fundamentals" },
  { id: "php", name: { ar: "بي إتش بي", en: "PHP" }, category: "programming_fundamentals" },
  { id: "ruby", name: { ar: "روبي", en: "Ruby" }, category: "programming_fundamentals" },
  { id: "kotlin", name: { ar: "كوتلن", en: "Kotlin" }, category: "mobile" },
  { id: "swift", name: { ar: "سويفت", en: "Swift" }, category: "mobile" },
  { id: "dart", name: { ar: "دارت", en: "Dart" }, category: "mobile" },

  // Frontend
  { id: "html", name: { ar: "إتش تي إم إل", en: "HTML" }, category: "frontend" },
  { id: "css", name: { ar: "سي إس إس", en: "CSS" }, category: "frontend" },
  { id: "sass", name: { ar: "ساس", en: "Sass" }, category: "frontend" },
  { id: "tailwind-css", name: { ar: "تايلويند سي إس إس", en: "Tailwind CSS" }, category: "frontend" },
  { id: "react", name: { ar: "رياكت", en: "React" }, category: "frontend" },
  { id: "nextjs", name: { ar: "نيكست جي إس", en: "Next.js" }, category: "frontend" },
  { id: "vue", name: { ar: "فيو", en: "Vue.js" }, category: "frontend" },
  { id: "nuxt", name: { ar: "نوكت", en: "Nuxt" }, category: "frontend" },
  { id: "angular", name: { ar: "أنجولار", en: "Angular" }, category: "frontend" },
  { id: "svelte", name: { ar: "سفيلت", en: "Svelte" }, category: "frontend" },

  // Backend
  { id: "nodejs", name: { ar: "نود جي إس", en: "Node.js" }, category: "backend" },
  { id: "express", name: { ar: "إكسبريس", en: "Express.js" }, category: "backend" },
  { id: "nestjs", name: { ar: "نيست جي إس", en: "NestJS" }, category: "backend" },
  { id: "django", name: { ar: "جانغو", en: "Django" }, category: "backend" },
  { id: "flask", name: { ar: "فلاسك", en: "Flask" }, category: "backend" },
  { id: "fastapi", name: { ar: "فاست إيه بي آي", en: "FastAPI" }, category: "backend" },
  { id: "laravel", name: { ar: "لارافيل", en: "Laravel" }, category: "backend" },
  { id: "spring-boot", name: { ar: "سبرينغ بوت", en: "Spring Boot" }, category: "backend" },
  { id: "aspnet", name: { ar: "إيه إس بي دوت نت", en: "ASP.NET" }, category: "backend" },
  { id: "rest-api", name: { ar: "واجهات برمجة التطبيقات REST", en: "REST API" }, category: "backend" },
  { id: "graphql", name: { ar: "جراف كيو إل", en: "GraphQL" }, category: "backend" },
  { id: "microservices", name: { ar: "الخدمات المصغرة", en: "Microservices" }, category: "backend" },

  // Databases
  { id: "sql", name: { ar: "إس كيو إل", en: "SQL" }, category: "database" },
  { id: "postgresql", name: { ar: "بوستجر إس كيو إل", en: "PostgreSQL" }, category: "database" },
  { id: "mysql", name: { ar: "ماي إس كيو إل", en: "MySQL" }, category: "database" },
  { id: "sqlite", name: { ar: "إس كيو لايت", en: "SQLite" }, category: "database" },
  { id: "mongodb", name: { ar: "مونجو دي بي", en: "MongoDB" }, category: "database" },
  { id: "redis", name: { ar: "ريديس", en: "Redis" }, category: "database" },
  { id: "firebase", name: { ar: "فايربيس", en: "Firebase" }, category: "database" },
  { id: "supabase", name: { ar: "سوبابيس", en: "Supabase" }, category: "database" },
  { id: "prisma", name: { ar: "بريزما", en: "Prisma ORM" }, category: "database" },

  // Mobile
  { id: "flutter", name: { ar: "فلاتر", en: "Flutter" }, category: "mobile" },
  { id: "react-native", name: { ar: "رياكت نيتف", en: "React Native" }, category: "mobile" },
  { id: "android", name: { ar: "تطوير أندرويد", en: "Android Development" }, category: "mobile" },
  { id: "ios", name: { ar: "تطوير آي أو إس", en: "iOS Development" }, category: "mobile" },

  // Data and AI
  { id: "data-analysis", name: { ar: "تحليل البيانات", en: "Data Analysis" }, category: "data_science" },
  { id: "statistics", name: { ar: "الإحصاء", en: "Statistics" }, category: "data_science" },
  { id: "pandas", name: { ar: "باندا", en: "Pandas" }, category: "data_science" },
  { id: "numpy", name: { ar: "نَمباي", en: "NumPy" }, category: "data_science" },
  { id: "power-bi", name: { ar: "باور بي آي", en: "Power BI" }, category: "data_science" },
  { id: "tableau", name: { ar: "تابلو", en: "Tableau" }, category: "data_science" },
  { id: "machine-learning", name: { ar: "تعلم الآلة", en: "Machine Learning" }, category: "machine_learning" },
  { id: "deep-learning", name: { ar: "التعلم العميق", en: "Deep Learning" }, category: "machine_learning" },
  { id: "tensorflow", name: { ar: "تنسر فلو", en: "TensorFlow" }, category: "machine_learning" },
  { id: "pytorch", name: { ar: "باي تورش", en: "PyTorch" }, category: "machine_learning" },
  { id: "nlp", name: { ar: "معالجة اللغات الطبيعية", en: "Natural Language Processing" }, category: "artificial_intelligence" },
  { id: "computer-vision", name: { ar: "الرؤية الحاسوبية", en: "Computer Vision" }, category: "artificial_intelligence" },
  { id: "generative-ai", name: { ar: "الذكاء الاصطناعي التوليدي", en: "Generative AI" }, category: "artificial_intelligence" },

  // DevOps and cloud
  { id: "git", name: { ar: "جيت", en: "Git" }, category: "devops" },
  { id: "github", name: { ar: "جيت هب", en: "GitHub" }, category: "devops" },
  { id: "linux", name: { ar: "لينكس", en: "Linux" }, category: "devops" },
  { id: "bash", name: { ar: "باش", en: "Bash" }, category: "devops" },
  { id: "docker", name: { ar: "دوكر", en: "Docker" }, category: "devops" },
  { id: "kubernetes", name: { ar: "كوبرنيتس", en: "Kubernetes" }, category: "devops" },
  { id: "ci-cd", name: { ar: "التكامل والتسليم المستمران", en: "CI/CD" }, category: "devops" },
  { id: "aws", name: { ar: "أمازون ويب سيرفيسز", en: "AWS" }, category: "cloud" },
  { id: "azure", name: { ar: "مايكروسوفت أزور", en: "Microsoft Azure" }, category: "cloud" },
  { id: "google-cloud", name: { ar: "جوجل كلاود", en: "Google Cloud" }, category: "cloud" },
  { id: "terraform", name: { ar: "تيرافورم", en: "Terraform" }, category: "cloud" },

  // Testing
  { id: "software-testing", name: { ar: "اختبار البرمجيات", en: "Software Testing" }, category: "testing" },
  { id: "jest", name: { ar: "جست", en: "Jest" }, category: "testing" },
  { id: "pytest", name: { ar: "باي تست", en: "Pytest" }, category: "testing" },
  { id: "cypress", name: { ar: "سايبرس", en: "Cypress" }, category: "testing" },
  { id: "playwright", name: { ar: "بلاي رايت", en: "Playwright" }, category: "testing" },

  // Cybersecurity
  { id: "cybersecurity", name: { ar: "الأمن السيبراني", en: "Cybersecurity" }, category: "cybersecurity" },
  { id: "network-security", name: { ar: "أمن الشبكات", en: "Network Security" }, category: "cybersecurity" },
  { id: "owasp", name: { ar: "معايير أواسب", en: "OWASP" }, category: "cybersecurity" },

  // Design and engineering
  { id: "ui-design", name: { ar: "تصميم واجهات المستخدم", en: "UI Design" }, category: "ui_ux" },
  { id: "ux-design", name: { ar: "تجربة المستخدم", en: "UX Design" }, category: "ui_ux" },
  { id: "figma", name: { ar: "فيجما", en: "Figma" }, category: "ui_ux" },
  { id: "software-architecture", name: { ar: "معمارية البرمجيات", en: "Software Architecture" }, category: "software_engineering" },
  { id: "clean-code", name: { ar: "الكود النظيف", en: "Clean Code" }, category: "software_engineering" },
  { id: "design-patterns", name: { ar: "أنماط التصميم البرمجي", en: "Design Patterns" }, category: "software_engineering" },
];

export const SKILLS_BY_ID = new Map(
  SKILLS.map((skill) => [skill.id, skill])
);
