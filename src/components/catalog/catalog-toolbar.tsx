"use client";

import { Plus, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CatalogToolbar({
  search,
  onSearch,
  placeholder,
  shown,
  total,
  noun,
  loading,
  onReload,
  onCreate,
  createLabel,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  shown: number;
  total: number;
  noun: string;
  loading?: boolean;
  onReload: () => void;
  onCreate?: () => void;
  createLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder ?? "Buscar"}
          className="w-full pl-8"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {shown} de {total} {noun}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Recarregar"
          title="Recarregar"
          onClick={onReload}
          disabled={loading}
        >
          <RefreshCw className={loading ? "animate-spin" : undefined} />
        </Button>
        {onCreate ? (
          <Button onClick={onCreate} className="flex-1 sm:flex-none">
            <Plus />
            {createLabel ?? "Novo"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
