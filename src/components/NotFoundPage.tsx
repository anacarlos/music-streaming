import { Link } from "@tanstack/react-router";
export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-panel px-8 py-12 text-center sm:px-14">
        <p className="font-display text-8xl">4<span className="text-primary">0</span>4</p>
        <h1 className="mt-2 text-xl">Esta página saiu da lista.</h1>
        <p className="mt-2 text-sm text-muted-foreground">A página ou o artista que procuras não existe.</p>
        <Link to="/" search={{}} className="mt-6 inline-block rounded-full bg-foreground px-5 py-2 text-sm text-background">Voltar ao painel</Link>
      </div>
    </div>
  );
}
