"use client";

import { useState } from "react";
import { Info, LoaderCircle, Plus, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { useOptions } from "@/components/catalog/use-options";
import { Field } from "@/components/field";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, api } from "@/lib/api";
import type { Role, UnitRead, UserRead } from "@/lib/types";

export default function UsuariosPage() {
  const { isAdmin } = useAuth();
  const units = useOptions<UnitRead>("/units");

  const [unitId, setUnitId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("USER");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unitId) return;
    setSaving(true);
    setFormError(null);
    try {
      await api.post<UserRead>("/users", {
        unit_id: unitId,
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      toast.success("Usuário criado com sucesso.");
      setName("");
      setEmail("");
      setPassword("");
      setRole("USER");
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ? caught.message : "Falha ao criar o usuário.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="secondary" className="bg-accent text-accent-foreground">Estrutura</Badge>}
        title="Usuários"
        description="Pessoas com acesso ao módulo e seus papéis de acesso."
        actions={
          isAdmin ? (
            <Badge variant="outline" className="gap-1.5">
              <ShieldCheck className="size-3.5" />
              Admin
            </Badge>
          ) : undefined
        }
      />

      <Alert>
        <Info className="size-4" />
        <AlertTitle>Listagem em construção</AlertTitle>
        <AlertDescription>
          A API ainda não expõe a listagem geral de usuários. Por enquanto é possível
          cadastrar novos usuários e consultar seus próprios dados em Meu perfil.
        </AlertDescription>
      </Alert>

      {isAdmin ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <Users className="size-5 text-brand-700" />
                Novo usuário
              </CardTitle>
              <CardDescription>
                Defina a unidade de vínculo, as credenciais iniciais e o papel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form id="user-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                {formError ? (
                  <div className="sm:col-span-2">
                    <Alert variant="destructive">
                      <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                  </div>
                ) : null}
                <Field label="Nome" htmlFor="user-name" required>
                  <Input
                    id="user-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Nome completo"
                    required
                    maxLength={255}
                  />
                </Field>
                <Field label="E-mail" htmlFor="user-email" required>
                  <Input
                    id="user-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nome@fiocruz.br"
                    required
                  />
                </Field>
                <Field label="Unidade" required>
                  <Select value={unitId} onValueChange={setUnitId}>
                    <SelectTrigger id="user-unit" className="w-full">
                      <SelectValue placeholder="Selecione uma unidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Papel" required>
                  <Select value={role} onValueChange={(value) => setRole(value as Role)}>
                    <SelectTrigger id="user-role" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USER">Usuário</SelectItem>
                      <SelectItem value="ADMIN">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field
                  label="Senha"
                  htmlFor="user-password"
                  required
                  className="sm:col-span-2"
                  hint="Mínimo de 8 caracteres."
                >
                  <Input
                    id="user-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="...?"
                    required
                    minLength={8}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={saving || !unitId}>
                    {saving ? <LoaderCircle className="animate-spin" /> : <Plus />}
                    Criar usuário
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Papéis de acesso</CardTitle>
              <CardDescription>Permissões disponíveis no módulo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-foreground">Administrador</p>
                <p className="mt-1 text-muted-foreground">
                  Cria e edita organizações, unidades, usuários, catálogo e execuções.
                </p>
              </div>
              <div className="border-t border-border pt-4">
                <p className="font-medium text-foreground">Usuário</p>
                <p className="mt-1 text-muted-foreground">
                  Consulta o catálogo, execuções e resultados da própria unidade.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Somente administradores podem cadastrar usuários.
        </Card>
      )}
    </div>
  );
}
