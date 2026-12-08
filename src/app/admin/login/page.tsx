import { notFound } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { getSettings } from "@/lib/data";
import { authConfigError, isAdminEnabled } from "@/lib/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isAdminEnabled()) notFound();
  const settings = await getSettings();
  const configError = authConfigError();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm space-y-6 rounded-3xl border bg-card p-8 shadow-xl">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo {...settings} href="/" />
          <div>
            <h1 className="text-xl font-semibold">Panel administrativo</h1>
            <p className="text-sm text-muted-foreground">Ingresa tus credenciales para continuar</p>
          </div>
        </div>
        {configError ? (
          <div className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm">
            <ShieldAlert className="size-5 shrink-0 text-destructive" />
            <p>
              {configError}. Revisa el archivo <code>.env.example</code> y reinicia el servidor.
            </p>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
