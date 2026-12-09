"use client";

import { useCallback, useState } from "react";
import { Building, LoaderCircle, Network, Plus } from "lucide-react";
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
import type { OrganizationRead, UnitRead } from "@/lib/types";

export default function UnidadesPage() {
  const { isAdmin } = useAuth();
  const organizations = useOptions<OrganizationRead>("/organizations");
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<UnitRead>(
      "/units",
      useCallback(
        (item: UnitRead) => `${item.name} ${item.description ?? ""}`,
        [],
      ),
    );

  const [open, setOpen] = useState(false);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openForm() {
    setOrganizationId(null);
    setName("");
    setDescription("");
    setFormError(null);
    setOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organizationId) return;
    setSaving(true);
    setFormError(null);
    try {
      await api.post<UnitRead>("/units", {
        organization_id: organizationId,
        name: name.trim(),
        description: description.trim() || null,
      });
      setOpen(false);
      toast.success("Unidade criada com sucesso.");
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao salvar a unidade.",
      );
    } finally {
      setSaving(false);
    }
  }

  const organizationName = (id: string) =>
    organizations.find((item) => item.id === id)?.name ?? "Organização";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Estrutura</Badge>}
        title="Unidades"
        description="Setores vinculados a uma organização. Cada unidade agrupa aplicações e usuários."
        actions={
          isAdmin ? (
            <Button onClick={openForm}>
              <Plus />
              Nova unidade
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
        noun={items.length === 1 ? "unidade" : "unidades"}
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
          icon={<Network className="size-5" />}
          title={items.length === 0 ? "Nenhuma unidade cadastrada" : "Nada encontrado"}
          description={
            items.length === 0
              ? "Cadastre a primeira unidade para organizar aplicações e usuários."
              : "Ajuste a busca para encontrar outra unidade."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openForm}>
                <Plus />
                Nova unidade
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((unit) => (
            <Card key={unit.id} className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <Network className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {unit.name}
                  </h3>
                  <p className="truncate text-xs text-brand-700">
                    {organizationName(unit.organization_id)}
                  </p>
                </div>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                {unit.description || <span className="text-muted-foreground/70">Sem descrição.</span>}
              </p>
              <div className="flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <Building className="size-3.5" />
                Criada em {formatDate(unit.created_at)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova unidade</DialogTitle>
            <DialogDescription>Vincule a unidade a uma organização.</DialogDescription>
          </DialogHeader>
          <form id="unit-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <Field label="Organização" required>
              <Select value={organizationId} onValueChange={setOrganizationId}>
                <SelectTrigger id="unit-organization" className="w-full">
                  <SelectValue placeholder="Selecione uma organização" />
                </SelectTrigger>
                <SelectContent>
                  {organizations.map((organization) => (
                    <SelectItem key={organization.id} value={organization.id}>
                      {organization.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Nome" htmlFor="unit-name" required>
              <Input
                id="unit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Diretoria de Tecnologia"
                required
                maxLength={255}
              />
            </Field>
            <Field label="Descrição" htmlFor="unit-description">
              <Textarea
                id="unit-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Opcional. Descreva o escopo da unidade."
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancelar</DialogClose>
            <Button type="submit" form="unit-form" disabled={saving || !organizationId}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              Criar unidade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


