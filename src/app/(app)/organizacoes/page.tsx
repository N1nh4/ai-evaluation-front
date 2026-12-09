"use client";

import { useCallback, useState } from "react";
import { Building, LoaderCircle, Plus } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api } from "@/lib/api";
import { formatDate, shortId } from "@/lib/format";
import type { OrganizationRead } from "@/lib/types";

export default function OrganizacoesPage() {
  const { isAdmin } = useAuth();
  const { filtered, loading, error, search, setSearch, reload, items } =
    useCatalog<OrganizationRead>(
      "/organizations",
      useCallback(
        (item: OrganizationRead) =>
          `${item.name} ${item.description ?? ""} ${item.id}`,
        [],
      ),
    );

  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openForm() {
    setName("");
    setDescription("");
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await api.post<OrganizationRead>("/organizations", {
        name: name.trim(),
        description: description.trim() || null,
      });
      setFormOpen(false);
      toast.success("Organização criada com sucesso.");
      await reload();
    } catch (caught) {
      setFormError(
        caught instanceof ApiError
          ? caught.message
          : "Falha ao salvar a organização.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            Estrutura
          </Badge>
        }
        title="Organizações"
        description="Instituições que agrupam unidades e usuários no módulo de avaliação."
        actions={
          isAdmin ? (
            <Button onClick={openForm}>
              <Plus />
              Nova organização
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
        noun={items.length === 1 ? "organização" : "organizações"}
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
          icon={<Building className="size-5" />}
          title={
            items.length === 0
              ? "Nenhuma organização cadastrada"
              : "Nada encontrado"
          }
          description={
            items.length === 0
              ? "Cadastre a primeira organização para começar a estruturar o módulo."
              : "Ajuste a busca para encontrar outra organização."
          }
          action={
            isAdmin && items.length === 0 ? (
              <Button onClick={openForm}>
                <Plus />
                Nova organização
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((organization) => (
            <Card key={organization.id} className="h-full gap-4 p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                  <Building className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {organization.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {shortId(organization.id, 10)}
                  </p>
                </div>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                {organization.description || (
                  <span className="text-muted-foreground/70">
                    Sem descrição.
                  </span>
                )}
              </p>
              <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                Criada em {formatDate(organization.created_at)}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova organização</DialogTitle>
            <DialogDescription>
              Organizações agrupam unidades e usuários.
            </DialogDescription>
          </DialogHeader>
          <form
            id="organization-form"
            onSubmit={handleSubmit}
            className="flex flex-col gap-4"
          >
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <Field label="Nome" htmlFor="org-name" required>
              <Input
                id="org-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Fiocruz"
                required
                maxLength={255}
              />
            </Field>
            <Field
              label="Descrição"
              htmlFor="org-description"
              hint="Opcional. Um resumo do escopo da organização."
            >
              <Textarea
                id="org-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Instituição de pesquisa e desenvolvimento em saúde."
              />
            </Field>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form="organization-form" disabled={saving}>
              {saving ? <LoaderCircle className="animate-spin" /> : null}
              Criar organização
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


