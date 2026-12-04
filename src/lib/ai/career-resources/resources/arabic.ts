
import type { CareerLearningResource } from "../types";

const RESOURCE_DATE = "2026-12-01";

export const ARABIC_RESOURCES: CareerLearningResource[] = [
  {
    id: "arabic-hsoub-programming-learning",
    title: {
      ar: "تعلم البرمجة - أكاديمية حسوب",
      en: "Learn Programming - Hsoub Academy",
    },
    description: {
      ar: "مجموعة من السلاسل التعليمية والمقالات والكتب العربية لتعلم أساسيات البرمجة وتطوير الويب، مع أمثلة وتطبيقات عملية. تتوفر بعض المواد مجانًا، بينما توجد دورات مدفوعة.",
      en: "Arabic programming tutorials, articles, and books covering programming fundamentals and web development, with practical examples. Some materials are free, while other courses are paid.",
    },
    canonicalUrl: "https://academy.hsoub.com/learn-programming/",
    provider: {
      id: "hsoub-academy",
      name: "Hsoub Academy",
      website: "https://academy.hsoub.com",
      trustLevel: "established_provider",
    },
    type: "tutorial",
    languages: ["ar"],
    levels: ["beginner", "intermediate"],
    categories: [
      "programming_fundamentals",
      "frontend",
      "backend",
    ],
    skills: [
      {
        id: "programming-fundamentals",
        name: "Programming Fundamentals",
        relevance: "primary",
      },
      {
        id: "javascript",
        name: "JavaScript",
        relevance: "primary",
      },
      {
        id: "python",
        name: "Python",
        relevance: "primary",
      },
      {
        id: "html",
        name: "HTML",
        relevance: "secondary",
      },
      {
        id: "css",
        name: "CSS",
        relevance: "secondary",
      },
      {
        id: "php",
        name: "PHP",
        relevance: "secondary",
      },
    ],
    access: "freemium",
    requiresRegistration: false,
    trustLevel: "established_provider",
    verification: {
  status: "verified",
  lastCheckedAt: RESOURCE_DATE,
  checkedBy: "source_review",
  notes:
    "تم التحقق من صفحة دليل تعلم البرمجة ومحتواها التعليمي المجاني، بما يشمل المقالات والسلاسل التعليمية والكتب والتوثيقات العربية. الدورات التدريبية المتكاملة في الأكاديمية مدفوعة، ولا يشمل هذا التحقق اعتماد دورة مدفوعة بعينها.",
},
    createdAt: RESOURCE_DATE,
    updatedAt: RESOURCE_DATE,
  },
  {
    id: "arabic-maharatech-platform",
    title: {
      ar: "منصة مهارة-تك",
      en: "MaharaTech Learning Platform",
    },
    description: {
      ar: "منصة تعليمية تقنية تابعة لمعهد تكنولوجيا المعلومات (ITI)، تقدم برامج تدريبية في مجالات تقنية متعددة، بمحتوى عربي وإنجليزي، وتستهدف المبتدئين وأصحاب الخبرة.",
      en: "An ITI learning platform offering training programs across multiple technology fields, with Arabic and English content for beginners and experienced learners.",
    },
    canonicalUrl: "https://maharatech.gov.eg/?lang=ar",
    provider: {
      id: "iti-maharatech",
      name: "Information Technology Institute (ITI)",
      website: "https://iti.gov.eg",
      trustLevel: "official",
    },
    type: "platform",
    languages: ["ar", "en"],
    levels: ["beginner", "intermediate", "advanced"],
    categories: ["other"],
    skills: [],
    access: "freemium",
    trustLevel: "official",
    verification: {
  status: "verified",
  lastCheckedAt: RESOURCE_DATE,
  checkedBy: "source_review",
  notes:
    "تم التحقق من ارتباط المنصة بمعهد تكنولوجيا المعلومات (ITI) وكونها منصة تعليمية تقنية. تختلف إتاحة البرامج والدورات ومحتوياتها، ويجب التحقق من كل دورة على حدة قبل اعتمادها كتوصية تعليمية.",
},
    createdAt: RESOURCE_DATE,
    updatedAt: RESOURCE_DATE,
  },
    {
    id: "arabic-edraak-platform",
    title: {
      ar: "منصة إدراك",
      en: "Edraak Learning Platform",
    },
    description: {
      ar: "منصة تعليمية عربية تقدم دورات مجانية في مجالات متعددة، بما فيها التكنولوجيا والمهارات الرقمية. تختلف شروط ومتطلبات الالتحاق بحسب الدورة أو البرنامج.",
      en: "An Arabic learning platform offering free courses in multiple fields, including technology and digital skills. Enrollment requirements may vary by course or program.",
    },
    canonicalUrl: "https://www.edraak.org/",
    provider: {
      id: "edraak",
      name: "Edraak",
      website: "https://www.edraak.org/",
      trustLevel: "established_provider",
    },
    type: "platform",
    languages: ["ar", "en"],
    levels: ["all"],
    categories: ["other"],
    skills: [],
    access: "free",
    requiresRegistration: true,
    trustLevel: "established_provider",
    verification: {
  status: "verified",
  lastCheckedAt: RESOURCE_DATE,
  checkedBy: "source_review",
  notes:
    "تم التحقق من هوية المنصة وموثوقية مصدرها. تُعرض المنصة كمصدر عام للتعلم، أما الدورات الفردية فتحتاج إلى مراجعة روابطها ومحتواها ومستوياتها وشروط الوصول إليها قبل اعتمادها كتوصيات تعليمية.",
},
    createdAt: RESOURCE_DATE,
    updatedAt: RESOURCE_DATE,
  },
];
