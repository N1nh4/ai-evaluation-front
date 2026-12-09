import type { LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";

export function ComingSoon({
  title,
  description,
  icon: Icon,
  eyebrow = "Em breve",
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  eyebrow?: string;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          <Badge variant="secondary" className="bg-accent text-accent-foreground">
            {eyebrow}
          </Badge>
        }
        title={title}
        description={description}
      />
      <EmptyState
        icon={<Icon className="size-5" />}
        title={`${title} chega na próxima etapa`}
        description="A fundação visual, o login, o shell e as telas de Início, Organizações e Métricas já estão prontos. Esta seção seguirá o mesmo padrão de catálogo."
      />
    </div>
  );
}
