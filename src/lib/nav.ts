import {
  AppWindow,
  Building,
  ChartColumn,
  Cpu,
  FlaskConical,
  Gauge,
  House,
  Layers,
  Network,
  Play,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Visão geral",
    items: [
      {
        href: "/inicio",
        label: "Início",
        icon: House,
        description: "Painel com o panorama da avaliação.",
      },
      {
        href: "/perfil",
        label: "Meu perfil",
        icon: UserRound,
        description: "Dados da conta e da unidade vinculada.",
      },
    ],
  },
  {
    label: "Estrutura",
    items: [
      {
        href: "/organizacoes",
        label: "Organizações",
        icon: Building,
        description: "Instituições que agrupam unidades e usuários.",
      },
      {
        href: "/unidades",
        label: "Unidades",
        icon: Network,
        description: "Setores dentro de uma organização.",
      },
      {
        href: "/usuarios",
        label: "Usuários",
        icon: Users,
        description: "Pessoas com acesso e seus papéis.",
      },
    ],
  },
  {
    label: "Catálogo",
    items: [
      {
        href: "/aplicacoes",
        label: "Aplicações",
        icon: AppWindow,
        description: "Plataformas de IA sob avaliação.",
      },
      {
        href: "/modelos",
        label: "Modelos de IA",
        icon: Cpu,
        description: "Modelos juízes usados nas avaliações.",
      },
      {
        href: "/metricas",
        label: "Métricas",
        icon: Gauge,
        description: "Critérios objetivos e por LLM-as-a-Judge.",
      },
    ],
  },
  {
    label: "Avaliação",
    items: [
      {
        href: "/colecoes",
        label: "Coleções",
        icon: Layers,
        description: "Agrupamentos de casos de teste por aplicação.",
      },
      {
        href: "/casos",
        label: "Casos de teste",
        icon: FlaskConical,
        description: "Perguntas, respostas esperadas e métricas.",
      },
      {
        href: "/execucoes",
        label: "Execuções",
        icon: Play,
        description: "Disparos de avaliação e seu progresso.",
      },
      {
        href: "/resultados",
        label: "Resultados",
        icon: ChartColumn,
        description: "Notas, justificativas e veredictos.",
      },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
