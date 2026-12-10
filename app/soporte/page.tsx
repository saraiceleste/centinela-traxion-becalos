'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, FileText, Headphones, MapPin, MessageSquareQuote, Package, PhoneCall, Radio, Search, Send, Truck } from 'lucide-react'
import enviosData from '@/data/envios.json'
import repartidoresData from '@/data/repartidores.json'
import zonasData from '@/data/zonas.json'
import type { Envio, Repartidor, Zona } from '@/types'

const envios = enviosData as Envio[]
const repartidores = repartidoresData as Repartidor[]
const zonas = zonasData as Zona[]

function sugerirGuionAgente(envio: Envio): string {
  const nombre = envio.destinatario.split(' ')[0]
  const senal = envio.resultadoScore.senales[0]?.descripcion.toLowerCase()

  if (envio.resultadoScore.nivel === 'alto') {
    return `"Hola ${nombre}, ya tenemos monitoreada tu guía ${envio.id}. Detectamos ${senal || 'una demora en ruta'} y nuestro coordinador ya está dando seguimiento directo con la unidad para cumplir tu ventana de ${envio.ventanaEntrega}."`
  }
  if (envio.resultadoScore.nivel === 'medio') {
    return `"Hola ${nombre}, tu pedido ${envio.id} sigue en camino. Aunque hay ${senal || 'tráfico en la zona'}, mantenemos tu entrega estimada dentro de la ventana de ${envio.ventanaEntrega}."`
  }
  return `"Hola ${nombre}, tu envío ${envio.id} avanza sin contratiempos y llegará hoy dentro de tu horario programado (${envio.ventanaEntrega})."`
}

