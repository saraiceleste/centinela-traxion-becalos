'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Activity, AlertTriangle, ArrowDownWideNarrow, ArrowRight, CircleDollarSign, Clock3, PackageCheck, RotateCcw, Search, ShieldCheck, Truck } from 'lucide-react'
import { KpiCard } from '@/components/kpi-card'
import { RiskCharts } from '@/components/risk-charts'
import { RiesgoBadge } from '@/components/riesgo-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import zonas from '@/data/zonas.json'
import { useCentinelaStore } from '@/lib/store'
import type { NivelRiesgo } from '@/types'

const ordenNivel: Record<NivelRiesgo, number> = { normal: 0, medio: 1, alto: 2 }
const etiquetasNivel: Record<NivelRiesgo, string> = { alto: 'Alto', medio: 'Medio', normal: 'Normal' }

function formatearPromesa(fecha: string): string {
  const instante = new Date(fecha)
  if (Number.isNaN(instante.getTime())) return 'Sin promesa'
  return new Intl.DateTimeFormat('es-MX', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }).format(instante)
}

function formatearReloj(fecha: Date): string {
  return new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }).format(fecha)
}

function formatoMXN(valor: number): string {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(valor)
}

export function ControlTower() {
  const envios = useCentinelaStore((estado) => estado.envios)
  const ahora = useCentinelaStore((estado) => estado.ahoraSimulado)
  const incidenciasEvitadas = useCentinelaStore((estado) => estado.incidenciasEvitadas)
  const ahorroEstimado = useCentinelaStore((estado) => estado.ahorroEstimado)
  const avanzarTiempo = useCentinelaStore((estado) => estado.avanzarTiempo)
  const filtroRiesgo = useCentinelaStore((estado) => estado.filtroRiesgo)
  const establecerFiltro = useCentinelaStore((estado) => estado.establecerFiltro)
  const [filtroZona, setFiltroZona] = useState('todas')
  const [busqueda, setBusqueda] = useState('')
  const [subieron, setSubieron] = useState<string[]>([])
  const nivelesPrevios = useRef<Record<string, number> | null>(null)

  useEffect(() => {
    const nivelesActuales = Object.fromEntries(envios.map((envio) => [envio.id, ordenNivel[envio.resultadoScore.nivel]]))
    const previos = nivelesPrevios.current
    nivelesPrevios.current = nivelesActuales
    if (!previos) return

    const enviosElevados = Object.entries(nivelesActuales)
      .filter(([id, nivel]) => nivel > (previos[id] ?? 0))
      .map(([id]) => id)
    if (!enviosElevados.length) return

    setSubieron(enviosElevados)
    const temporizador = window.setTimeout(() => setSubieron([]), 1400)
    return () => window.clearTimeout(temporizador)
  }, [envios])

  const enviosOrdenados = useMemo(() => [...envios]
    .filter((envio) => filtroRiesgo === 'todos' || envio.resultadoScore.nivel === filtroRiesgo)
    .filter((envio) => filtroZona === 'todas' || envio.zonaId === filtroZona)
    .filter((envio) => !busqueda.trim() || envio.id.toLocaleLowerCase('es-MX').includes(busqueda.trim().toLocaleLowerCase('es-MX')))
    .sort((a, b) => b.resultadoScore.score - a.resultadoScore.score), [envios, filtroRiesgo, filtroZona, busqueda])

  const enviosActivos = envios.filter((envio) => envio.estado !== 'entregado').length
  const enviosAlto = envios.filter((envio) => envio.resultadoScore.nivel === 'alto').length
  const zonasTipadas = zonas as { id: string; nombre: string; ciudad: string }[]
  const nombreZona = (zonaId: string) => zonasTipadas.find((zona) => zona.id === zonaId)?.nombre ?? zonaId

  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-7 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-risk-normal opacity-30" /><span className="relative inline-flex size-2 rounded-full bg-risk-normal" /></span>
            Operación en vivo <span aria-hidden="true">/</span> Centinela Traxion
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Torre de control</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Prioriza las entregas que necesitan atención y actúa antes de que el riesgo se convierta en una incidencia.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium capitalize text-muted-foreground">
            <Clock3 size={15} aria-hidden="true" />
            <time dateTime={ahora.toISOString()}>{formatearReloj(ahora)}</time>
          </div>
          <Button size="lg" onClick={() => avanzarTiempo(6)} className="h-11 gap-2 px-4 font-semibold shadow-sm">
            <RotateCcw data-icon="inline-start" /> Avanzar tiempo +6 h
          </Button>
        </div>
      </header>

      <section aria-label="Indicadores de operación" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard titulo="Envíos activos" valor={enviosActivos} detalle="En camino o pendientes de entrega" icono={Truck} />
        <KpiCard titulo="Riesgo alto" valor={enviosAlto} detalle="Envíos que requieren atención inmediata" icono={AlertTriangle} tono="high" />
        <KpiCard titulo="Incidencias evitadas" valor={incidenciasEvitadas} detalle="Acciones registradas en esta sesión" icono={ShieldCheck} tono="normal" />
        <KpiCard titulo="Ahorro estimado" valor={formatoMXN(ahorroEstimado)} detalle="Supuesto editable: $180 MXN por incidencia" icono={CircleDollarSign} tono="medium" />
      </section>

      <RiskCharts envios={envios} />

      <section aria-labelledby="shipments-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2"><Activity size={17} aria-hidden="true" className="text-risk-high" /><h2 id="shipments-title" className="text-xl font-semibold tracking-tight">Envíos priorizados</h2></div>
            <p className="mt-1 text-sm text-muted-foreground">Ordenados por score de riesgo; abre uno para consultar y ejecutar acciones.</p>
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">{enviosOrdenados.length} de {envios.length} envíos</span>
        </div>

        <Card size="sm">
          <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
            <label htmlFor="shipment-search" className="sr-only">Buscar por ID de envío</label>
            <div className="relative min-w-0 flex-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input id="shipment-search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por ID…" className="h-10 pl-9" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <label className="sr-only" htmlFor="risk-filter-trigger">Filtrar por riesgo</label>
              <Select value={filtroRiesgo} onValueChange={(valor) => valor && establecerFiltro(valor as NivelRiesgo | 'todos')}>
                <SelectTrigger id="risk-filter-trigger" aria-label="Filtrar por nivel de riesgo" className="h-10 w-full min-w-36 sm:w-40"><SelectValue placeholder="Nivel" /></SelectTrigger>
                <SelectContent><SelectGroup>
                  <SelectItem value="todos">Todos los niveles</SelectItem>
                  {(['alto', 'medio', 'normal'] as NivelRiesgo[]).map((nivel) => <SelectItem key={nivel} value={nivel}>{etiquetasNivel[nivel]}</SelectItem>)}
                </SelectGroup></SelectContent>
              </Select>
              <label className="sr-only" htmlFor="zone-filter-trigger">Filtrar por zona</label>
              <Select value={filtroZona} onValueChange={(valor) => valor && setFiltroZona(valor)}>
                <SelectTrigger id="zone-filter-trigger" aria-label="Filtrar por zona" className="h-10 w-full min-w-40 sm:w-48"><SelectValue placeholder="Zona" /></SelectTrigger>
                <SelectContent><SelectGroup>
                  <SelectItem value="todas">Todas las zonas</SelectItem>
                  {zonasTipadas.map((zona) => <SelectItem key={zona.id} value={zona.id}>{zona.nombre}</SelectItem>)}
                </SelectGroup></SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[minmax(180px,1.2fr)_minmax(130px,0.85fr)_minmax(125px,0.8fr)_minmax(145px,0.9fr)_minmax(210px,1.4fr)_auto] gap-4 border-b border-border bg-muted/50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground xl:grid">
            <span>Envío / cliente</span><span>Zona</span><span>Promesa</span><span>Score</span><span>Razón principal</span><span aria-hidden="true" />
          </div>
          {enviosOrdenados.length ? (
            <ul className="divide-y divide-border" aria-label="Envíos ordenados por riesgo">
              {enviosOrdenados.map((envio) => {
                const subio = subieron.includes(envio.id)
                const razon = envio.resultadoScore.senales[0]?.razon ?? 'Sin señales de riesgo activas.'
                return (
                  <li key={envio.id} className={subio ? 'risk-rise-animation' : undefined}>
                    <Link href={`/envio/${envio.id}`} className="group grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/70 sm:px-5 xl:grid-cols-[minmax(180px,1.2fr)_minmax(130px,0.85fr)_minmax(125px,0.8fr)_minmax(145px,0.9fr)_minmax(210px,1.4fr)_auto] xl:items-center">
                      <div className="col-span-2 flex min-w-0 items-start gap-3 xl:col-span-1">
                        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><PackageCheck size={17} aria-hidden="true" /></span>
                        <span className="flex min-w-0 flex-col gap-1"><span className="truncate text-sm font-semibold group-hover:underline">{envio.id}</span><span className="truncate text-xs text-muted-foreground">{envio.seller} · {envio.destinatario}</span></span>
                      </div>
                      <span className="flex min-w-0 flex-col gap-1"><span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground xl:hidden">Zona</span><span className="truncate text-sm">{nombreZona(envio.zonaId)}</span></span>
                      <span className="flex min-w-0 flex-col gap-1"><span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground xl:hidden">Promesa</span><span className="text-sm capitalize">{formatearPromesa(envio.promesaEntrega)}</span></span>
                      <span className="flex items-center"><RiesgoBadge nivel={envio.resultadoScore.nivel} score={envio.resultadoScore.score} /></span>
                      <span className="col-span-2 flex min-w-0 flex-col gap-1 xl:col-span-1"><span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground xl:hidden">Razón principal</span><span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{razon}</span></span>
                      <span className="hidden items-center justify-end text-muted-foreground transition-transform group-hover:translate-x-0.5 xl:flex"><ArrowRight size={16} aria-hidden="true" /></span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Empty className="min-h-72 border-0">
              <EmptyHeader>
                <EmptyMedia variant="icon"><Search aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>No encontramos envíos</EmptyTitle>
                <EmptyDescription>Prueba con otro ID o cambia los filtros de riesgo y zona.</EmptyDescription>
              </EmptyHeader>
              <Button variant="outline" size="sm" onClick={() => { setBusqueda(''); establecerFiltro('todos'); setFiltroZona('todas') }}>Limpiar filtros</Button>
            </Empty>
          )}
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground"><ArrowDownWideNarrow size={14} aria-hidden="true" />Orden descendente por score. El reloj y las acciones son simulados.</p>
      </section>
    </main>
  )
}
