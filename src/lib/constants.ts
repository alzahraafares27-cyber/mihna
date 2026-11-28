// Shared constants & reference data for MIHNA

export const TECH_CATEGORIES = [
  "هندسة برمجيات",
  "تطوير الواجهات الأمامية",
  "تطوير الواجهات الخلفية",
  "تطبيقات الجوال",
  "علم البيانات",
  "الذكاء الاصطناعي",
  " DevOps والسحابة",
  "الأمن السيبراني",
  "تصميم تجربة المستخدم",
  "إدارة المنتجات",
  "تحليل البيانات",
  "قواعد البيانات",
] as const;

export const JOB_TYPES = [
  "عن بُعد (Online)",
  "دوام كامل",
  "دوام جزئي",
  "عقد مؤقت",
  "تدريب",
] as const;

// محافظات اليمن (المشروع يستهدف اليمنيين)
export const YEMEN_GOVERNORATES = [
  "أمانة العاصمة (صنعاء)",
  "محافظة صنعاء",
  "عدن",
  "تعز",
  "الحديدة",
  "إب",
  "ذمار",
  "حضرموت",
  "حجة",
  "صعدة",
  "عمران",
  "المحويت",
  "البيضاء",
  "ريمة",
  "لحج",
  "أبين",
  "شبوة",
  "مأرب",
  "الجوف",
  "المهرة",
  "الضالع",
  "سقطرى",
] as const;


// مفاتيح الدول (رمز الاتصال الدولي) — اليمن افتراضياً
export const COUNTRY_CODES = [
  { code: "+967", label: "+967 اليمن", flag: "🇾🇪", default: true },
  { code: "+966", label: "+966 السعودية", flag: "🇸🇦" },
  { code: "+971", label: "+971 الإمارات", flag: "🇦🇪" },
  { code: "+968", label: "+968 عُمان", flag: "🇴🇲" },
  { code: "+974", label: "+974 قطر", flag: "🇶🇦" },
  { code: "+973", label: "+973 البحرين", flag: "🇧🇭" },
  { code: "+965", label: "+965 الكويت", flag: "🇰🇼" },
  { code: "+20",  label: "+20 مصر", flag: "🇪🇬" },
  { code: "+962", label: "+962 الأردن", flag: "🇯🇴" },
  { code: "+963", label: "+963 سوريا", flag: "🇸🇾" },
  { code: "+961", label: "+961 لبنان", flag: "🇱🇧" },
  { code: "+964", label: "+964 العراق", flag: "🇮🇶" },
  { code: "+212", label: "+212 المغرب", flag: "🇲🇦" },
  { code: "+216", label: "+216 تونس", flag: "🇹🇳" },
  { code: "+213", label: "+213 الجزائر", flag: "🇩🇿" },
  { code: "+218", label: "+218 ليبيا", flag: "🇱🇾" },
  { code: "+249", label: "+249 السودان", flag: "🇸🇩" },
  { code: "+1",   label: "+1 أمريكا/كندا", flag: "🇺🇸" },
  { code: "+44",  label: "+44 بريطانيا", flag: "🇬🇧" },
  { code: "+49",  label: "+49 ألمانيا", flag: "🇩🇪" },
  { code: "+33",  label: "+33 فرنسا", flag: "🇫🇷" },
  { code: "+90",  label: "+90 تركيا", flag: "🇹🇷" },
] as const;

/**
 * ينسّق رقم الهاتف تلقائياً مع إضافة المسافات.
 * مثال: "777123456" → "777 123 456"
 * يقبل الأرقام فقط وينظّف أي رموز أخرى.
 */
export function formatPhoneNumber(raw: string, countryCode = "+967"): string {
  // إزالة كل ما ليس رقم
  let digits = raw.replace(/\D/g, "");
  // إزالة مفتاح الدولة إذا بُدئ بها
  const ccDigits = countryCode.replace(/\D/g, "");
  if (digits.startsWith(ccDigits)) {
    digits = digits.slice(ccDigits.length);
  }
  // تحديد الطول حسب الدولة
  const maxLen = countryCode === "+967" ? 9 : 12;
  digits = digits.slice(0, maxLen);
  // تنسيق بمجموعات (3-3-3 لليمن)
  if (countryCode === "+967" && digits.length > 0) {
    const parts: string[] = [];
    parts.push(digits.slice(0, 3));
    if (digits.length > 3) parts.push(digits.slice(3, 6));
    if (digits.length > 6) parts.push(digits.slice(6, 9));
    return parts.join(" ");
  }
  // دول أخرى: مجموعات من 3
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 3) {
    parts.push(digits.slice(i, i + 3));
  }
  return parts.join(" ");
}

/** يُرجع الرقم الكامل مع مفتاح الدولة */
export function getFullPhone(formatted: string, countryCode: string): string {
  const digits = formatted.replace(/\D/g, "");
  if (!digits) return "";
  return `${countryCode} ${formatted}`.trim();
}

export const TECH_SKILLS_LIBRARY = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue",
  "Angular",
  "Node.js",
  "Express",
  "Python",
  "Django",
  "Flask",
  "FastAPI",
  "Java",
  "Spring",
  "C#",
  ".NET",
  "Go",
  "Rust",
  "PHP",
  "Laravel",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "GCP",
  "Terraform",
  "CI/CD",
  "Git",
  "Linux",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "PyTorch",
  "NLP",
  "Computer Vision",
  "Data Analysis",
  "Pandas",
  "NumPy",
  "Tableau",
  "Power BI",
  "Figma",
  "UI/UX Design",
  "HTML",
  "CSS",
  "Tailwind",
  "Sass",
  "GraphQL",
  "REST API",
  "Microservices",
  "Kafka",
  "RabbitMQ",
  "Elasticsearch",
  "Cybersecurity",
  "Penetration Testing",
  "OWASP",
  "Flutter",
  "React Native",
  "Swift",
  "Kotlin",
  "Android",
  "iOS",
] as const;

export const APPLICATION_STATUSES: Record<string, { label: string; color: string }> = {
  SUBMITTED: { label: "تم التقديم", color: "bg-blue-100 text-blue-800" },
  REVIEWING: { label: "قيد المراجعة", color: "bg-amber-100 text-amber-800" },
  INTERVIEW: { label: "دعوة لمقابلة", color: "bg-purple-100 text-purple-800" },
  OFFER: { label: "عرض وظيفي", color: "bg-emerald-100 text-emerald-800" },
  REJECTED: { label: "لم ينجح", color: "bg-rose-100 text-rose-800" },
  HIRED: { label: "تم التوظيف", color: "bg-green-100 text-green-800" },
};

export function formatRelative(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  if (sec < 60) return "الآن";
  if (min < 60) return `قبل ${min} دقيقة`;
  if (hr < 24) return `قبل ${hr} ساعة`;
  if (day < 30) return `قبل ${day} يوم`;
  return d.toLocaleDateString("ar-SA");
}
