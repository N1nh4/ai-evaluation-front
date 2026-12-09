import { Check } from "lucide-react";
import { BrandMark } from "@/components/brand";
import { NeuralNetworkBackground } from "@/components/neural-network-background";

const HIGHLIGHTS = [
  "Métricas determinísticas e semânticas (LLM-as-a-Judge)",
  "Modelos juízes configuráveis por avaliação",
  "Resultados auditáveis com nota e justificativa",
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden border-r border-border bg-sidebar lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 0% 0%, var(--color-brand-100) 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, var(--color-brand-50) 0%, transparent 60%)",
          }}
        />
        <NeuralNetworkBackground />

        <div className="relative flex items-center gap-3">
          <BrandMark size={40} />
          <div>
            <p className="text-sm font-semibold leading-tight text-foreground">
              Avaliação de IA
            </p>
            <p className="text-[11px] leading-tight text-brand-700">
              Fiocruz ?? Plataforma de testes
            </p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold leading-snug tracking-tight text-foreground">
            Avaliação de plataformas de IA por LLM-as-a-Judge.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Centralize aplicações, casos de teste, métricas e modelos juízes — e
            acompanhe cada veredicto com rastreabilidade completa.
          </p>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-foreground/80"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Check className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-muted-foreground">
          Instituto de Comunicação e Informação Científica e Tecnológica em Saúde
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
