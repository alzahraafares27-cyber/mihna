
"use client";

import * as React from "react";
import { useAuth } from "@/lib/auth-store";

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
};

type NotificationContextValue = {
  notifications: Notification[];
  unreadCount: number;
  markingAllRead: boolean;
  markingReadId: string | null;
  refresh: () => Promise<void>;
  markAllRead: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  pushLocal: (n: Omit<Notification, "id" | "read" | "createdAt">) => void;
};

const NotificationContext =
  React.createContext<NotificationContextValue | null>(null);

const POLL_INTERVAL_MS = 15000;

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, hydrated } = useAuth();

  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const lastFetchRef = React.useRef<number>(0);

  const fetchNotifications = React.useCallback(async () => {
    if (!hydrated || !user) {
      setNotifications([]);
      return;
    }

    const requestedUserId = user.id;

    try {
      const res = await fetch("/api/notifications", {
        cache: "no-store",
      });

      if (!res.ok) return;

      const data = await res.json();

      // لا نحدّث الإشعارات إذا تغيّر المستخدم أثناء الطلب.
      if (useAuth.getState().user?.id !== requestedUserId) return;

      setNotifications(data.notifications ?? []);
      lastFetchRef.current = Date.now();
    } catch {
      /* سيتم إعادة المحاولة في الاستطلاع التالي */
    }
  }, [hydrated, user]);


React.useEffect(() => {
  if (!hydrated || !user) {
    setNotifications([]);
    lastFetchRef.current = 0;
    return;
  }

  // جلب الإشعارات فور تسجيل الدخول.
  fetchNotifications();

  // الاستطلاع الدوري كل 15 ثانية.
  const pollId = setInterval(
    fetchNotifications,
    POLL_INTERVAL_MS
  );

  // إعادة الجلب عند العودة إلى التبويب.
  const onVisibility = () => {
    if (
      document.visibilityState === "visible" &&
      Date.now() - lastFetchRef.current > POLL_INTERVAL_MS
    ) {
      fetchNotifications();
    }
  };

  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    clearInterval(pollId);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}, [hydrated, user, fetchNotifications]);


const [markingAllRead, setMarkingAllRead] = React.useState(false);
const [markingReadId, setMarkingReadId] = React.useState<string | null>(null);

const markAllRead = React.useCallback(async () => {
  if (markingAllRead) return;

  setMarkingAllRead(true);

  try {
    const res = await fetch("/api/notifications/read-all", {
      method: "POST",
    });

    if (!res.ok) {
      throw new Error("تعذر تعليم الإشعارات كمقروءة");
    }

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  } finally {
    setMarkingAllRead(false);
  }
}, [markingAllRead]);

const markRead = React.useCallback(async (id: string) => {
  if (markingReadId !== null) return;

  setMarkingReadId(id);

  try {
    const res = await fetch(`/api/notifications/${id}/read`, {
      method: "POST",
    });

    if (!res.ok) {
      throw new Error("تعذر تحديث الإشعار");
    }

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  } finally {
    setMarkingReadId(null);
  }
}, [markingReadId]);


  const pushLocal = React.useCallback(
    (n: Omit<Notification, "id" | "read" | "createdAt">) => {
      setNotifications((prev) =>
        [
          {
            ...n,
            id: `local-${Date.now()}`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 60)
      );
    },
    []
  );

  const value: NotificationContextValue = {
  notifications,
  unreadCount: notifications.filter((n) => !n.read).length,
  markingAllRead,
  markingReadId,
  refresh: fetchNotifications,
  markAllRead,
  markRead,
  pushLocal,
};

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = React.useContext(NotificationContext);

  if (!ctx) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }

  return ctx;
}
