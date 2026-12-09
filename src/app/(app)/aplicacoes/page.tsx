"use client";

import { useCallback, useState } from "react";
import { AppWindow, LoaderCircle, Pencil, Plus, Trash } from "lucide-react";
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
import type { ApplicationRead, UnitRead } from "@/lib/types";

export default function AplicacoesPage() {
  const { isAdmin } = useAuth();
  const units = useOptions<UnitRead>("/units");
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<ApplicationRead>(
      "/applications",
      useCallback(
        (item: ApplicationRead) => `${item.name} ${item.base_url} ${item.description ?? ""}`,
        [],
      ),
    );

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ApplicationRead | null>(null);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<ApplicationRead | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  function openCreate() {
    setEditing(null);
    setUnitId(null);
    setName("");
    setDescription("");
    setBaseUrl("");
    setFormError(null);
    setOpen(true);
  }

  function openEdit(item: ApplicationRead) {
    setEditing(item);
    setUnitId(item.unit_id);
    setName(item.name);
    setDescription(item.description ?? "");
    setBaseUrl(item.base_url);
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
        base_url: baseUrl.trim(),
        ...(editing ? {} : { unit_id: unitId }),
      };
      if (editing) {
        await api.patch<ApplicationRead>(`/applications/${editing.id}`, payload);
        toast.success("Aplicação atualizada.");
      } else {
        await api.post<ApplicationRead>("/applications", payload);
        toast.success("Aplicação criada.");
      }
      setOpen(false);
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar a aplicação.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.del(`/applications/${deleting.id}`);
      toast.success("Aplicação removida.");
      setDeleting(null);
      await reload();
    } catch (caught) {
      toast.error(
        caught instanceof ApiError ? caught.message : "Falha ao remover a aplicação.",
      );
    } finally {
      setDeletingBusy(false);
    }
  }

  const unitName = (id: string) => units.find((unit) => unit.id === id)?.name ?? "Unidade";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Catálogo</Badge>}
        title="Aplicações"
        description="Plataformas de IA que serão avaliadas, com a URL base das requisições."
        actions={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus />
              Nova aplicação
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
        placeholder="Buscar por nome, URL ou descriçãoâ€¦"
        shown={filtered.length}
        total={items.length}
        noun={items.length === 1 ? "aplicação" : "aplicações"}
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
          icon={<AppWindow className="size-5" />}
          title={items.length === 0 ? "Nenhuma aplicação cadastrada" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Cadastre uma aplicação para começar a definir casos de teste."
              : "Ajuste a busca para encontrar outra aplicação."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openCreate}>
                <Plus />
                Nova aplicação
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
                  <AppWindow className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">{item.name}</h3>
                  <p className="truncate text-xs text-brand-700">{unitName(item.unit_id)}</p>
                </div>
                {isAdmin ? (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label="Editar aplicação" title="Editar" onClick={() => openEdit(item)}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover aplicação"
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
              <div className="space-y-2 border-t border-border pt-3 text-xs">
                <p className="truncate font-mono text-[11px] text-foreground" title={item.base_url}>
                  {item.base_url}
                </p>
                <p className="text-muted-foreground">Criada em {formatDate(item.created_at)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar aplicação" : "Nova aplicação"}</DialogTitle>
            <DialogDescription>
              A unidade é definida na criação e não pode ser alterada depois.
            </DialogDescription>
          </DialogHeader>
          <form id="application-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            {!editing ? (
              <Field label="Unidade" required>
                <Select value={unitId} onValueChange={setUnitId}>
                  <SelectTrigger id="application-unit" className="w-full">
                    <SelectValue placeholder="Selecione uma unidade" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : null}
            <Field label="Nome" htmlFor="application-name" required>
              <Input
                id="application-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Assistente de editais"
                required
                maxLength={255}
              />
            </Field>
            <Field
              label="URL base"
              htmlFor="application-url"
              required
              hint="Deve começar com http:// ou https:// e não pode apontar para localhost."
            >
              <Input
                id="application-url"
                type="url"
                value={baseUrl}
                onChange={(event) => setBaseUrl(event.target.value)}
                placeholder="https://api.exemplo.gov.br"
                required
                className="font-mono text-[13px]"
              />
            </Field>
            <Field label="Descrição" htmlFor="application-description">
              <Textarea
                id="application-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Opcional. Descreva a aplicação avaliada."
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="application-form" disabled={saving || (!editing && !unitId)}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              {editing ? "Salvar alterações" : "Criar aplicação"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(value) => {
          if (!value) setDeleting(null);
        }}
        title="Remover aplicação"
        description={
          <>
            A aplicação <span className="font-semibold text-foreground">{deleting?.name}</span> será removida. Coleções e casos de teste associados podem ser afetados.
          </>
        }
        busy={deletingBusy}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}


