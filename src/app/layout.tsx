import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { NotificationProvider } from "@/components/notification-provider";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  weight: ["400", "500", "700", "800"],
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "مهنة | MIHNA — بوابتك نحو سوق العمل التقني",
  description:
    "منصة مهنة الذكية للتوظيف في القطاع التقني: تربط الباحثين عن عمل بالشركات عبر ذكاء اصطناعي يحلل السير الذاتية ويحسب نسب التطابق ويوصي بأفضل الفرص.",
  keywords: [
    "توظيف",
    "وظائف تقنية",
    "مهنة",
    "MIHNA",
    "السيرة الذاتية",
    "مطابقة الذكاء الاصطناعي",
    "recruitment",
    "tech jobs",
  ],
  authors: [{ name: "MIHNA" }],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "مهنة | MIHNA",
    description: "بوابتك نحو سوق العمل التقني — منصة توظيف ذكية",
    siteName: "مهنة | MIHNA",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B3C8C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${cairo.variable} ${tajawal.variable} font-sans antialiased bg-background text-foreground`}
      >
        <a href="#main-content" className="skip-link">
          تخطَّ إلى المحتوى الرئيسي
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <NotificationProvider>
            {children}
            <Toaster />
            <Sonner position="top-center" richColors closeButton />
          </NotificationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
