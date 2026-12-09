import type { TestRunStatus } from "./types";

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

export const RUN_STATUS: Record<TestRunStatus, { label: string; tone: Tone }> = {
  PENDING: { label: "Na fila", tone: "neutral" },
  RUNNING: { label: "Em execução", tone: "info" },
  COMPLETED: { label: "Concluída", tone: "success" },
  FAILED: { label: "Falhou", tone: "danger" },
};

export function verdictTone(passed: boolean | null | undefined): Tone {
  if (passed === true) return "success";
  if (passed === false) return "danger";
  return "neutral";
}
