"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, User, Building2, Eye, EyeOff } from "lucide-react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";
import { YEMEN_GOVERNORATES } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Mode = "login" | "register";
type Role = "SEEKER" | "COMPANY";

export function AuthDialog({
  open,
  onOpenChange,
  defaultMode = "login",
  defaultRole = "SEEKER",
  onRegistered,
  onLoggedIn,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultMode?: Mode;
  defaultRole?: Role;
  onRegistered?: (role: Role) => void;
  onLoggedIn?: () => void;
}) {
  const [mode, setMode] = React.useState<Mode>(defaultMode);
  const [role, setRole] = React.useState<Role>(defaultRole);
  const [loading, setLoading] = React.useState(false);
  const [showPwd, setShowPwd] = React.useState(false);
  const [passwordValue, setPasswordValue] = React.useState("");
  const [agree, setAgree] = React.useState(false);
  const setAuth = useAuth((s) => s.setAuth);
  const refresh = useAuth((s) => s.refresh);

 React.useEffect(() => {
  if (open) {
    setMode(defaultMode);
    setRole(defaultRole);
    setAgree(false);
    setPasswordValue("");
  }
}, [open, defaultMode, defaultRole]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
   if (mode === "register" && !agree) {
  toast.error("يجب الموافقة على سياسة الخصوصية للمتابعة.");
  return;
}

if (mode === "register") {
  const password = String(form.get("password") || "");

  const isStrongPassword =
    password.length >= 12 &&
    password.length <= 128 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password);

  if (!isStrongPassword) {
    toast.error("كلمة المرور لا تستوفي شروط الأمان المطلوبة.");
    return;
  }
}
    setLoading(true);

    if (mode === "login") {
      const email = String(form.get("email") || "");
      const password = String(form.get("password") || "");
      const { data, error } = await api<{ user: any; seekerId?: string; companyId?: string }>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) }
      );
      setLoading(false);
      if (error) return toast.error(error);
      setAuth({ user: data!.user, seekerId: data!.seekerId, companyId: data!.companyId });
            toast.success(`أهلاً بك ${data!.user.name}!`);
      onLoggedIn?.();
      onOpenChange(false);
    } else {
      const payload: Record<string, unknown> = {
        role,
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        password: String(form.get("password") || ""),
        privacyAccepted: agree,
      };
      if (role === "SEEKER") {
  payload.fullName = String(form.get("fullName") || payload.name);
  payload.city = String(form.get("city") || "");
} else {
        payload.industry = String(form.get("industry") || "");
        payload.description = String(form.get("description") || "");
        // الموقع الإلكتروني اختياري تماماً — أزيل من النموذج
      }
      const { data, error } = await api<{ user: any; seekerId?: string; companyId?: string; emailSent?: boolean; emailNote?: string }>(
        "/api/auth/register",
        { method: "POST", body: JSON.stringify(payload) }
      );
      setLoading(false);
      if (error) return toast.error(error);
      await refresh();
      // إخبار المستخدم بحالة البريد الترحيبي بصدق (دون تزييف)
      if (data?.emailSent) {
        toast.success(`تم إنشاء حسابك! أرسلنا رسالة ترحيب إلى بريدك.`);
      } else {
        toast.success(`تم إنشاء حسابك بنجاح. أهلاً بك ${data!.user.name}!`);
        toast.info("ملاحظة: البريد الإلكتروني غير مضبوط (SMTP) — لم نتمكن من إرسال رسالة الترحيب.", { duration: 5000 });
      }
      // أغلق النافذة ثم التوجيه إلى صفحة الإعداد (بأولوية أعلى من onOpenChange)
      onOpenChange(false);
      setTimeout(() => onRegistered?.(role), 250);
    }
  }


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto scroll-thin">
        <DialogHeader>
          <DialogTitle className="text-xl text-navy">
            {mode === "login" ? "تسجيل الدخول" : "إنشاء حساب جديد"}
          </DialogTitle>
          <DialogDescription>
            {mode === "login"
              ? "ادخل إلى لوحتك الخاصة في مهنة"
              : "انضم إلى منصة مهنة — بوابتك نحو سوق العمل التقني"}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={role} onValueChange={(v) => setRole(v as Role)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="SEEKER" className="gap-2">
              <User className="size-4" /> باحث عن عمل
            </TabsTrigger>
            <TabsTrigger value="COMPANY" className="gap-2">
              <Building2 className="size-4" /> شركة
            </TabsTrigger>
          </TabsList>
          <TabsContent value="SEEKER" />
          <TabsContent value="COMPANY" />
        </Tabs>

        <form onSubmit={onSubmit} className="space-y-4">
         {mode === "register" && (
  <>
    <div className="space-y-1.5">
      <Label htmlFor="name">
        {role === "SEEKER" ? "الاسم الكامل" : "اسم الشركة"}
      </Label>
      <Input
        id="name"
        name="name"
        required
        minLength={2}
        maxLength={80}
        placeholder={
          role === "SEEKER" ? "مثال: أحمد محمد" : "مثال: شركة تقنية"
        }
      />
    </div>

    {role === "SEEKER" ? (
      <div className="space-y-1.5">
        <Label htmlFor="city">المحافظة</Label>
        <Select name="city">
          <SelectTrigger id="city">
            <SelectValue placeholder="اختر المحافظة" />
          </SelectTrigger>
          <SelectContent>
            {YEMEN_GOVERNORATES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    ) : (
      <>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="industry">القطاع</Label>
            <Input
              id="industry"
              name="industry"
              placeholder="مثال: تطوير البرمجيات"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">المحافظة</Label>
            <Select name="city">
              <SelectTrigger id="city">
                <SelectValue placeholder="اختر المحافظة" />
              </SelectTrigger>
              <SelectContent>
                {YEMEN_GOVERNORATES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">نبذة عن الشركة</Label>
          <Input
            id="description"
            name="description"
            placeholder="اكتب نبذة مختصرة عن الشركة"
          />
        </div>

        <p className="text-xs text-muted-foreground bg-secondary/50 rounded-md p-2 leading-relaxed">
          💡 يمكن إضافة الموقع الإلكتروني لاحقاً من ملف الشركة بعد التسجيل — لكنه غير مطلوب الآن.
        </p>
      </>
    )}
  </>
)}
          <div className="space-y-1.5">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" name="email" type="email" required dir="ltr" placeholder="you@example.com" />
          </div>
          <div className="space-y-1.5">
  <Label htmlFor="password">كلمة المرور</Label>

  <div className="relative">
    <Input
      id="password"
      name="password"
      type={showPwd ? "text" : "password"}
      required
      minLength={mode === "register" ? 12 : 8}
      maxLength={128}
      dir="ltr"
      placeholder="••••••••"
      value={passwordValue}
      onChange={(e) => setPasswordValue(e.target.value)}
    />

    <button
      type="button"
      onClick={() => setShowPwd((v) => !v)}
      className="absolute inset-y-0 right-2 grid place-items-center text-muted-foreground hover:text-foreground"
      aria-label={showPwd ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
    >
      {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  </div>

  {mode === "register" && (
    <div className="space-y-1 text-xs">
      <p className="text-muted-foreground">
        يجب أن تحتوي كلمة المرور على الشروط التالية:
      </p>

      {[
        {
          valid: passwordValue.length >= 12,
          label: "12 خانة على الأقل",
        },
        {
          valid: /[a-z]/.test(passwordValue),
          label: "حرف إنجليزي صغير (a-z)",
        },
        {
          valid: /[A-Z]/.test(passwordValue),
          label: "حرف إنجليزي كبير (A-Z)",
        },
        {
          valid: /[0-9]/.test(passwordValue),
          label: "رقم واحد على الأقل (0-9)",
        },
        {
          valid: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(passwordValue),
          label: "رمز خاص واحد على الأقل (! @ # $ %)",
        },
      ].map((rule) => (
        <p
          key={rule.label}
          className={rule.valid ? "text-green-600" : "text-muted-foreground"}
        >
          {rule.valid ? "✓" : "○"} {rule.label}
        </p>
      ))}
    </div>
  )}
</div>


{mode === "register" && (
  <label className="flex items-start gap-2 text-sm">
    <Checkbox
      checked={agree}
      onCheckedChange={(v) => setAgree(v === true)}
      className="mt-0.5"
    />
    <span className="text-muted-foreground leading-relaxed">
      أوافق على معالجة بياناتي لأغراض التوظيف والمطابقة الذكية، بما في ذلك
      استخدام الذكاء الاصطناعي لتحليل السير الذاتية وملفات الباحثين ومتطلبات
      الوظائف وإنشاء الترشيحات المناسبة، مع الاستعانة بخدمة Cloudflare
      Workers AI، وذلك وفق{" "}
      <a
        href="/privacy"
        target="_blank"
        rel="noopener noreferrer"
        className="text-navy font-medium underline hover:text-blue-700"
      >
        سياسة الخصوصية
      </a>
      . ويمكنني طلب حذف حسابي وبياناتي وفق الإجراءات الموضحة في السياسة.
    </span>
  </label>
)}


          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin ml-2" />}
            {mode === "login" ? "دخول" : "إنشاء الحساب"}
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground">
          {mode === "login" ? "ليس لديك حساب؟ " : "لديك حساب؟ "}
          <button
            type="button"
            className="text-navy font-semibold hover:underline"
            onClick={() => {
  setMode(mode === "login" ? "register" : "login");
  setPasswordValue("");
  setShowPwd(false);
}}
          >
            {mode === "login" ? "أنشئ حساباً" : "سجّل الدخول"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
