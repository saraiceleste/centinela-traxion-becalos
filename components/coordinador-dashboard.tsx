'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, MapPin, PackageCheck, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RiesgoBadge } from '@/components/riesgo-badge'
import { useCentinelaStore } from '@/lib/store'

const MapaLeaflet = dynamic(() => import('@/components/mapa-leaflet'), {
  ssr: false,
  loading: () => <div className="grid h-[420px] place-items-center rounded-xl bg-muted text-sm text-muted-foreground">Cargando mapa operativo…</div>,
})

export function CoordinadorDashboard() {
  const envios = useCentinelaStore((estado) => estado.envios)
  const repartidores = useCentinelaStore((estado) => estado.repartidores)
  const reasignarParada = useCentinelaStore((estado) => estado.reasignarParada)
  const [repartidorActivo, setRepartidorActivo] = useState('todos')
  const [envioActivo, setEnvioActivo] = useState<string | null>(null)
  const enviosActivos = useMemo(() => envios.filter((envio) => envio.estado !== 'entregado'), [envios])
  const enviosFiltrados = repartidorActivo === 'todos' ? enviosActivos : enviosActivos.filter((envio) => envio.repartidorId === repartidorActivo)
  const seleccion = enviosActivos.find((envio) => envio.id === envioActivo) ?? enviosFiltrados[0] ?? enviosActivos[0]
  const opcionesRepartidor = repartidores.filter((repartidor) => repartidor.zonaId === seleccion?.zonaId && repartidor.id !== seleccion?.repartidorId && repartidor.disponibilidad !== 'pausa')

  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Operación / Despacho</p><h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Coordinador</h1><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Visibilidad de paradas en riesgo y capacidad por repartidor.</p></div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium"><MapPin size={15} aria-hidden="true" /> {enviosFiltrados.length} paradas activas</span>
      </header>

      <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.8fr)]" aria-label="Mapa y carga de repartidores">
        <Card size="sm" className="overflow-hidden">
          <CardHeader className="flex flex-col gap-3 border-b border-border sm:flex-row sm:items-center sm:justify-between">
            <div><CardTitle className="text-base">Mapa de paradas</CardTitle><CardDescription className="mt-1">Selecciona una parada para revisar riesgo y asignación.</CardDescription></div>
            <label className="flex items-center gap-2 text-sm"><span className="sr-only">Filtrar mapa por repartidor</span><UserRound size={16} aria-hidden="true" className="text-muted-foreground" /><select className="h-10 rounded-lg border border-border bg-background px-3 text-sm" value={repartidorActivo} onChange={(event) => setRepartidorActivo(event.target.value)}><option value="todos">Todos los repartidores</option>{repartidores.map((repartidor) => <option key={repartidor.id} value={repartidor.id}>{repartidor.nombre}</option>)}</select></label>
          </CardHeader>
          <CardContent className="p-0"><MapaLeaflet envios={enviosFiltrados} seleccionado={seleccion?.id ?? null} alSeleccionar={setEnvioActivo} /></CardContent>
          <div className="flex flex-wrap gap-4 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-risk-high" /> Riesgo alto</span><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-risk-medium" /> Medio</span><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-risk-normal" /> Normal</span><span className="ml-auto">Mapa base © OpenStreetMap</span></div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader className="border-b border-border"><CardTitle className="text-base">Carga por repartidor</CardTitle><CardDescription>Paradas pendientes y avance de capacidad estimada.</CardDescription></CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">{repartidores.map((repartidor) => {
              const pendientes = Math.max(0, repartidor.paradasAsignadas - repartidor.paradasCompletadas)
              const capacidad = 18
              const progreso = Math.min(100, (repartidor.paradasAsignadas / capacidad) * 100)
              return <button key={repartidor.id} type="button" onClick={() => setRepartidorActivo(repartidor.id)} className={`rounded-xl border p-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none ${repartidorActivo === repartidor.id ? 'border-foreground bg-muted/50' : 'border-border'}`} aria-pressed={repartidorActivo === repartidor.id}>
                <span className="flex items-start justify-between gap-3"><span><span className="block text-sm font-semibold">{repartidor.nombre}</span><span className="mt-1 block text-xs text-muted-foreground">{pendientes} pendientes · {repartidor.paradasCompletadas} completadas</span></span><span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs tabular-nums">{repartidor.paradasAsignadas}/{capacidad}</span></span>
                <span className="mt-3 block h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`Capacidad de ${repartidor.nombre}`} aria-valuemin={0} aria-valuemax={capacidad} aria-valuenow={repartidor.paradasAsignadas}><span className="block h-full rounded-full bg-foreground transition-[width]" style={{ width: `${progreso}%` }} /></span>
              </button>
            })}</CardContent>
          </Card>

          <Card size="sm">
            <CardHeader className="border-b border-border"><CardTitle className="text-base">Parada seleccionada</CardTitle><CardDescription>Reasigna una parada activa dentro de la misma zona.</CardDescription></CardHeader>
            <CardContent className="flex flex-col gap-4 pt-4">
              {seleccion ? <>
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={`/envio/${seleccion.id}`} className="flex items-center gap-2 text-sm font-semibold hover:underline"><PackageCheck size={16} aria-hidden="true" />{seleccion.id}<ArrowRight size={14} aria-hidden="true" /></Link><p className="mt-1 truncate text-xs text-muted-foreground">{seleccion.destinatario} · {repartidores.find((item) => item.id === seleccion.repartidorId)?.nombre}</p></div><RiesgoBadge nivel={seleccion.resultadoScore.nivel} score={seleccion.resultadoScore.score} /></div>
                <label className="flex flex-col gap-2 text-xs font-medium text-muted-foreground" htmlFor="reassign-driver">Reasignar a otro repartidor<select id="reassign-driver" className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground" value="" onChange={(event) => { if (event.target.value) reasignarParada(seleccion.id, event.target.value) }}><option value="">Selecciona repartidor disponible</option>{opcionesRepartidor.map((repartidor) => <option key={repartidor.id} value={repartidor.id}>{repartidor.nombre} · {Math.max(0, repartidor.paradasAsignadas - repartidor.paradasCompletadas)} pendientes</option>)}</select></label>
                <p className="text-xs leading-relaxed text-muted-foreground">La reasignación actualiza la carga y registra un evento en el envío.</p>
              </> : <p className="text-sm text-muted-foreground">No hay paradas activas para este filtro.</p>}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  )
}
