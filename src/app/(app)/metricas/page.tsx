"use client";

import { useCallback, useMemo, useState } from "react";
import { Gauge, LoaderCircle, Pencil, Plus, Trash } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { useCatalog } from "@/components/catalog/use-catalog";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { formatDate, formatNumber } from "@/lib/format";
import type { MetricRead, ValueKind } from "@/lib/types";

type ModeFilter = "all" | "deterministic" | "semantic";

interface MetricForm {
  name: string;
  criteria: string;
  evaluation_steps: string;
  threshold: string;
  extraction_query: string;
  value_kind: ValueKind | null;
  expected_boolean: boolean | null;
}

const EMPTY_FORM: MetricForm = {
  name: "",
  criteria: "",
  evaluation_steps: "",
  threshold: "0",
  extraction_query: "",
  value_kind: null,
  expected_boolean: null,
};

function toForm(metric: MetricRead): MetricForm {
  return {
    name: metric.name,
    criteria: metric.criteria,
    evaluation_steps: metric.evaluation_steps ?? "",
    threshold: String(metric.threshold),
    extraction_query: metric.extraction_query,
    value_kind: metric.value_kind ?? null,
    expected_boolean: metric.expected_boolean ?? null,
  };
}

function toPayload(form: MetricForm) {
  return {
    name: form.name.trim(),
    criteria: form.criteria.trim(),
    evaluation_steps: form.evaluation_steps.trim() || null,
    threshold: form.threshold.trim() === "" ? 0 : Number(form.threshold),
    extraction_query: form.extraction_query.trim(),
    value_kind: form.value_kind,
    expected_boolean: form.expected_boolean,
  };
}

function isDeterministic(metric: MetricRead): boolean {
  return metric.value_kind === "number" || metric.value_kind === "boolean";
}

const VALUE_KIND_LABEL: Record<ValueKind, string> = {
  number: "Número",
  boolean: "Booleano",
};

