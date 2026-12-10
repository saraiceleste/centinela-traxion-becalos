import { SectionPlaceholder } from '@/components/section-placeholder'

// Página inicial para el flujo del equipo coordinador.
export default function CoordinadorPage() {
  return <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-7 md:px-8 md:py-9"><header><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Operación</p><h1 className="text-3xl font-semibold tracking-tight">Coordinador</h1></header><SectionPlaceholder title="Gestión de incidencias" description="Aquí el equipo podrá revisar alertas, asignar seguimiento y coordinar acciones preventivas por zona." /></main>
}
