'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, MapPin, Phone, Radio, ShieldAlert, Truck, UserCheck } from 'lucide-react'
import enviosData from '@/data/envios.json'
import repartidoresData from '@/data/repartidores.json'
import zonasData from '@/data/zonas.json'
import type { Envio, Repartidor, Zona } from '@/types'

const enviosIniciales = (enviosData as Envio[]).sort((a, b) => b.resultadoScore.puntaje - a.resultadoScore.puntaje)
const repartidores = repartidoresData as Repartidor[]
const zonas = zonasData as Zona[]

export default function CoordinadorPage() {
  const [zonaFiltro, setZonaFiltro] = useState<string>('todas')
  const [seleccionadoId, setSeleccionadoId] = useState<string>(enviosIniciales[0]?.id ?? '')
  const [asignaciones, setAsignaciones] = useState<Record<string, string>>({})
  const [accionesCompletadas, setAccionesCompletadas] = useState<Record<string, boolean>>({})

  const enviosFiltrados = zonaFiltro === 'todas'
    ? enviosIniciales
    : enviosIniciales.filter((e) => e.zonaId === zonaFiltro)

  const envioActual = enviosFiltrados.find((e) => e.id === seleccionadoId) ?? enviosFiltrados[0]

  const obtenerZona = (id: string) => zonas.find((z) => z.id === id)
  const obtenerRepartidor = (id: string) => repartidores.find((r) => r.id === id)

  const repartidorActualId = envioActual ? (asignaciones[envioActual.id] ?? envioActual.repartidorId) : ''
  const repartidorActual = obtenerRepartidor(repartidorActualId)

  const toggleAccion = (accionId: string) => {
    setAccionesCompletadas((prev) => ({ ...prev, [accionId]: !prev[accionId] }))
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-7 md:px-8 md:py-9">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Radio size={14} className="text-risk-normal" /> Operación en campo
            <span className="size-1.5 rounded-full bg-risk-normal" />
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">Coordinador</h1>
          <p className="mt-2 text-sm text-muted-foreground">Gestiona incidencias por zona, reasigna unidades y ejecuta acciones preventivas.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setZonaFiltro('todas')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${zonaFiltro === 'todas' ? 'border-foreground bg-foreground text-background' : 'border-border bg-card hover:bg-muted'}`}
          >
            Todas las zonas
          </button>
          {zonas.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setZonaFiltro(z.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${zonaFiltro === z.id ? 'border-foreground bg-foreground text-background' : 'border-border bg-card hover:bg-muted'}`}
            >
              {z.nombre}
            </button>
          ))}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {zonas.map((zona) => {
          const totalZona = enviosIniciales.filter((e) => e.zonaId === zona.id).length
          const criticosZona = enviosIniciales.filter((e) => e.zonaId === zona.id && e.resultadoScore.nivel === 'alto').length
          return (
            <article key={zona.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{zona.nombre} · {zona.ciudad}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${zona.nivelCongestion === 'alto' ? 'bg-risk-high/15 text-risk-high' : zona.nivelCongestion === 'medio' ? 'bg-risk-medium/15 text-risk-medium' : 'bg-risk-normal/15 text-risk-normal'}`}>
                  Tráfico {zona.nivelCongestion}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {totalZona} envíos activos · <strong className="text-foreground">{criticosZona} en riesgo alto</strong>
              </p>
            </article>
          )
        })}
      </section>

      {envioActual && (
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <h2 className="px-1 text-sm font-semibold">Cola operativa ({enviosFiltrados.length})</h2>
            {enviosFiltrados.map((envio) => {
              const activo = envio.id === envioActual.id
              const nivel = envio.resultadoScore.nivel
              const rep = obtenerRepartidor(asignaciones[envio.id] ?? envio.repartidorId)

              return (
                <button
                  key={envio.id}
                  type="button"
                  onClick={() => setSeleccionadoId(envio.id)}
                  className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition-all ${activo ? 'border-foreground bg-card shadow-sm' : 'border-border bg-card/60 hover:bg-card'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{envio.id}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${nivel === 'alto' ? 'bg-risk-high/15 text-risk-high' : nivel === 'medio' ? 'bg-risk-medium/15 text-risk-medium' : 'bg-risk-normal/15 text-risk-normal'}`}>
                        <AlertTriangle size={11} /> {nivel} · {envio.resultadoScore.puntaje}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock size={12} /> {envio.ventanaEntrega}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{envio.destinatario} · {obtenerZona(envio.zonaId)?.nombre}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Truck size={12} /> Unidad: <span className="font-medium text-foreground">{rep?.nombre ?? 'Sin asignar'}</span>
                  </p>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5 md:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Detalle de incidencia</span>
                <h2 className="mt-1 text-xl font-semibold">{envioActual.id} · {envioActual.destinatario}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={13} /> {envioActual.direccion}
                </p>
              </div>
              <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium">
                Puntaje de riesgo: {envioActual.resultadoScore.puntaje}/100
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <ShieldAlert size={14} /> Señales detectadas
              </h3>
              {envioActual.resultadoScore.senales.length > 0 ? (
                envioActual.resultadoScore.senales.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
                    <span>{s.descripcion}</span>
                    <span className="font-semibold text-risk-high">+{s.peso} pts</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">Sin señales de desvío registradas.</p>
              )}
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <UserCheck size={14} /> Repartidor asignado
                </span>
                {repartidorActual && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone size={12} /> {repartidorActual.telefono} ({repartidorActual.disponibilidad})
                  </span>
                )}
              </div>
              <select
                value={repartidorActualId}
                onChange={(e) => setAsignaciones((prev) => ({ ...prev, [envioActual.id]: e.target.value }))}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-foreground"
              >
                {repartidores.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.nombre} — {obtenerZona(rep.zonaId)?.nombre ?? rep.zonaId} ({rep.disponibilidad})
                  </option>
                ))}
              </select>
            </div>

                        <div className="flex flex-col gap-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Plan de acción preventivo
              </h3>
              {envioActual.accionesSugeridas.length > 0 ? (
                envioActual.accionesSugeridas.map((acc) => {
                  const hecha = Boolean(accionesCompletadas[acc.id])
                  return (
                    <div
                      key={acc.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-border p-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-medium">{acc.titulo}</p>
                        <p className="text-xs text-muted-foreground">{acc.descripcion}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAccion(acc.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                          hecha
                            ? 'bg-emerald-600 text-white'
                            : 'bg-foreground text-background hover:opacity-90'
                        }`}
                      >
                        <CheckCircle2 size={14} /> {hecha ? 'Ejecutada' : 'Marcar resuelta'}
                      </button>
                    </div>
                  )
                })
              ) : (
                <p className="text-xs text-muted-foreground">
                  Este envío no requiere intervención operativa por ahora.
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
