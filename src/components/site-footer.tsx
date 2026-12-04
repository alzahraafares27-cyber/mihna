"use client";

import Link from "next/link";
import { Mail, MapPin, Shield, Heart } from "lucide-react";

export function SiteFooter({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <footer className="mt-auto border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <img src="/logo.png" alt="شعار مهنة" className="size-11 object-contain" />
              <div className="leading-tight">
                <div className="font-display text-lg font-extrabold text-navy">مهنة</div>
                <div className="text-[10px] tracking-widest text-muted-foreground font-semibold">MIHNA</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
  منصة توظيف ذكية تربط الكفاءات التقنية بالشركات من خلال مطابقة مهنية مدعومة بالذكاء الاصطناعي، وتسهّل إدارة التواصل ومراحل التوظيف.
</p>
          </div>

          <nav className="flex flex-col gap-2" aria-label="روابط سريعة">
            <h3 className="font-semibold text-sm mb-1">روابط سريعة</h3>
            {[
              { id: "home", label: "الرئيسية" },
              { id: "agents", label: "الوكلاء الأذكياء" },
              { id: "how", label: "كيف يعمل" },
            ].map((l) => (
              <button key={l.id} onClick={() => onNavigate(l.id)} className="text-sm text-muted-foreground hover:text-navy text-right">
                {l.label}
              </button>
            ))}
          </nav>

          <div>
            <h3 className="font-semibold text-sm mb-3">تواصل معنا</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Mail className="size-4 text-steel" /> mihnaduetech@gmail.com</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 text-steel" /> تعز، الجمهورية اليمنية</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3">الأمان والخصوصية</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Shield className="size-4 text-navy" /> كلمات مرور مشفّرة (bcrypt)</li>
              <li className="flex items-center gap-2"><Shield className="size-4 text-navy" /> صلاحيات حسب الدور</li>
              <li className="flex items-center gap-2"><Shield className="size-4 text-navy" /> موافقة على مشاركة السيرة الذاتية</li>
              <li className="flex items-center gap-2"><Shield className="size-4 text-navy" /> إدارة الخصوصية ومشاركة البيانات</li>
<li>
  <Link
    href="/privacy"
    className="text-navy hover:underline transition-colors"
  >
    سياسة الخصوصية
  </Link>
</li>
</ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} مهنة | MIHNA — جميع الحقوق محفوظة.</p>
          <p className="flex items-center gap-1.5">
            صُنع بـ <Heart className="size-3.5 text-orange fill-orange" /> لتمكين الكفاءات التقنية
          </p>
        </div>
      </div>
    </footer>
  );
}
