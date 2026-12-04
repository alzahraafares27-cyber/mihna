
import type { TechCategory, LocalizedText } from "./types";

export type CategoryDefinition = {
  id: TechCategory;
  name: LocalizedText;
  description: LocalizedText;
};

export const TECH_CATEGORIES: CategoryDefinition[] = [
  {
    id: "programming_fundamentals",
    name: { ar: "أساسيات البرمجة", en: "Programming Fundamentals" },
    description: {
      ar: "المفاهيم الأساسية للبرمجة وهياكل البيانات والخوارزميات.",
      en: "Core programming concepts, data structures, and algorithms.",
    },
  },
  {
    id: "frontend",
    name: { ar: "تطوير الواجهات الأمامية", en: "Frontend Development" },
    description: {
      ar: "بناء واجهات الويب وتجارب المستخدم التفاعلية.",
      en: "Building web interfaces and interactive user experiences.",
    },
  },
  {
    id: "backend",
    name: { ar: "تطوير الواجهات الخلفية", en: "Backend Development" },
    description: {
      ar: "بناء الخوادم وواجهات البرمجة ومنطق التطبيقات.",
      en: "Building servers, APIs, and application logic.",
    },
  },
  {
    id: "fullstack",
    name: { ar: "تطوير التطبيقات المتكاملة", en: "Full-Stack Development" },
    description: {
      ar: "الجمع بين تطوير الواجهات الأمامية والخلفية.",
      en: "Combining frontend and backend development.",
    },
  },
  {
    id: "mobile",
    name: { ar: "تطوير تطبيقات الجوال", en: "Mobile Development" },
    description: {
      ar: "تطوير تطبيقات الهواتف لأنظمة Android وiOS.",
      en: "Developing applications for Android and iOS.",
    },
  },
  {
    id: "database",
    name: { ar: "قواعد البيانات", en: "Database Engineering" },
    description: {
      ar: "تصميم قواعد البيانات وإدارتها والاستعلام عنها.",
      en: "Designing, managing, and querying databases.",
    },
  },
  {
    id: "data_science",
    name: { ar: "علم وتحليل البيانات", en: "Data Science and Analytics" },
    description: {
      ar: "تحليل البيانات واستخلاص الأنماط والمعلومات منها.",
      en: "Analyzing data and extracting useful insights.",
    },
  },
  {
    id: "artificial_intelligence",
    name: { ar: "الذكاء الاصطناعي", en: "Artificial Intelligence" },
    description: {
      ar: "بناء الأنظمة الذكية ومعالجة اللغة والرؤية الحاسوبية.",
      en: "Building intelligent systems, NLP, and computer vision applications.",
    },
  },
  {
    id: "machine_learning",
    name: { ar: "تعلم الآلة والتعلم العميق", en: "Machine Learning and Deep Learning" },
    description: {
      ar: "تطوير النماذج التي تتعلم من البيانات وتُحسّن أداءها.",
      en: "Developing models that learn from data and improve their performance.",
    },
  },
  {
    id: "cybersecurity",
    name: { ar: "الأمن السيبراني", en: "Cybersecurity" },
    description: {
      ar: "حماية الأنظمة والشبكات والتطبيقات والبيانات.",
      en: "Protecting systems, networks, applications, and data.",
    },
  },
  {
    id: "devops",
    name: { ar: "DevOps وهندسة التشغيل", en: "DevOps Engineering" },
    description: {
      ar: "أتمتة البناء والاختبار والنشر وإدارة بيئات التشغيل.",
      en: "Automating software delivery, testing, deployment, and operations.",
    },
  },
  {
    id: "cloud",
    name: { ar: "الحوسبة السحابية", en: "Cloud Computing" },
    description: {
      ar: "تصميم وتشغيل البنية التحتية والخدمات السحابية.",
      en: "Designing and operating cloud infrastructure and services.",
    },
  },
  {
    id: "testing",
    name: { ar: "اختبار البرمجيات وضمان الجودة", en: "Software Testing and QA" },
    description: {
      ar: "التحقق من جودة البرمجيات واكتشاف العيوب.",
      en: "Verifying software quality and identifying defects.",
    },
  },
  {
    id: "software_engineering",
    name: { ar: "هندسة البرمجيات", en: "Software Engineering" },
    description: {
      ar: "تصميم البرمجيات وبناؤها وصيانتها وفق ممارسات هندسية.",
      en: "Designing, building, and maintaining software using engineering practices.",
    },
  },
  {
    id: "ui_ux",
    name: { ar: "تصميم واجهة وتجربة المستخدم", en: "UI/UX Design" },
    description: {
      ar: "تصميم الواجهات وتحسين سهولة الاستخدام وتجربة المستخدم.",
      en: "Designing interfaces and improving usability and user experience.",
    },
  },
  {
    id: "other",
    name: { ar: "تخصصات تقنية أخرى", en: "Other Technology Fields" },
    description: {
      ar: "مجالات تقنية لا تندرج بوضوح ضمن التصنيفات السابقة.",
      en: "Technology fields that do not fit the other categories.",
    },
  },
];

export const TECH_CATEGORIES_BY_ID = new Map(
  TECH_CATEGORIES.map((category) => [category.id, category])
);
