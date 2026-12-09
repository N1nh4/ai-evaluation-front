"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChartNoAxesColumnIncreasing, LoaderCircle, Play, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { useCatalog } from "@/components/catalog/use-catalog";
import { useOptions } from "@/components/catalog/use-options";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, relativeTime, shortId } from "@/lib/format";
import type {
  CollectionRead,
  TestCaseRead,
  TestRunRead,
  TestRunStatus,
} from "@/lib/types";

const STATUS_LABEL: Record<TestRunStatus, string> = {
  PENDING: "Pendente",
  RUNNING: "Em execução",
  COMPLETED: "Concluída",
  FAILED: "Falhou",
};

const STATUS_CLASS: Record<TestRunStatus, string> = {
  PENDING: "bg-muted text-muted-foreground",
  RUNNING: "bg-sky-100 text-sky-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-rose-100 text-rose-700",
};

export default function ExecucoesPage() {
  const { isAdmin } = useAuth();
  const collections = useOptions<CollectionRead>("/collections");
  const testCases = useOptions<TestCaseRead>("/test-cases");
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<TestRunRead>(
      "/test-runs",
      useCallback(
        (item: TestRunRead) =>
          `${item.id} ${item.status} ${item.test_collection_id ?? ""} ${item.test_case_id ?? ""}`,
        [],
      ),
    );

  const [statusFilter, setStatusFilter] = useState<TestRunStatus | "ALL">("ALL");
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<"collection" | "case">("collection");
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [triggering, setTriggering] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const hasActive = items.some(
    (run) => run.status === "PENDING" || run.status === "RUNNING",
  );

  useEffect(() => {
    if (!hasActive) return;
    const timer = window.setInterval(() => void reload(), 4000);
    return () => window.clearInterval(timer);
  }, [hasActive, reload]);

  function openCreate() {
    setTarget("collection");
    setCollectionId(null);
    setCaseId(null);
    setFormError(null);
    setOpen(true);
  }

  async function handleTrigger(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const selectedId = target === "collection" ? collectionId : caseId;
    if (!selectedId) {
      setFormError("Selecione uma coleção ou um caso de teste.");
      return;
    }
    setTriggering(true);
    try {
      const payload =
        target === "collection"
          ? { collection_id: selectedId }
          : { test_case_id: selectedId };
      const response = await api.post<TestRunRead | TestRunRead[]>("/test-runs", payload);
      const count = Array.isArray(response) ? response.length : 1;
      toast.success(count === 1 ? "Execução iniciada." : `${count} execuções iniciadas.`);
      setOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao iniciar a execução.",
      );
    } finally {
      setTriggering(false);
    }
  }

  const visible = filtered.filter(
    (run) => statusFilter === "ALL" || run.status === statusFilter,
  );
  const collectionName = (id: string | null) =>
    collections.find((item) => item.id === id)?.name ?? "Caso avulso";
  const caseName = (id: string | null) =>
    testCases.find((item) => item.id === id)?.name ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Avaliação</Badge>}
        title="Execuções"
        description="Disparo e acompanhamento das avaliações em andamento ou concluídas."
        actions={
          <Button variant="outline" onClick={() => void reload()}>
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
        <CatalogToolbar
          search={search}
          onSearch={setSearch}
          placeholder="Buscar por ID ou statusâ€¦"
          shown={visible.length}
          total={items.length}
          noun={items.length === 1 ? "execução" : "execuções"}
          onReload={() => void reload()}
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as TestRunStatus | "ALL")}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filtrar por status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos os status</SelectItem>
            <SelectItem value="PENDING">Pendente</SelectItem>
            <SelectItem value="RUNNING">Em execução</SelectItem>
            <SelectItem value="COMPLETED">Concluída</SelectItem>
            <SelectItem value="FAILED">Falhou</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActive ? (
        <div className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <LoaderCircle className="size-4 animate-spin" />
          Atualizando execuções ativas automaticamenteâ€¦
        </div>
      ) : null}

      {loading && items.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="gap-4 p-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-2 w-full" />
            </Card>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<ChartNoAxesColumnIncreasing className="size-5" />}
          title={items.length === 0 ? "Nenhuma execução registrada" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Inicie uma execução a partir de uma coleção ou de um caso de teste."
              : "Ajuste a busca ou o filtro de status."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Play />
                Nova execução
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((run) => (
            <Card key={run.id} className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {caseName(run.test_case_id) ?? collectionName(run.test_collection_id)}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {shortId(run.id, 8)}
                  </p>
                </div>
                <Badge variant="secondary" className={STATUS_CLASS[run.status]}>
                  {STATUS_LABEL[run.status]}
                </Badge>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progresso</span>
                  <span>{Math.round(run.progress)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, run.progress))}%` }}
                  />
                </div>
              </div>
              {run.error_message ? (
                <p className="rounded-md bg-rose-50 p-2 text-xs text-rose-700">
                  {run.error_message}
                </p>
              ) : null}
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <span title={formatDateTime(run.created_at)}>{relativeTime(run.created_at)}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  render={<Link href={`/resultados?run=${run.id}`} />}
                >
                  Resultados
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova execução</DialogTitle>
            <DialogDescription>
              Escolha uma coleção completa ou um caso específico para avaliar.
            </DialogDescription>
          </DialogHeader>
          <form id="run-form" onSubmit={handleTrigger} className="flex flex-col gap-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <Field label="Tipo de execução" required>
              <Select
                value={target}
                onValueChange={(value) => {
                  setTarget(value as "collection" | "case");
                  setCollectionId(null);
                  setCaseId(null);
                }}
              >
                <SelectTrigger id="run-target" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="collection">Coleção completa</SelectItem>
                  <SelectItem value="case">Caso específico</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {target === "collection" ? (
              <Field label="Coleção" required>
                <Select value={collectionId} onValueChange={setCollectionId}>
                  <SelectTrigger id="run-collection" className="w-full">
                    <SelectValue placeholder="Selecione uma coleção" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : (
              <Field label="Caso de teste" required>
                <Select value={caseId} onValueChange={setCaseId}>
                  <SelectTrigger id="run-case" className="w-full">
                    <SelectValue placeholder="Selecione um caso" />
                  </SelectTrigger>
                  <SelectContent>
                    {testCases.map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="run-form" disabled={triggering}>
              {triggering ? <LoaderCircle className="animate-spin" /> : <Play />}
              Iniciar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


