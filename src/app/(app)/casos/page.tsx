"use client";

import { useCallback, useState } from "react";
import { FlaskConical, Link2, LoaderCircle, Pencil, Plus, Trash, Unlink2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { useCatalog } from "@/components/catalog/use-catalog";
import { useOptions } from "@/components/catalog/use-options";
import { ConfirmDialog } from "@/components/confirm-dialog";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type {
  AiModelRead,
  CollectionRead,
  MetricRead,
  TestCaseDetailRead,
  TestCaseRead,
} from "@/lib/types";

export default function CasosPage() {
  const { isAdmin } = useAuth();
  const collections = useOptions<CollectionRead>("/collections");
  const models = useOptions<AiModelRead>("/models");
  const metrics = useOptions<MetricRead>("/metrics");
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<TestCaseRead>(
      "/test-cases",
      useCallback((item: TestCaseRead) => `${item.name} ${JSON.stringify(item.metadata ?? {})}`, []),
    );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TestCaseRead | null>(null);
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [expectedResponse, setExpectedResponse] = useState("");
  const [judgeModelId, setJudgeModelId] = useState<string | null>(null);
  const [metadataText, setMetadataText] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<TestCaseRead | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [metricsCase, setMetricsCase] = useState<TestCaseRead | null>(null);
  const [attached, setAttached] = useState<string[]>([]);
  const [metricsLoading, setMetricsLoading] = useState(false);

  function openCreate() {
    setEditing(null);
    setCollectionId(null);
    setName("");
    setExpectedResponse("");
    setJudgeModelId(null);
    setMetadataText("");
    setFormError(null);
    setOpen(true);
  }

  function openEdit(item: TestCaseRead) {
    const metadata = item.metadata ?? {};
    setEditing(item);
    setCollectionId(item.collection_id);
    setName(item.name);
    setExpectedResponse(typeof metadata.expected_response === "string" ? metadata.expected_response : "");
    setJudgeModelId(typeof metadata.judge_model_id === "string" ? metadata.judge_model_id : null);
    setMetadataText(Object.keys(metadata).length ? JSON.stringify(metadata, null, 2) : "");
    setFormError(null);
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let parsedMetadata: Record<string, unknown> | null = null;
    if (metadataText.trim()) {
      try {
        const value: unknown = JSON.parse(metadataText);
        if (!value || typeof value !== "object" || Array.isArray(value)) {
          throw new Error("objeto");
        }
        parsedMetadata = value as Record<string, unknown>;
      } catch {
        setFormError("Metadata deve ser um objeto JSON válido.");
        return;
      }
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: name.trim(),
        metadata: parsedMetadata,
        expected_response: expectedResponse.trim() || null,
        judge_model_id: judgeModelId,
        ...(editing ? {} : { collection_id: collectionId }),
      };
      if (editing) {
        await api.patch<TestCaseRead>(`/test-cases/${editing.id}`, payload);
        toast.success("Caso de teste atualizado.");
      } else {
        await api.post<TestCaseRead>("/test-cases", payload);
        toast.success("Caso de teste criado.");
      }
      setOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar o caso de teste.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/test-cases/${deleting.id}`);
      toast.success("Caso de teste removido.");
      setDeleting(null);
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao remover o caso de teste.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  async function openMetrics(item: TestCaseRead) {
    setMetricsCase(item);
    setAttached([]);
    setMetricsLoading(true);
    try {
      const detail = await api.get<TestCaseDetailRead>(`/test-cases/${item.id}`);
      setAttached(detail.metrics.map((metric) => metric.id));
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Falha ao carregar métricas.");
    } finally {
      setMetricsLoading(false);
    }
  }

  async function toggleMetric(metricId: string) {
    if (!metricsCase) return;
    const isAttached = attached.includes(metricId);
    try {
      if (isAttached) {
        await api.del(`/test-cases/${metricsCase.id}/metrics/${metricId}`);
        toast.success("Métrica desanexada.");
      } else {
        await api.post(`/test-cases/${metricsCase.id}/metrics/${metricId}`);
        toast.success("Métrica anexada.");
      }
      setAttached((current) =>
        isAttached ? current.filter((id) => id !== metricId) : [...current, metricId],
      );
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao atualizar a métrica.",
      );
    }
  }

  const collectionName = (id: string) =>
    collections.find((item) => item.id === id)?.name ?? "Coleção";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Avaliação</Badge>}
        title="Casos de teste"
        description="Perguntas, respostas esperadas e métricas associadas a cada avaliação."
        actions={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus />
              Novo caso
            </Button>
          ) : undefined
        }
      />

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <CatalogToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Buscar por nomeâ€¦"
        shown={filtered.length}
        total={items.length}
        noun={items.length === 1 ? "caso de teste" : "casos de teste"}
        onReload={() => void reload()}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="gap-4 p-5">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-full" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="size-5" />}
          title={items.length === 0 ? "Nenhum caso de teste cadastrado" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Crie casos de teste dentro de uma coleção para definir o que será avaliado."
              : "Ajuste a busca para encontrar outro caso."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus />
                Novo caso
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <FlaskConical className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">{item.name}</h3>
                  <p className="truncate text-xs text-brand-700">{collectionName(item.collection_id)}</p>
                </div>
                {isAdmin ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label="Editar caso" title="Editar" onClick={() => openEdit(item)}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Gerenciar métricas"
                      title="Métricas"
                      onClick={() => void openMetrics(item)}
                    >
                      <Link2 />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover caso"
                      title="Remover"
                      className="text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => setDeleting(item)}
                    >
                      <Trash />
                    </Button>
                  </div>
                ) : null}
              </div>
              {item.metadata && Object.keys(item.metadata).length > 0 ? (
                <pre className="max-h-24 overflow-auto rounded-md bg-muted p-2 font-mono text-[11px] text-muted-foreground">
                  {JSON.stringify(item.metadata, null, 2)}
                </pre>
              ) : (
                <p className="flex-1 text-sm text-muted-foreground/70">Sem metadados adicionais.</p>
              )}
              <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                Criado em {formatDate(item.created_at)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar caso de teste" : "Novo caso de teste"}</DialogTitle>
            <DialogDescription>
              Defina a entrada avaliada, a resposta esperada e o modelo juiz.
            </DialogDescription>
          </DialogHeader>
          <form
            id="case-form"
            onSubmit={handleSubmit}
            className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1"
          >
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            {!editing ? (
              <Field label="Coleção" required>
                <Select value={collectionId} onValueChange={setCollectionId}>
                  <SelectTrigger id="case-collection" className="w-full">
                    <SelectValue placeholder="Selecione uma coleção" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : null}
            <Field label="Nome" htmlFor="case-name" required>
              <Input
                id="case-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Edital com campos obrigatórios"
                required
                maxLength={255}
              />
            </Field>
            <Field label="Resposta esperada" htmlFor="case-expected" hint="Opcional. Usada como referência pela avaliação.">
              <Textarea
                id="case-expected"
                value={expectedResponse}
                onChange={(event) => setExpectedResponse(event.target.value)}
                placeholder="Descreva a resposta esperadaâ€¦"
              />
            </Field>
            <Field label="Modelo juiz" hint="Opcional. Usado quando o caso exige avaliação semÁ¢ntica.">
              <Select value={judgeModelId} onValueChange={setJudgeModelId}>
                <SelectTrigger id="case-judge" className="w-full">
                  <SelectValue placeholder="Usar padrão" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.id} value={model.id}>{model.code_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Metadata (JSON)" htmlFor="case-metadata" hint="Opcional. Objeto JSON com dados extras do caso.">
              <Textarea
                id="case-metadata"
                value={metadataText}
                onChange={(event) => setMetadataText(event.target.value)}
                placeholder='{"input": "..."}'
                className="font-mono text-[13px]"
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="case-form" disabled={saving || (!editing && !collectionId)}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              {editing ? "Salvar alterações" : "Criar caso"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={metricsCase !== null} onOpenChange={(value) => { if (!value) setMetricsCase(null); }}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Métricas do caso</DialogTitle>
            <DialogDescription>
              Anexe ou remova métricas de{" "}
              <span className="font-medium text-foreground">{metricsCase?.name}</span>.
            </DialogDescription>
          </DialogHeader>
          {metricsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
              ))}
            </div>
          ) : metrics.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma métrica cadastrada no catálogo.</p>
          ) : (
            <div className="flex max-h-[55vh] flex-col gap-2 overflow-y-auto">
              {metrics.map((metric) => {
                const isAttached = attached.includes(metric.id);
                return (
                  <div key={metric.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{metric.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{metric.criteria}</p>
                    </div>
                    <Button
                      variant={isAttached ? "outline" : "default"}
                      size="sm"
                      onClick={() => void toggleMetric(metric.id)}
                    >
                      {isAttached ? <Unlink2 /> : <Link2 />}
                      {isAttached ? "Remover" : "Anexar"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(value) => {
          if (!value) setDeleting(null);
        }}
        title="Remover caso de teste"
        description={
          <>
            O caso <span className="font-semibold text-foreground">{deleting?.name}</span> será removido da coleção.
          </>
        }
        busy={deletingBusy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}


