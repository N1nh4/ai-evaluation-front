import { cn } from "@/lib/utils";

export function BrandMark({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm ring-1 ring-brand-700/20",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.6}
        height={size * 0.6}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5L12 2.5Z" />
        <path d="m8.4 12 2.5 2.5L15.8 9.4" />
      </svg>
    </span>
  );
}

export function BrandWordmark({
  subtitle = "Fiocruz",
  className,
}: {
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="truncate text-sm font-semibold leading-tight text-foreground">
        Avaliação de IA
      </p>
      <p className="truncate text-[11px] leading-tight text-muted-foreground">
        {subtitle}
      </p>
    </div>
  );
}