export default function MetricasPage() {
  const { isAdmin } = useAuth();
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<MetricRead>(
      "/metrics",
      useCallback(
        (item: MetricRead) =>
          `${item.name} ${item.criteria} ${item.extraction_query} ${item.value_kind ?? ""}`,
        [],
      ),
    );

  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MetricRead | null>(null);
  const [form, setForm] = useState<MetricForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MetricRead | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const displayed = useMemo(() => {
    if (modeFilter === "all") return filtered;
    return filtered.filter((metric) =>
      modeFilter === "deterministic"
        ? isDeterministic(metric)
        : !isDeterministic(metric),
    );
  }, [filtered, modeFilter]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(metric: MetricRead) {
    setEditing(metric);
    setForm(toForm(metric));
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      if (editing) {
        await api.patch<MetricRead>(`/metrics/${editing.id}`, toPayload(form));
        toast.success("Métrica atualizada.");
      } else {
        await api.post<MetricRead>("/metrics", toPayload(form));
        toast.success("Métrica criada.");
      }
      setFormOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar a métrica.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/metrics/${deleting.id}`);
      setDeleting(null);
      toast.success("Métrica removida.");
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao remover a métrica.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            Catálogo
          </Badge>
        }
        title="Métricas"
        description="Critérios de avaliação. Métricas escalares rodam de forma determinística; as demais usam o modelo juiz."
        actions={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus />
              Nova métrica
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
        placeholder="Buscar por nome, critério ou extraçãoâ€¦"
        shown={displayed.length}
        total={items.length}
        noun={items.length === 1 ? "métrica" : "métricas"}
        onReload={() => void reload()}
      />

      <Tabs
        value={modeFilter}
        onValueChange={(value) => setModeFilter(value as ModeFilter)}
      >
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="deterministic">Determinísticas</TabsTrigger>
          <TabsTrigger value="semantic">LLM-as-a-Judge</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="gap-4 p-5">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </Card>
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<Gauge className="size-5" />}
          title={
            items.length === 0 ? "Nenhuma métrica cadastrada" : "Nada encontrado"
          }
          description={
            items.length === 0
              ? "Crie métricas para definir o que será avaliado em cada caso de teste."
              : "Ajuste a busca ou o filtro de tipo para encontrar outra métrica."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus />
                Nova métrica
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {displayed.map((metric) => {
            const deterministic = isDeterministic(metric);
            return (
              <Card key={metric.id} className="flex h-full flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <Gauge className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {metric.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className={
                          deterministic
                            ? "bg-sky-100 text-sky-700"
                            : "bg-accent text-accent-foreground"
                        }
                      >
                        {deterministic ? "Determinística" : "LLM-as-a-Judge"}
                      </Badge>
                      {metric.value_kind ? (
                        <Badge variant="outline">
                          {VALUE_KIND_LABEL[metric.value_kind]}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  {isAdmin ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Editar métrica"
                        title="Editar"
                        onClick={() => openEdit(metric)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remover métrica"
                        title="Remover"
                        className="text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                        onClick={() => {
                          setFormError(null);
                          setDeleting(metric);
                        }}
                      >
                        <Trash />
                      </Button>
                    </div>
                  ) : null}
                </div>

                <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {metric.criteria}
                </p>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Limiar</dt>
                    <dd className="font-medium text-foreground">
                      {formatNumber(metric.threshold)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Esperado</dt>
                    <dd className="font-medium text-foreground">
                      {metric.expected_boolean === null ||
                      metric.expected_boolean === undefined
                        ? "â€”"
                        : metric.expected_boolean
                          ? "Verdadeiro"
                          : "Falso"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">Extração (JMESPath)</dt>
                    <dd className="truncate font-mono text-[11px] text-foreground">
                      {metric.extraction_query}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span>Criada em {formatDate(metric.created_at)}</span>
                  {metric.evaluation_steps ? (
                    <span className="text-brand-700">Com passos de avaliação</span>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar métrica" : "Nova métrica"}
            </DialogTitle>
            <DialogDescription>
              Defina o critério, como extrair o valor e o limiar de aprovação.
            </DialogDescription>
          </DialogHeader>
          <form
            id="metric-form"
            onSubmit={handleSubmit}
            className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1"
          >
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <Field label="Nome" htmlFor="metric-name" required>
              <Input
                id="metric-name"
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="Ex.: Aderência ao formato esperado"
                required
                maxLength={255}
              />
            </Field>

            <Field
              label="Critério"
              htmlFor="metric-criteria"
              required
              hint="Descrição do que o juiz deve considerar ao avaliar."
            >
              <Textarea
                id="metric-criteria"
                value={form.criteria}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, criteria: event.target.value }))
                }
                placeholder="A resposta deve conter os campos obrigatórios do editalâ€¦"
                required
              />
            </Field>

            <Field
              label="Passos de avaliação"
              htmlFor="metric-steps"
              hint="Opcional. Passos que orientam o raciocínio do modelo juiz."
            >
              <Textarea
                id="metric-steps"
                value={form.evaluation_steps}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    evaluation_steps: event.target.value,
                  }))
                }
                placeholder="1. Identifique os camposâ€¦ 2. Compare com o esperadoâ€¦"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Tipo de valor"
                hint="SemÁ¢ntico = avaliação pelo juiz."
              >
                <Select
                  value={form.value_kind}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      value_kind: (value as ValueKind | null) ?? null,
                      expected_boolean:
                        value === "boolean" ? (prev.expected_boolean ?? null) : null,
                    }))
                  }
                >
                  <SelectTrigger id="metric-kind" className="w-full">
                    <SelectValue placeholder="SemÁ¢ntico (LLM)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="number">Número</SelectItem>
                    <SelectItem value="boolean">Booleano</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Limiar" htmlFor="metric-threshold" required>
                <Input
                  id="metric-threshold"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.threshold}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      threshold: event.target.value,
                    }))
                  }
                  required
                />
              </Field>

              <Field label="Valor esperado" hint="Usado em métricas booleanas.">
                <Select
                  value={form.expected_boolean}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      expected_boolean: (value as boolean | null) ?? null,
                    }))
                  }
                >
                  <SelectTrigger
                    id="metric-expected"
                    className="w-full"
                    disabled={form.value_kind !== "boolean"}
                  >
                    <SelectValue placeholder="Não se aplica" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={true}>Verdadeiro</SelectItem>
                    <SelectItem value={false}>Falso</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field
              label="Consulta de extração"
              htmlFor="metric-extraction"
              required
              hint="JMESPath para extrair o valor do JSON de resposta da aplicação."
            >
              <Input
                id="metric-extraction"
                value={form.extraction_query}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    extraction_query: event.target.value,
                  }))
                }
                placeholder="data.items[0].status"
                className="font-mono text-[13px]"
                required
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form="metric-form" disabled={saving}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              {editing ? "Salvar alterações" : "Criar métrica"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remover métrica</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            A métrica{" "}
            <span className="font-semibold text-foreground">{deleting?.name}</span>{" "}
            será removida do catálogo. Casos de teste que a utilizam podem ser
            afetados. Deseja continuar?
          </p>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              disabled={deletingBusy}
              onClick={() => void handleDelete()}
            >
              {deletingBusy ? <LoaderCircle className="animate-spin" /> : null}
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


