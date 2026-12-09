"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { BrandMark } from "@/components/brand";
import { Field } from "@/components/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login, status } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") router.replace("/inicio");
  }, [status, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/inicio");
    } catch (caught) {
      const message =
        caught instanceof ApiError
          ? caught.status === 401
            ? "E-mail ou senha inválidos."
            : caught.message
          : "Falha ao entrar. Tente novamente.";
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-rise">
      <div className="mb-8 flex items-center gap-3 lg:hidden">
        <BrandMark size={44} />
        <div>
          <p className="text-sm font-semibold leading-tight text-foreground">
            Avaliação de IA
          </p>
          <p className="text-[11px] leading-tight text-muted-foreground">
            Fiocruz ?? Plataforma de testes
          </p>
        </div>
      </div>

      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        Acessar o painel
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Entre com suas credenciais institucionais.
      </p>

      <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-5">
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <Field label="E-mail" htmlFor="email">
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu.email@exemplo.com"
              className="h-12 pl-11 text-[15px]"
            />
          </div>
        </Field>

        <Field label="Senha" htmlFor="password">
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="...?"
              className="h-12 pr-12 pl-11 text-[15px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>
        </Field>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="mt-2 h-12 w-full text-[15px]"
        >
          {submitting ? <LoaderCircle className="animate-spin" /> : null}
          Entrar
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Acesso restrito à equipe de avaliação.
      </p>
    </div>
  );
}