export default function SoportePage() {
  const [busqueda, setBusqueda] = useState('')
  const [seleccionadoId, setSeleccionadoId] = useState<string>(envios[0]?.id ?? '')
  const [notaTexto, setNotaTexto] = useState('')
  const [notasPorEnvio, setNotasPorEnvio] = useState<Record<string, { autor: string; texto: string; hora: string }[]>>({
    'TRX-2048': [
      { autor: 'Sistema Centinela', texto: 'Alerta preventiva disparada por inactividad de 28 min en Insurgentes Sur.', hora: '13:42' },
    ],
  })
  const [casosResueltos, setCasosResueltos] = useState<Record<string, boolean>>({})

  const enviosFiltrados = envios.filter(
    (e) =>
      e.id.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.destinatario.toLowerCase().includes(busqueda.toLowerCase()) ||
      e.direccion.toLowerCase().includes(busqueda.toLowerCase())
  )

  const envioActual = enviosFiltrados.find((e) => e.id === seleccionadoId) ?? enviosFiltrados[0]
  const repartidor = envioActual ? repartidores.find((r) => r.id === envioActual.repartidorId) : undefined
  const zona = envioActual ? zonas.find((z) => z.id === envioActual.zonaId) : undefined

  const agregarNota = () => {
    if (!envioActual || !notaTexto.trim()) return
    const hora = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    setNotasPorEnvio((prev) => ({
      ...prev,
      [envioActual.id]: [...(prev[envioActual.id] ?? []), { autor: 'Agente Soporte', texto: notaTexto.trim(), hora }],
    }))
    setNotaTexto('')
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-7 md:px-8 md:py-9">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Radio size={14} className="text-risk-normal" /> Atención al cliente
            <span className="size-1.5 rounded-full bg-risk-normal" />
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">Soporte</h1>
          <p className="mt-2 text-sm text-muted-foreground">Consulta incidencias y revisa el contexto del envío antes de recibir una queja.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar guía TRX o cliente..."
            className="w-full rounded-xl border border-border bg-card py-2 pr-3 pl-9 text-sm outline-none focus:border-foreground"
          />
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <h2 className="px-1 text-sm font-semibold">Expedientes activos ({enviosFiltrados.length})</h2>
          {enviosFiltrados.map((envio) => {
            const activo = envio.id === envioActual?.id
            const resuelto = Boolean(casosResueltos[envio.id])
            const nivel = envio.resultadoScore.nivel

            return (
              <button
                key={envio.id}
                type="button"
                onClick={() => setSeleccionadoId(envio.id)}
                className={`flex flex-col gap-2 rounded-xl border p-4 text-left transition-all ${activo ? 'border-foreground bg-card shadow-sm' : 'border-border bg-card/60 hover:bg-card'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{envio.id}</span>
                  {resuelto ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-risk-normal/15 px-2 py-0.5 text-[11px] font-medium text-risk-normal">
                      <CheckCircle2 size={11} /> Atendido
                    </span>
                  ) : (
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${nivel === 'alto' ? 'bg-risk-high/15 text-risk-high' : nivel === 'medio' ? 'bg-risk-medium/15 text-risk-medium' : 'bg-risk-normal/15 text-risk-normal'}`}>
                      Riesgo {nivel}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{envio.destinatario}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock size={12} /> Ventana: {envio.ventanaEntrega}
                </p>
              </button>
            )
          })}
        </div>

        {envioActual ? (
          <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-5 md:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Contexto del envío</span>
                <h2 className="mt-1 text-xl font-semibold">{envioActual.destinatario} · {envioActual.id}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={13} /> {envioActual.direccion} ({zona?.nombre ?? envioActual.zonaId})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCasosResueltos((prev) => ({ ...prev, [envioActual.id]: !prev[envioActual.id] }))}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition-colors ${casosResueltos[envioActual.id] ? 'bg-emerald-600 text-white' : 'border border-border bg-background hover:bg-muted'}`}
              >
                <CheckCircle2 size={14} /> {casosResueltos[envioActual.id] ? 'Caso resuelto' : 'Marcar como atendido'}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Package size={13} /> Estado actual</span>
                <p className="mt-1.5 font-semibold capitalize">{envioActual.estado.replace('_', ' ')}</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Truck size={13} /> Repartidor</span>
                <p className="mt-1.5 font-semibold">{repartidor?.nombre ?? 'Por asignar'}</p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground"><PhoneCall size={13} /> Contacto unidad</span>
                <p className="mt-1.5 font-semibold">{repartidor?.telefono ?? 'Sin teléfono'}</p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <MessageSquareQuote size={14} /> Respuesta sugerida para anticipar consulta
              </span>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground italic">
                {sugerirGuionAgente(envioActual)}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Headphones size={14} /> Bitácora de rastreo
              </h3>
              {envioActual.eventos.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {envioActual.eventos.map((ev) => (
                    <div key={ev.id} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2">
                        <AlertCircle size={14} className="shrink-0 text-muted-foreground" />
                        <span>{ev.descripcion}</span>
                      </div>
                                           <span className="shrink-0 text-muted-foreground">
                        {new Date(ev.fecha).toLocaleTimeString('es-MX', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Aún no hay eventos en ruta; pedido pendiente de salida.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <FileText size={14} /> Notas de seguimiento ({(notasPorEnvio[envioActual.id] ?? []).length})
              </h3>

              <div className="flex flex-col gap-2">
                {(notasPorEnvio[envioActual.id] ?? []).map((n, i) => (
                  <div key={i} className="rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between font-medium">
                      <span>{n.autor}</span>
                      <span className="text-muted-foreground">{n.hora}</span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{n.texto}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={notaTexto}
                  onChange={(e) => setNotaTexto(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && agregarNota()}
                  placeholder="Registrar acuerdo con el cliente o nota interna..."
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-foreground"
                />
                <button
                  type="button"
                  onClick={agregarNota}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90"
                >
                  <Send size={13} /> Guardar
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground lg:col-span-8">
            No se encontraron envíos con ese criterio de búsqueda.
          </div>
        )}
      </section>
    </main>
  )
}

