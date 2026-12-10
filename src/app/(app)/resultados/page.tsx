"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  RefreshCw,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { useOptions } from "@/components/catalog/use-options";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, shortId } from "@/lib/format";
import type { Page, TestResultRead, TestRunRead } from "@/lib/types";

const PAGE_SIZE = 50;

function ResultadosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const runs = useOptions<TestRunRead>("/test-runs");

  const paramRun = searchParams.get("run");
  const runId = paramRun && runs.some((run) => run.id === paramRun) ? paramRun : runs[0]?.id ?? null;

  const [data, setData] = useState<Page<TestResultRead> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [passedFilter, setPassedFilter] = useState<"ALL" | "PASS" | "FAIL" | "ERROR">("ALL");

  const load = useCallback(async () => {
    if (!runId) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setData(
        await api.get<Page<TestResultRead>>(`/test-runs/${runId}/results`, {
          params: { limit: PAGE_SIZE, offset },
        }),
      );
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Falha ao carregar os resultados.");
    } finally {
      setLoading(false);
    }
  }, [runId, offset]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setOffset(0);
  }, [runId]);

  const results = useMemo(() => data?.items ?? [], [data]);
  const visible = useMemo(() => {
    return results.filter((item) => {
      if (passedFilter === "PASS") return item.passed === true;
      if (passedFilter === "FAIL") return item.passed === false;
      if (passedFilter === "ERROR") return item.error !== null;
      return true;
    });
  }, [results, passedFilter]);

  const summary = useMemo(() => {
    const evaluated = results.filter((item) => item.passed !== null);
    return {
      total: data?.total ?? 0,
      passed: evaluated.filter((item) => item.passed === true).length,
      failed: evaluated.filter((item) => item.passed === false).length,
      errors: results.filter((item) => item.error !== null).length,
    };
  }, [results, data]);

  function selectRun(value: string | null) {
    if (!value) return;
    setOffset(0);
    router.replace(`/resultados?run=${value}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Avaliação</Badge>}
        title="Resultados"
        description="Notas, justificativas e saídas capturadas de cada execução."
        actions={
          <Button
            variant="outline"
            onClick={() => void load()}
            disabled={!runId || loading}
          >
            <RefreshCw className={loading ? "animate-spin" : undefined} />
            Atualizar
          </Button>
        }
      />

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Select value={runId ?? ""} onValueChange={selectRun}>
          <SelectTrigger className="w-full sm:max-w-sm" aria-label="Selecionar execução">
            <SelectValue placeholder="Selecione uma execução" />
          </SelectTrigger>
          <SelectContent>
            {runs.map((run) => (
              <SelectItem key={run.id} value={run.id}>
                {shortId(run.id, 8)} — {formatDateTime(run.created_at)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={passedFilter} onValueChange={(value) => setPassedFilter(value as typeof passedFilter)}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Filtrar resultados">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="PASS">Aprovados</SelectItem>
            <SelectItem value="FAIL">Reprovados</SelectItem>
            <SelectItem value="ERROR">Com erro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {runId ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total de resultados", value: summary.total, icon: ChartNoAxesCombined, tone: "text-brand-600" },
            { label: "Aprovados", value: summary.passed, icon: CircleCheck, tone: "text-emerald-600" },
            { label: "Reprovados", value: summary.failed, icon: CircleX, tone: "text-rose-600" },
            { label: "Com erro", value: summary.errors, icon: CircleX, tone: "text-amber-600" },
          ].map((card) => (
            <Card key={card.label} className="flex items-center gap-4 p-4">
              <span className={`grid size-10 place-items-center rounded-lg bg-muted ${card.tone}`}>
                <card.icon className="size-5" />
              </span>
              <div>
                <p className="text-2xl font-semibold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {!runId ? (
        <EmptyState
          icon={<ChartNoAxesCombined className="size-5" />}
          title="Selecione uma execução"
          description="Escolha uma execução acima para visualizar os resultados avaliados."
          action={
            <Button variant="outline" render={<Link href="/execucoes" />}>
              Ir para execuções
            </Button>
          }
        />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<ChartNoAxesCombined className="size-5" />}
          title="Nenhum resultado encontrado"
          description="Esta execução ainda não produziu resultados ou o filtro não retornou itens."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((result) => (
            <Card key={result.id} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {result.test_case_name ?? shortId(result.test_case_id, 8)}
                    </h3>
                    {result.metric_name ? (
                      <Badge variant="secondary" className="bg-accent text-accent-foreground">
                        {result.metric_name}
                      </Badge>
                    ) : null}
                    {result.model_name ? (
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {result.model_name}
                      </Badge>
                    ) : null}
                    {result.passed === true ? (
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Aprovado</Badge>
                    ) : result.passed === false ? (
                      <Badge variant="secondary" className="bg-rose-100 text-rose-700">Reprovado</Badge>
                    ) : null}
                    {result.error ? (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-700">Erro</Badge>
                    ) : null}
                  </div>
                  {result.reason ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">{result.reason}</p>
                  ) : null}
                  {result.error ? (
                    <p className="rounded-md bg-amber-50 p-2 text-xs text-amber-700">{result.error}</p>
                  ) : null}
                  <div className="grid gap-3 text-xs lg:grid-cols-2">
                    <div className="rounded-md bg-muted/60 p-2.5">
                      <p className="mb-1 font-medium text-foreground">Saída obtida</p>
                      <p className="whitespace-pre-wrap break-words text-muted-foreground">
                        {result.actual_output ?? "?"}
                      </p>
                    </div>
                    <div className="rounded-md bg-muted/60 p-2.5">
                      <p className="mb-1 font-medium text-foreground">Saída esperada</p>
                      <p className="whitespace-pre-wrap break-words text-muted-foreground">
                        {result.expected_output ?? "?"}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-right text-xs text-muted-foreground">
                  {result.score !== null ? (
                    <span className="text-lg font-semibold text-foreground">
                      {result.score.toLocaleString("pt-BR", { maximumFractionDigits: 3 })}
                    </span>
                  ) : null}
                  {result.threshold !== null ? <span>Limite: {result.threshold}</span> : null}
                  {result.mode ? <span>{result.mode}</span> : null}
                  <span>{formatDateTime(result.created_at)}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {data && data.total > PAGE_SIZE ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset((current) => Math.max(0, current - PAGE_SIZE))}
          >
            <ChevronLeft />
            Anterior
          </Button>
          <span className="text-xs text-muted-foreground">
            {offset + 1}–{Math.min(offset + PAGE_SIZE, data.total)} de {data.total}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={offset + PAGE_SIZE >= data.total}
            onClick={() => setOffset((current) => current + PAGE_SIZE)}
          >
            Próxima
            <ChevronRight />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default function ResultadosPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <ResultadosContent />
    </Suspense>
  );
}
