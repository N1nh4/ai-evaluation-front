"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";

const COLLAPSED_COOKIE = "menu-recolhido";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (status === "anonymous") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    const saved = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${COLLAPSED_COOKIE}=`));
    setCollapsed(
      saved?.endsWith("true") ||
        window.matchMedia("(max-width: 767px)").matches,
    );
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((value) => {
      const next = !value;
      document.cookie = `${COLLAPSED_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });
  }, []);

  if (status !== "authenticated") {
    return (
      <div className="grid min-h-svh place-items-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <LoaderCircle className="size-6 animate-spin text-brand-600" />
          <p className="text-sm">Verificando sessão...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ "--largura-menu": collapsed ? "72px" : "248px" } as CSSProperties}
      className={cn(
        "group/app grid h-dvh min-h-0 overflow-hidden bg-background transition-[grid-template-columns] duration-200",
        "grid-cols-[var(--largura-menu)_minmax(0,1fr)] grid-rows-[68px_minmax(0,1fr)]",
      )}
    >
      <AppHeader collapsed={collapsed} onToggle={toggle} />
      <AppSidebar collapsed={collapsed} />
      <main className="min-h-0 min-w-0 overflow-auto">
        <div className="w-full p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
