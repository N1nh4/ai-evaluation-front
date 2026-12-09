"use client";

import { useCallback, useState } from "react";
import { Layers, LoaderCircle, Pencil, Plus, Trash } from "lucide-react";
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
import type { ApplicationRead, CollectionRead } from "@/lib/types";

export default function ColecoesPage() {
  const { isAdmin } = useAuth();
  const applications = useOptions<ApplicationRead>("/applications");
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<CollectionRead>(
      "/collections",
      useCallback(
        (item: CollectionRead) => `${item.name} ${item.description ?? ""}`,
        [],
      ),
    );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CollectionRead | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CollectionRead | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  function openCreate() {
    setEditing(null);
    setApplicationId(null);
    setName("");
    setDescription("");
    setFormError(null);
    setOpen(true);
  }

  function openEdit(item: CollectionRead) {
    setEditing(item);
    setApplicationId(item.application_id);
    setName(item.name);
    setDescription(item.description ?? "");
    setFormError(null);
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        ...(editing ? {} : { application_id: applicationId }),
      };
      if (editing) {
        await api.patch<CollectionRead>(`/collections/${editing.id}`, payload);
        toast.success("Coleção atualizada.");
      } else {
        await api.post<CollectionRead>("/collections", payload);
        toast.success("Coleção criada.");
      }
      setOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar a coleção.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/collections/${deleting.id}`);
      toast.success("Coleção removida.");
      setDeleting(null);
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao remover a coleção.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  const applicationName = (id: string) =>
    applications.find((item) => item.id === id)?.name ?? "Aplicação";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Avaliação</Badge>}
        title="Coleções"
        description="Agrupamentos de casos de teste por aplicação, usados para disparar execuções."
        actions={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus />
              Nova coleção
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
        placeholder="Buscar por nome ou descriçãoâ€¦"
        shown={filtered.length}
        total={items.length}
        noun={items.length === 1 ? "coleção" : "coleções"}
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
          icon={<Layers className="size-5" />}
          title={items.length === 0 ? "Nenhuma coleção cadastrada" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Crie uma coleção para agrupar casos de teste e iniciar avaliações."
              : "Ajuste a busca para encontrar outra coleção."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus />
                Nova coleção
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
                  <Layers className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">{item.name}</h3>
                  <p className="truncate text-xs text-brand-700">{applicationName(item.application_id)}</p>
                </div>
                {isAdmin ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label="Editar coleção" title="Editar" onClick={() => openEdit(item)}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover coleção"
                      title="Remover"
                      className="text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => setDeleting(item)}
                    >
                      <Trash />
                    </Button>
                  </div>
                ) : null}
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                {item.description || <span className="text-muted-foreground/70">Sem descrição.</span>}
              </p>
              <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                Criada em {formatDate(item.created_at)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar coleção" : "Nova coleção"}</DialogTitle>
            <DialogDescription>
              A aplicação é definida na criação e não pode ser alterada depois.
            </DialogDescription>
          </DialogHeader>
          <form id="collection-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            {!editing ? (
              <Field label="Aplicação" required>
                <Select value={applicationId} onValueChange={setApplicationId}>
                  <SelectTrigger id="collection-application" className="w-full">
                    <SelectValue placeholder="Selecione uma aplicação" />
                  </SelectTrigger>
                  <SelectContent>
                    {applications.map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : null}
            <Field label="Nome" htmlFor="collection-name" required>
              <Input
                id="collection-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Editais 2026"
                required
                maxLength={255}
              />
            </Field>
            <Field label="Descrição" htmlFor="collection-description">
              <Textarea
                id="collection-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Opcional. Descreva o escopo da coleção."
                maxLength={1000}
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="collection-form" disabled={saving || (!editing && !applicationId)}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              {editing ? "Salvar alterações" : "Criar coleção"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(value) => {
          if (!value) setDeleting(null);
        }}
        title="Remover coleção"
        description={
          <>
            A coleção <span className="font-semibold text-foreground">{deleting?.name}</span> será removida. Casos de teste associados podem ser afetados.
          </>
        }
        busy={deletingBusy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}


