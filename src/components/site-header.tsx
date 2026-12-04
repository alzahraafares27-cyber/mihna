"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sun, Moon, Bell, Menu, LogOut, LayoutDashboard, User as UserIcon, Building2, CheckCheck, Loader2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuth } from "@/lib/auth-store";
import { useNotifications } from "@/components/notification-provider";
import { formatRelative } from "@/lib/constants";
import { AuthDialog } from "@/components/auth-dialog";
import { cls } from "@/lib/api-client";

const NAV = [
  { id: "home", label: "الرئيسية" },
  { id: "agents", label: "الوكلاء الأذكياء" },
  { id: "how", label: "كيف يعمل" },
];

export function SiteHeader({
  active,
  onNavigate,
  onOpenDashboard,
  onRegistered,
}: {
  active: string;
  onNavigate: (id: string) => void;
  onOpenDashboard: () => void;
  onRegistered?: (role: "SEEKER" | "COMPANY") => void;
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [authOpen, setAuthOpen] = React.useState(false);
  const [authMode, setAuthMode] = React.useState<"login" | "register">("login");
  const [authRole, setAuthRole] = React.useState<"SEEKER" | "COMPANY">("SEEKER");
  const { user, logout } = useAuth();
  const {
  notifications,
  unreadCount,
  markAllRead,
  markRead,
  markingAllRead,
  markingReadId,
} = useNotifications();
  const [mobileOpen, setMobileOpen] = React.useState(false);
const [notificationError, setNotificationError] = React.useState("");
  React.useEffect(() => setMounted(true), []);

  function openAuth(mode: "login" | "register", role?: "SEEKER" | "COMPANY") {
    setAuthMode(mode);
    if (role) setAuthRole(role);
    setAuthOpen(true);
  }
async function handleMarkRead(id: string) {
  setNotificationError("");

  try {
    await markRead(id);
  } catch {
    setNotificationError("تعذر تحديث الإشعار. يرجى المحاولة مرة أخرى.");
  }
}
async function handleMarkAllRead() {
  setNotificationError("");

  try {
    await markAllRead();
  } catch {
    setNotificationError("تعذر تحديث الإشعارات. يرجى المحاولة مرة أخرى.");
  }
}

function handleLogout() {
  logout();
  onNavigate("home");
}
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2.5 group"
          aria-label="مهنة — الصفحة الرئيسية"
        >
          <img src="/logo.png" alt="شعار مهنة" className="size-11 object-contain transition-transform group-hover:scale-105" />
          <div className="text-right leading-tight">
            <div className="font-display text-xl font-extrabold text-navy">مهنة</div>
            <div className="text-[10px] tracking-widest text-muted-foreground font-semibold">MIHNA</div>
          </div>
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cls(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active === item.id
                  ? "text-navy bg-secondary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="الإشعارات">
                  <Bell className="size-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -left-0.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="text-sm font-semibold">الإشعارات</span>
                  {unreadCount > 0 && (
  <button
  onClick={handleMarkAllRead}
    disabled={markingAllRead}
    className="text-xs text-navy hover:underline flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {markingAllRead ? (
      <>
        <Loader2 className="size-3 animate-spin" />
        جارٍ تعليم الإشعارات...
      </>
    ) : (
      <>
        <CheckCheck className="size-3" />
        تعليم الكل كمقروء
      </>
    )}
  </button>
)}
                </div>
                <DropdownMenuSeparator />
                {notificationError && (
  <div
    role="alert"
    className="px-3 py-2 text-xs text-destructive bg-destructive/10"
  >
    {notificationError}
  </div>
)}
                <div className="max-h-96 overflow-y-auto scroll-thin">
                  {notifications.length === 0 && (
                    <div className="px-3 py-8 text-center text-sm text-muted-foreground">
                      لا توجد إشعارات بعد
                    </div>
                  )}
                  {notifications.map((n) => (
                    <button
  key={n.id}
 onClick={() => handleMarkRead(n.id)}
  disabled={markingReadId !== null || n.read}
  className={cls(
                        "block w-full text-right px-3 py-2.5 hover:bg-secondary/60 transition-colors border-b border-border/40",
                        !n.read && "bg-secondary/30"
                      )}
                    >
                      <div className="flex items-start gap-2">
  {markingReadId === n.id ? (
    <Loader2 className="mt-1 size-4 shrink-0 animate-spin text-navy" />
  ) : (
    !n.read && (
      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-orange" />
    )
  )}

  <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-foreground line-clamp-1">{n.title}</div>
                          <div className="text-xs text-muted-foreground line-clamp-2">{n.message}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">{formatRelative(n.createdAt)}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 hidden sm:flex">
                  {user.role === "SEEKER" ? <UserIcon className="size-4" /> : <Building2 className="size-4" />}
                  <span className="max-w-24 truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold truncate">{user.name}</div>
                  <div className="text-xs text-muted-foreground font-normal truncate" dir="ltr">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onOpenDashboard} className="gap-2 cursor-pointer">
                  <LayoutDashboard className="size-4" /> لوحة التحكم
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="size-4" /> تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => openAuth("login")}>دخول</Button>
              <Button size="sm" onClick={() => openAuth("register")}>إنشاء حساب</Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="القائمة">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="flex items-center gap-2 mb-4">
                <img src="/logo.png" alt="شعار مهنة" className="size-8 object-contain" />
                <span className="font-display text-lg font-bold text-navy">مهنة</span>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                    className={cls(
                      "text-right rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active === item.id ? "bg-secondary text-navy" : "hover:bg-secondary/60"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
              {!user && (
                <div className="mt-4 flex flex-col gap-2">
                  <Button variant="outline" onClick={() => { openAuth("login"); setMobileOpen(false); }}>دخول</Button>
                  <Button onClick={() => { openAuth("register"); setMobileOpen(false); }}>إنشاء حساب</Button>
                </div>
              )}
              {user && (
                <div className="mt-4 flex flex-col gap-2">
                  <Button onClick={() => { onOpenDashboard(); setMobileOpen(false); }}>لوحة التحكم</Button>
                  <Button variant="outline" onClick={() => { handleLogout(); setMobileOpen(false); }}>تسجيل الخروج</Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>

            <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode={authMode}
        defaultRole={authRole}
        onRegistered={onRegistered}
        onLoggedIn={onOpenDashboard}
      />
    </header>
  );
}
