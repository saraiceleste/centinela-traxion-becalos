import { SectionPlaceholder } from '@/components/section-placeholder'

// Página base para la mesa de soporte del MVP.
export default function SoportePage() {
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-7 md:px-8 md:py-9"><header><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Atención</p><h1 className="text-3xl font-semibold tracking-tight">Soporte</h1></header><SectionPlaceholder title="Seguimiento de casos" description="Aquí el equipo de soporte podrá consultar incidencias y revisar el contexto del envío antes de recibir una queja." /></main>
}
