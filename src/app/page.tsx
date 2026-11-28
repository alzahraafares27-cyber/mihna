"use client";

import * as React from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/sections/hero";
import { AgentsSection } from "@/components/sections/agents";
import { HowItWorks } from "@/components/sections/how-it-works";
import { SeekerDashboard } from "@/components/seeker/dashboard";
import { CompanyDashboard } from "@/components/company/dashboard";
import { SeekerOnboarding } from "@/components/seeker/onboarding";
import { CompanyOnboarding } from "@/components/company/onboarding";
import { AuthDialog } from "@/components/auth-dialog";
import { useAuth } from "@/lib/auth-store";

type View = "landing" | "seeker" | "company" | "seeker-onboarding" | "company-onboarding";

export default function Home() {
  const { user, hydrated, refresh } = useAuth();
  const [tab, setTab] = React.useState("home");
  const [view, setView] = React.useState<View>("landing");
  const [seekerInitialTab, setSeekerInitialTab] = React.useState("overview");
  const pendingConsentRedirect = React.useRef(false);
  const [authOpen, setAuthOpen] = React.useState(false);
  const [authMode, setAuthMode] = React.useState<"login" | "register">("register");
  const [authRole, setAuthRole] = React.useState<"SEEKER" | "COMPANY">("SEEKER");
  const landingRef = React.useRef<HTMLDivElement>(null);

  // Hydrate session on mount
  React.useEffect(() => {
    refresh();
  }, [refresh]);
React.useEffect(() => {
  if (!hydrated) return;

  const params = new URLSearchParams(window.location.search);

  if (params.get("tab") !== "consent") return;

  // إزالة معامل التبويب من الرابط بعد قراءته
  params.delete("tab");
  const query = params.toString();

  window.history.replaceState(
    {},
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
  );

  if (user?.role === "SEEKER") {
    setSeekerInitialTab("consent");
    setView("seeker");
  } else if (!user) {
    pendingConsentRedirect.current = true;
    setAuthMode("login");
    setAuthRole("SEEKER");
    setAuthOpen(true);
    } else {
    // الحساب الحالي شركة، لذلك نبقيه في لوحة شركته
    setView("company");
  }
}, [hydrated, user]);
  function navigate(id: string) {
    setTab(id);
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      if (id === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const el = document.getElementById(id);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  }

  function requireAuth(role: "SEEKER" | "COMPANY") {
    setAuthRole(role);
    setAuthMode("register");
    setAuthOpen(true);
  }

  function openDashboard() {
  const currentUser = useAuth.getState().user;

  if (!currentUser) {
    setAuthMode("login");
    setAuthRole("SEEKER");
    setAuthOpen(true);
    return;
  }

  setAuthOpen(false);
  setView(currentUser.role === "SEEKER" ? "seeker" : "company");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

  // التوجيه إلى صفحة الإعداد المناسبة بعد التسجيل
  function handleRegistered(role: "SEEKER" | "COMPANY") {
    setView(role === "SEEKER" ? "seeker-onboarding" : "company-onboarding");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function activeTab(): string {
    if (view !== "landing") return "home";
    return tab;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* عرض صفحات الإعداد بدون الهيدر/الفوتر الرئيسيين */}
      {view === "seeker-onboarding" && user?.role === "SEEKER" && (
        <SeekerOnboarding onDone={() => setView("seeker")} />
      )}
      {view === "company-onboarding" && user?.role === "COMPANY" && (
        <CompanyOnboarding onDone={() => setView("company")} />
      )}

      {view !== "seeker-onboarding" && view !== "company-onboarding" && (
        <>
          <SiteHeader
            active={activeTab()}
            onNavigate={navigate}
            onOpenDashboard={openDashboard}
            onRegistered={handleRegistered}
          />

          <main id="main-content" className="flex-1 flex flex-col">
            {view === "seeker" && user?.role === "SEEKER" && (
  <SeekerDashboard initialTab={seekerInitialTab} />
)}
            {view === "company" && user?.role === "COMPANY" && <CompanyDashboard />}
            {view === "seeker" && user?.role === "COMPANY" && <RoleMismatch />}
            {view === "company" && user?.role === "SEEKER" && <RoleMismatch />}

            {view === "landing" && (
              <div ref={landingRef}>
                <div id="home">
                  <Hero onGetStarted={requireAuth} />
                </div>
                <AgentsSection />
                <div id="how">
                  <HowItWorks />
                </div>
                <div id="agents" />
              </div>
            )}
          </main>

          <SiteFooter onNavigate={navigate} />
        </>
      )}

            <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode={authMode}
        defaultRole={authRole}
        onRegistered={handleRegistered}
        onLoggedIn={() => {
  const u = useAuth.getState().user;

  if (!u) return;

  if (pendingConsentRedirect.current) {
    pendingConsentRedirect.current = false;

    if (u.role === "SEEKER") {
      setSeekerInitialTab("consent");
      setView("seeker");
    } else {
      setView("company");
    }
  } else {
    setView(u.role === "SEEKER" ? "seeker" : "company");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}}
      />
    </div>
  );
}

function RoleMismatch() {
  const { user, logout } = useAuth();
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h2 className="font-display text-xl font-bold text-navy mb-2">نوع الحساب غير مطابق</h2>
      <p className="text-sm text-muted-foreground mb-4">
        حسابك مسجّل كـ {user?.role === "SEEKER" ? "باحث عن عمل" : "شركة"}.
        هذه اللوحة مخصصة للنوع الآخر.
      </p>
      <button onClick={() => logout()} className="text-navy font-medium hover:underline">
        تسجيل الخروج لتسجيل الدخول بحساب آخر
      </button>
    </div>
  );
}
