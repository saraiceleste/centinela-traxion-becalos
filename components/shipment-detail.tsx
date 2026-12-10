'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, ClipboardList, MapPin, Package, ShieldAlert } from 'lucide-react'
import { useMemo } from 'react'
import { AccionCard } from '@/components/accion-card'
import { RiesgoBadge } from '@/components/riesgo-badge'
import { Timeline } from '@/components/timeline'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useCentinelaStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const estados: Record<string, string> = {
  en_camino: 'En camino',
  en_riesgo: 'En riesgo',
  entregado: 'Entregado',
  pendiente: 'Pendiente',
}

function formatearFecha(fecha: string): string {
  const instante = new Date(fecha)
  if (Number.isNaN(instante.getTime())) return 'Sin fecha registrada'
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' }).format(instante)
}

export function ShipmentDetail({ envioId }: { envioId: string }) {
  const envios = useCentinelaStore((estado) => estado.envios)
  const ahora = useCentinelaStore((estado) => estado.ahoraSimulado)
  const accionesEjecutadas = useCentinelaStore((estado) => estado.accionesEjecutadas)
  const senalesMitigadas = useCentinelaStore((estado) => estado.senalesMitigadas)
  const ejecutarAccion = useCentinelaStore((estado) => estado.ejecutarAccion)
  const envio = envios.find((item) => item.id === envioId)
  const bitacoraEnvio = useMemo(() => accionesEjecutadas.filter((accion) => accion.envioId === envioId), [accionesEjecutadas, envioId])

  if (!envio) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-4xl flex-col justify-center px-4 py-10 sm:px-6">
        <Empty className="rounded-2xl border border-dashed border-border bg-card px-6 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Package aria-hidden="true" /></EmptyMedia>
            <EmptyTitle className="text-lg">No encontramos ese envío</EmptyTitle>
            <EmptyDescription>El identificador puede haber cambiado o no pertenecer a esta demostración. Vuelve a la torre para elegir un envío disponible.</EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" render={<Link href="/" />}><ArrowLeft data-icon="inline-start" /> Volver a la torre</Button>
        </Empty>
      </main>
    )
  }

  const { resultadoScore } = envio
  const tieneAnomaliaCierre = resultadoScore.senales.some((senal) => senal.id === 'anomalia-cierre') || senalesMitigadas[envio.id]?.includes('anomalia-cierre') === true
  const colorScore = resultadoScore.nivel === 'alto' ? 'text-risk-high' : resultadoScore.nivel === 'medio' ? 'text-risk-medium' : 'text-risk-normal'
  const barraScore = resultadoScore.nivel === 'alto' ? 'bg-risk-high' : resultadoScore.nivel === 'medio' ? 'bg-risk-medium' : 'bg-risk-normal'

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:gap-7 lg:px-8 lg:py-8">
      <Link href="/" className="flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none">
        <ArrowLeft size={16} aria-hidden="true" /> Volver a la torre
      </Link>

      <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Detalle del envío</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{envio.id}</h1>
            <RiesgoBadge nivel={resultadoScore.nivel} score={resultadoScore.score} />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{envio.seller} <span aria-hidden="true">·</span> {envio.destinatario}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-medium"><Package size={14} aria-hidden="true" /> {estados[envio.estado] ?? envio.estado}</span>
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-medium text-muted-foreground"><MapPin size={14} aria-hidden="true" /> {envio.direccion}</span>
        </div>
      </header>

      <section aria-label="Resumen del riesgo" className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(250px,0.7fr)]">
        <Card size="sm" className="justify-center">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div><CardTitle className="text-base">Estado de la entrega</CardTitle><CardDescription className="mt-1">Promesa: {formatearFecha(envio.promesaEntrega)} <span aria-hidden="true">·</span> Ventana {envio.ventanaEntrega}</CardDescription></div>
            <span className="hidden size-10 place-items-center rounded-xl bg-muted text-muted-foreground sm:grid"><Package size={19} aria-hidden="true" /></span>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Destinatario</p><p className="mt-1 font-medium">{envio.destinatario}</p><p className="mt-1 text-xs text-muted-foreground">{envio.destinatarioTelefono}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Seller y repartidor</p><p className="mt-1 font-medium">{envio.seller}</p><p className="mt-1 text-xs text-muted-foreground">ID de repartidor: {envio.repartidorId}</p></div>
          </CardContent>
        </Card>

        <Card size="sm" className="relative overflow-hidden">
          <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-1', barraScore)} />
          <CardHeader className="flex flex-row items-start justify-between gap-4 pl-6">
            <div><CardDescription>Score de riesgo</CardDescription><CardTitle className={cn('mt-2 text-5xl font-semibold tracking-tight tabular-nums', colorScore)}>{resultadoScore.score}<span className="ml-1 text-lg font-medium text-muted-foreground">/100</span></CardTitle></div>
            <span className={cn('grid size-10 place-items-center rounded-xl', resultadoScore.nivel === 'alto' ? 'bg-risk-high/10 text-risk-high' : resultadoScore.nivel === 'medio' ? 'bg-risk-medium/10 text-risk-medium' : 'bg-risk-normal/10 text-risk-normal')}><ShieldAlert size={18} aria-hidden="true" /></span>
          </CardHeader>
          <CardContent className="pl-6">
            <div role="progressbar" aria-label="Puntaje de riesgo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={resultadoScore.score} className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn('h-full rounded-full transition-[width] duration-700', barraScore)} style={{ width: `${resultadoScore.score}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Evaluado {formatearFecha(resultadoScore.actualizadoEn || ahora.toISOString())}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <div className="flex flex-col gap-4">
          <Card size="sm">
            <CardHeader className="border-b border-border">
              <CardTitle className="text-base">Línea de tiempo</CardTitle>
              <CardDescription>Eventos operativos y acciones registradas en esta sesión.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <Timeline eventos={envio.eventos} accionesEjecutadas={bitacoraEnvio} tieneAnomaliaCierre={tieneAnomaliaCierre} />
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader className="border-b border-border">
              <CardTitle className="text-base">Desglose del score</CardTitle>
              <CardDescription>Por qué se disparó cada señal y cuántos puntos aporta.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              {resultadoScore.senales.length ? (
                <ul className="flex flex-col gap-3">
                  {resultadoScore.senales.map((senal) => (
                    <li key={senal.id} className="rounded-xl border border-border bg-background p-4">
                      <div className="flex items-start justify-between gap-3"><h3 className="text-sm font-semibold">{senal.nombre}</h3><span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs font-semibold tabular-nums">+{senal.puntos}</span></div>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Por qué se disparó</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{senal.razon}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty className="border border-dashed border-border">
                  <EmptyHeader><EmptyMedia variant="icon"><ShieldAlert aria-hidden="true" /></EmptyMedia><EmptyTitle>Sin señales activas</EmptyTitle><EmptyDescription>El envío no tiene reglas de riesgo activas en este momento.</EmptyDescription></EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </div>

        <Card size="sm">
          <CardHeader className="border-b border-border">
            <div className="flex items-start justify-between gap-3">
              <div><CardTitle className="text-base">Acciones recomendadas</CardTitle><CardDescription className="mt-1">Ejecutarlas las registra en la bitácora y mitiga su señal en esta demo.</CardDescription></div>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><ClipboardList size={17} aria-hidden="true" /></span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-4">
            {envio.accionesSugeridas.length ? envio.accionesSugeridas.map((accion) => (
              <AccionCard key={accion.id} accion={accion} onEjecutar={() => ejecutarAccion(envio.id, accion.id)} />
            )) : (
              <Empty className="border border-dashed border-border">
                <EmptyHeader><EmptyMedia variant="icon"><ClipboardList aria-hidden="true" /></EmptyMedia><EmptyTitle>No hay acciones pendientes</EmptyTitle><EmptyDescription>Este envío no tiene recomendaciones activas. Si ejecutaste una acción, quedó registrada en la bitácora.</EmptyDescription></EmptyHeader>
                <Button variant="outline" size="sm" render={<Link href="/" />}>Volver a la torre <ArrowUpRight data-icon="inline-end" /></Button>
              </Empty>
            )}
          </CardContent>
        </Card>
      </section>
      <p className="text-xs text-muted-foreground">Datos simulados · Hora de operación: <time dateTime={ahora.toISOString()}>{formatearFecha(ahora.toISOString())}</time></p>
    </main>
  )
}
