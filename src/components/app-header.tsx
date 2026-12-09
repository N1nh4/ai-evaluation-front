"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle, LogOut, Menu, RefreshCw } from "lucide-react";
import { BrandMark } from "@/components/brand";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ApiError, api } from "@/lib/api";
import { findNavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { HealthStatus } from "@/lib/types";

type Health = HealthStatus["status"] | "unknown" | "offline";

const HEALTH_META: Record<
  Health,
  { dot: string; text: string; label: string }
> = {
  ok: {
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    label: "API operacional",
  },
  degraded: { dot: "bg-amber-500", text: "text-amber-700", label: "API degradada" },
  offline: { dot: "bg-rose-500", text: "text-rose-700", label: "API indisponível" },
  unknown: { dot: "bg-muted-foreground", text: "text-muted-foreground", label: "Verificando" },
};

function useHealth() {
  const [health, setHealth] = useState<Health>("unknown");

  const check = useCallback(async () => {
    try {
      const result = await api.get<HealthStatus>("/health");
      setHealth(result.status);
    } catch (error) {
      setHealth(
        error instanceof ApiError && error.status === 503 ? "degraded" : "offline",
      );
    }
  }, []);

  useEffect(() => {
    void check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [check]);

  return { health, check };
}

export function AppHeader({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { health, check } = useHealth();
  const current = findNavItem(pathname);
  const healthMeta = HEALTH_META[health];

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header className="col-span-full flex min-h-0 items-center gap-3 border-b border-border bg-background/85 pr-4 pl-3 backdrop-blur-md md:pr-6">
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        title={collapsed ? "Expandir menu" : "Recolher menu"}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-lg px-3 text-foreground transition-colors hover:bg-muted"
      >
        <Menu className="size-5" />
      </button>

      <Link href="/inicio" prefetch className="flex shrink-0 items-center gap-2.5">
        <BrandMark size={32} />
        <span className="hidden min-w-0 leading-tight sm:block">
          <span className="block truncate text-sm font-semibold text-foreground">
            Avaliação de IA
          </span>
          <span className="block truncate text-[11px] text-muted-foreground">
            Módulo de testes
          </span>
        </span>
      </Link>

      <Separator orientation="vertical" className="mx-1 hidden h-7 md:block" />

      <div className="hidden min-w-0 md:block">
        <h1 className="truncate text-sm font-semibold text-foreground">
          {current?.label ?? "Início"}
        </h1>
        <p className="truncate text-xs text-muted-foreground">
          {current?.description ?? "Painel de avaliação"}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => void check()}
          className={cn(
            "hidden cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted sm:inline-flex",
            healthMeta.text,
          )}
          title="Verificar conexão com a API"
        >
          {health === "unknown" ? (
            <LoaderCircle className="size-3 animate-spin" />
          ) : (
            <span className={cn("size-2 rounded-full", healthMeta.dot)} />
          )}
          {healthMeta.label}
        </button>

        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Atualizar dados"
          title="Atualizar dados"
          onClick={() => {
            void check();
            router.refresh();
          }}
        >
          <RefreshCw />
        </Button>

        <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />

        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Sair"
          title="Sair"
          onClick={handleLogout}
        >
          <LogOut />
        </Button>
      </div>
    </header>
  );
}
