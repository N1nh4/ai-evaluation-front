"use client";

import { useCallback, useState } from "react";
import { Cpu, LoaderCircle, Pencil, Plus, Trash } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { CatalogToolbar } from "@/components/catalog/catalog-toolbar";
import { useCatalog } from "@/components/catalog/use-catalog";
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
import { ApiError, api } from "@/lib/api";
import { formatDate, shortId } from "@/lib/format";
import type { AiModelRead } from "@/lib/types";

export default function ModelosPage() {
  const { isAdmin } = useAuth();
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<AiModelRead>(
      "/models",
      useCallback((item: AiModelRead) => `${item.code_name}`, []),
    );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AiModelRead | null>(null);
  const [codeName, setCodeName] = useState("");
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AiModelRead | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  function openCreate() {
    setEditing(null);
    setCodeName("");
    setActive(true);
    setFormError(null);
    setOpen(true);
  }

  function openEdit(model: AiModelRead) {
    setEditing(model);
    setCodeName(model.code_name);
    setActive(model.active);
    setFormError(null);
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = { code_name: codeName.trim(), active };
      if (editing) {
        await api.patch<AiModelRead>(`/models/${editing.id}`, payload);
        toast.success("Modelo atualizado.");
      } else {
        await api.post<AiModelRead>("/models", payload);
        toast.success("Modelo criado.");
      }
      setOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar o modelo.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/models/${deleting.id}`);
      toast.success("Modelo removido.");
      setDeleting(null);
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao remover o modelo.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Catálogo</Badge>}
        title="Modelos de IA"
        description="Modelos juízes disponíveis para avaliações semÁ¢nticas (LLM-as-a-Judge)."
        actions={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus />
              Novo modelo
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
        placeholder="Buscar por códigoâ€¦"
        shown={filtered.length}
        total={items.length}
        noun={items.length === 1 ? "modelo" : "modelos"}
        onReload={() => void reload()}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="gap-4 p-5">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Cpu className="size-5" />}
          title={items.length === 0 ? "Nenhum modelo cadastrado" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Cadastre um modelo juiz para habilitar avaliações semÁ¢nticas."
              : "Ajuste a busca para encontrar outro modelo."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus />
                Novo modelo
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((model) => (
            <Card key={model.id} className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <Cpu className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-mono text-sm font-semibold text-foreground">
                    {model.code_name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {shortId(model.id, 8)}
                  </p>
                </div>
                {isAdmin ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label="Editar modelo" title="Editar" onClick={() => openEdit(model)}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover modelo"
                      title="Remover"
                      className="text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => setDeleting(model)}
                    >
                      <Trash />
                    </Button>
                  </div>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className={model.active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}
                >
                  {model.active ? "Ativo" : "Inativo"}
                </Badge>
              </div>
              <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                Criado em {formatDate(model.created_at)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar modelo" : "Novo modelo"}</DialogTitle>
            <DialogDescription>
              Informe o código que identifica o modelo juiz na configuração.
            </DialogDescription>
          </DialogHeader>
          <form id="model-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <Field
              label="Código do modelo"
              htmlFor="model-code"
              required
              hint="Letras, números, _, . ou -. Ex.: gpt-4o-mini"
            >
              <Input
                id="model-code"
                value={codeName}
                onChange={(event) => setCodeName(event.target.value)}
                placeholder="gpt-4o-mini"
                required
                maxLength={64}
                className="font-mono"
              />
            </Field>
            <Field label="Status" required>
              <Select value={active ? "true" : "false"} onValueChange={(value) => setActive(value === "true")}>
                <SelectTrigger id="model-active" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Ativo</SelectItem>
                  <SelectItem value="false">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="model-form" disabled={saving}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              {editing ? "Salvar alterações" : "Criar modelo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(value) => {
          if (!value) setDeleting(null);
        }}
        title="Remover modelo"
        description={
          <>
            O modelo <span className="font-semibold text-foreground">{deleting?.code_name}</span> será removido do catálogo. Casos de teste que o utilizam podem ser afetados.
          </>
        }
        busy={deletingBusy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}


