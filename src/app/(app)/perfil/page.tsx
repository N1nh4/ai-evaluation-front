"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime, initials, shortId } from "@/lib/format";
import type { OrganizationRead, UnitRead } from "@/lib/types";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

export default function PerfilPage() {
  const { user, isAdmin } = useAuth();
  const [organizationName, setOrganizationName] = useState<string | null>(null);
  const [unitName, setUnitName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const currentUser = user;
    let active = true;
    async function load() {
      const [organizations, units] = await Promise.allSettled([
        api.get<OrganizationRead[]>("/organizations"),
        api.get<UnitRead[]>("/units"),
      ]);
      if (!active) return;
      if (organizations.status === "fulfilled") {
        setOrganizationName(
          organizations.value.find(
            (item) => item.id === currentUser.organization_id,
          )?.name ?? null,
        );
      }
      if (units.status === "fulfilled") {
        setUnitName(
          units.value.find((item) => item.id === currentUser.unit_id)?.name ?? null,
        );
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge variant="outline">Conta</Badge>}
        title="Meu perfil"
        description="Dados da sua conta e da unidade vinculada no módulo."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center py-8 text-center">
            <span className="grid size-20 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl font-semibold text-white shadow-sm">
              {initials(user?.name)}
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              {user?.name}
            </h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="mt-3">
              <Badge
                variant="secondary"
                className={isAdmin ? "bg-accent text-accent-foreground" : undefined}
              >
                {isAdmin ? "Administrador" : "Usuário"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Informações</CardTitle>
            <CardDescription>
              Vínculo institucional e metadados da conta.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl>
              <InfoRow label="E-mail" value={user?.email} />
              <InfoRow
                label="Organização"
                value={
                  loading ? (
                    <Skeleton className="h-4 w-32" />
                  ) : (
                    (organizationName ?? shortId(user?.organization_id, 10))
                  )
                }
              />
              <InfoRow
                label="Unidade"
                value={
                  loading ? (
                    <Skeleton className="h-4 w-32" />
                  ) : (
                    (unitName ?? shortId(user?.unit_id, 10))
                  )
                }
              />
              <InfoRow
                label="Papel"
                value={isAdmin ? "Administrador" : "Usuário"}
              />
              <InfoRow label="Criado em" value={formatDateTime(user?.created_at)} />
              <InfoRow
                label="Identificador"
                value={<span className="font-mono text-xs">{user?.id}</span>}
              />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
