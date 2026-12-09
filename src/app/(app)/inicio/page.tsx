"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AppWindow,
  ArrowRight,
  Building,
  Cpu,
  FlaskConical,
  Gauge,
  Layers,
  Network,
  Play,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { relativeTime, shortId } from "@/lib/format";
import { RUN_STATUS } from "@/lib/status";
import type { Tone } from "@/lib/status";
import type {
  AiModelRead,
  ApplicationRead,
  CollectionRead,
  MetricRead,
  OrganizationRead,
  TestCaseRead,
  TestRunRead,
  UnitRead,
} from "@/lib/types";

interface Snapshot {
  organizations: OrganizationRead[];
  units: UnitRead[];
  applications: ApplicationRead[];
  models: AiModelRead[];
  metrics: MetricRead[];
  collections: CollectionRead[];
  testCases: TestCaseRead[];
  runs: TestRunRead[];
}

const EMPTY: Snapshot = {
  organizations: [],
  units: [],
  applications: [],
  models: [],
  metrics: [],
  collections: [],
  testCases: [],
  runs: [],
};

const TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-accent text-accent-foreground",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
  info: "bg-sky-100 text-sky-700",
};

function StatCard({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link href={href} className="group">
      <Card className="h-full gap-3 transition-all group-hover:-translate-y-0.5 group-hover:ring-brand-300">
        <CardContent className="flex items-center justify-between">
          <span className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="size-4" />
          </span>
          <ArrowRight className="size-4 text-muted-foreground/60 transition-colors group-hover:text-brand-600" />
        </CardContent>
        <CardContent className="pt-0">
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

const FLOW = [
  { label: "Organização", href: "/organizacoes" },
  { label: "Unidade", href: "/unidades" },
  { label: "Aplicação", href: "/aplicacoes" },
  { label: "Modelo juiz", href: "/modelos" },
  { label: "Métrica", href: "/metricas" },
  { label: "Coleção", href: "/colecoes" },
  { label: "Caso de teste", href: "/casos" },
  { label: "Execução", href: "/execucoes" },
];

export default function InicioPage() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState<Snapshot>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const endpoints: Array<[keyof Snapshot, string]> = [
        ["organizations", "/organizations"],
        ["units", "/units"],
        ["applications", "/applications"],
        ["models", "/models"],
        ["metrics", "/metrics"],
        ["collections", "/collections"],
        ["testCases", "/test-cases"],
        ["runs", "/test-runs"],
      ];
      const results = await Promise.allSettled(
        endpoints.map(([, path]) => api.get<unknown[]>(path)),
      );
      if (!active) return;
      const next: Snapshot = { ...EMPTY };
      endpoints.forEach(([key], index) => {
        const result = results[index];
        if (result.status === "fulfilled") {
          Object.assign(next, { [key]: result.value });
        }
      });
      setData(next);
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const organizationName = useMemo(() => {
    const found = data.organizations.find(
      (item) => item.id === userá.organization_id,
    );
    return found?.name ?? null;
  }, [data.organizations, userá.organization_id]);

  const unitName = useMemo(() => {
    const found = data.units.find((item) => item.id === userá.unit_id);
    return found?.name ?? null;
  }, [data.units, userá.unit_id]);

  const stats: Array<{
    label: string;
    value: number;
    icon: LucideIcon;
    href: string;
  }> = [
    { label: "Organizações", value: data.organizations.length, icon: Building, href: "/organizacoes" },
    { label: "Unidades", value: data.units.length, icon: Network, href: "/unidades" },
    { label: "Aplicações", value: data.applications.length, icon: AppWindow, href: "/aplicacoes" },
    { label: "Modelos de IA", value: data.models.length, icon: Cpu, href: "/modelos" },
    { label: "Métricas", value: data.metrics.length, icon: Gauge, href: "/metricas" },
    { label: "Coleções", value: data.collections.length, icon: Layers, href: "/colecoes" },
    { label: "Casos de teste", value: data.testCases.length, icon: FlaskConical, href: "/casos" },
    { label: "Execuções", value: data.runs.length, icon: Play, href: "/execucoes" },
  ];

  const recentRuns = data.runs.slice(0, 6);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background:
              "linear-gradient(90deg, #1f7359 0%, #4fa682 45%, #aedcc4 100%)",
          }}
        />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className={isAdmin ? "bg-accent text-accent-foreground" : undefined}
              >
                {isAdmin ? "Administrador" : "Usuário"}
              </Badge>
              {organizationName ? (
                <span className="text-xs text-muted-foreground">
                  {organizationName}
                </span>
              ) : null}
              {unitName ? (
                <>
                  <span className="text-muted-foreground/50">•</span>
                  <span className="text-xs text-muted-foreground">{unitName}</span>
                </>
              ) : null}
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
              Bem-vindo(a), {user?.name?.split(" ")[0] ?? "usuário"}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Panorama do módulo de avaliação: catálogo, estrutura e execuções
              recentes em um só lugar.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/organizacoes" />}
            >
              Organizações
            </Button>
            <Button nativeButton={false} render={<Link href="/metricas" />}>
              Métricas
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ?? Array.from({ length: 8 }).map((_, index) => (
              <Card key={index} className="gap-3">
                <CardContent>
                  <Skeleton className="size-9 rounded-lg" />
                </CardContent>
                <CardContent className="space-y-1.5 pt-0">
                  <Skeleton className="h-7 w-12" />
                  <Skeleton className="h-3 w-20" />
                </CardContent>
              </Card>
            ))
          : stats.map((stat) => <StatCard key={stat.href} {...stat} />)}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Execuções recentes</CardTitle>
            <CardDescription>
              Últimos disparos de avaliação registrados.
            </CardDescription>
            <CardAction>
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/execucoes" />}
              >
                Ver todas
                <ArrowRight />
              </Button>
            </CardAction>
          </CardHeader>
          {loading ? (
            <CardContent className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </CardContent>
          ) : recentRuns.length === 0 ? (
            <CardContent>
              <EmptyState
                title="Nenhuma execução ainda"
                description="Dispare uma avaliação a partir de uma coleção ou caso de teste."
                action={
                  <Button nativeButton={false} render={<Link href="/execucoes" />}>
                    Ir para execuções
                  </Button>
                }
              />
            </CardContent>
          ) : (
            <ul className="divide-y divide-border">
              {recentRuns.map((run) => {
                const meta = RUN_STATUS[run.status];
                return (
                  <li key={run.id} className="flex items-center gap-4 px-4 py-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted font-mono text-[11px] text-muted-foreground">
                      {shortId(run.id, 4)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {run.test_collection_id
                          ? "Execução de coleção"
                          : "Execução de caso"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {relativeTime(run.created_at)} · {run.progress}% concluído
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONE_CLASS[meta.tone]}`}
                    >
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Fluxo recomendado</CardTitle>
            <CardDescription>
              Ordem de cadastro para uma avaliação completa.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol>
              {FLOW.map((step, index) => (
                <li key={step.href} className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="grid size-6 place-items-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
                      {index + 1}
                    </span>
                    {index < FLOW.length - 1 ? (
                      <span className="h-5 w-px bg-border" />
                    ) : null}
                  </div>
                  <Link
                    href={step.href}
                    className="py-1 text-sm text-foreground/80 hover:text-brand-700"
                  >
                    {step.label}
                  </Link>
                </li>
              ))}
            </ol>
          </CardContent>
          <CardContent>
            <div className="flex items-start gap-2 rounded-lg border border-brand-100 bg-brand-50 px-3 py-2.5 text-xs text-brand-800">
              <Sparkles className="mt-0.5 size-4 shrink-0" />
              <p>
                Avaliações escalares (número/booleano) são resolvidas de forma
                determinística; textos seguem para o modelo juiz.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
