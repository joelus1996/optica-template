import Link from "next/link";
import { Glasses } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Glasses className="size-8" />
      </div>
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">Página no encontrada</h1>
        <p className="mt-2 text-muted-foreground">Parece que esta página está fuera de foco.</p>
      </div>
      <Button asChild>
        <Link href="/">Volver al inicio</Link>
      </Button>
    </main>
  );
}
