'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { CheckCheck, MessageCircle, PackageCheck, Send, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RiesgoBadge } from '@/components/riesgo-badge'
import { useCentinelaStore } from '@/lib/store'

const respuestas = ['Confirmar', 'Reprogramar', 'Sí recibí', 'No recibí'] as const
const botones: Record<(typeof respuestas)[number], string> = { Confirmar: 'Confirmar ventana', Reprogramar: 'Reprogramar entrega', 'Sí recibí': 'Sí recibí', 'No recibí': 'No recibí' }
const estadoEtiqueta: Record<string, string> = { en_camino: 'En camino', en_riesgo: 'En riesgo', entregado: 'Entregado', pendiente: 'Pendiente' }

function hora(fecha: string) {
  const date = new Date(fecha)
  return Number.isNaN(date.getTime()) ? 'Hora simulada' : new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }).format(date)
}

export default function WhatsAppPage() {
  const envios = useCentinelaStore((estado) => estado.envios)
  const mensajes = useCentinelaStore((estado) => estado.mensajesWhatsApp)
  const ahora = useCentinelaStore((estado) => estado.ahoraSimulado)
  const ejecutarAccion = useCentinelaStore((estado) => estado.ejecutarAccion)
  const responder = useCentinelaStore((estado) => estado.responderWhatsApp)
  const [envioId, setEnvioId] = useState('')
  const envioSeleccionado = envios.find((envio) => envio.id === envioId) ?? envios.find((envio) => envio.accionesSugeridas.some((accion) => accion.canal === 'whatsapp')) ?? envios[0]
  const mensajesEnvio = useMemo(() => mensajes.filter((mensaje) => mensaje.envioId === envioSeleccionado?.id).sort((a, b) => a.fecha.localeCompare(b.fecha)), [mensajes, envioSeleccionado?.id])
  const accionWhatsApp = envioSeleccionado?.accionesSugeridas.find((accion) => accion.canal === 'whatsapp' && accion.estado !== 'ejecutada')
  const yaTieneMensaje = mensajesEnvio.some((mensaje) => mensaje.tipo === 'salida')

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Comunicación / Simulación</p><h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">WhatsApp</h1><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Previsualiza el mensaje preventivo y registra la respuesta del destinatario.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-risk-normal"><span className="size-2 rounded-full bg-risk-normal" /> Simulador local · sin envío real</span></header>

      <section className="grid items-start gap-5 lg:grid-cols-[minmax(280px,0.8fr)_minmax(360px,1fr)]" aria-label="Simulador de conversación">
        <Card size="sm">
          <CardHeader className="border-b border-border"><CardTitle className="text-base">Selecciona un envío</CardTitle><CardDescription>Elige un caso con acciones de contacto disponibles.</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-4 pt-4">
            <label htmlFor="whatsapp-shipment" className="flex flex-col gap-2 text-xs font-medium text-muted-foreground">Envío y destinatario<select id="whatsapp-shipment" value={envioSeleccionado?.id ?? ''} onChange={(event) => setEnvioId(event.target.value)} className="h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground">{envios.map((envio) => <option key={envio.id} value={envio.id}>{envio.id} · {envio.destinatario}</option>)}</select></label>
            {envioSeleccionado && <div className="rounded-xl border border-border bg-muted/40 p-4"><div className="flex items-start justify-between gap-3"><div><Link href={`/envio/${envioSeleccionado.id}`} className="text-sm font-semibold hover:underline">{envioSeleccionado.id} <PackageCheck className="inline" size={14} aria-hidden="true" /></Link><p className="mt-1 text-sm">{envioSeleccionado.destinatario}</p><p className="mt-1 text-xs text-muted-foreground">{envioSeleccionado.destinatarioTelefono}</p><span className="mt-3 inline-flex w-fit rounded-md border border-border bg-background px-2 py-1 text-xs font-medium">Estado: {estadoEtiqueta[envioSeleccionado.estado] ?? envioSeleccionado.estado}</span></div><RiesgoBadge nivel={envioSeleccionado.resultadoScore.nivel} score={envioSeleccionado.resultadoScore.score} /></div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{envioSeleccionado.resultadoScore.senales[0]?.razon ?? 'Sin señales de riesgo activas.'}</p></div>}
            <Button onClick={() => accionWhatsApp && envioSeleccionado && ejecutarAccion(envioSeleccionado.id, accionWhatsApp.id)} disabled={!accionWhatsApp} className="w-full"><Send data-icon="inline-start" /> {yaTieneMensaje ? 'Enviar otra plantilla disponible' : 'Enviar mensaje preventivo'}</Button>
            {!accionWhatsApp && <p className="text-xs leading-relaxed text-muted-foreground">No hay otra acción de WhatsApp pendiente para este envío. Selecciona otro caso para continuar.</p>}
            <p className="text-xs text-muted-foreground">Hora de la simulación: {hora(ahora.toISOString())}</p>
          </CardContent>
        </Card>

        <Card size="sm" className="overflow-hidden">
          <CardHeader className="flex flex-row items-center gap-3 border-b border-border bg-muted/40"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background"><MessageCircle size={19} aria-hidden="true" /></span><div className="min-w-0"><CardTitle className="truncate text-base">{envioSeleccionado?.destinatario ?? 'Conversación demo'}</CardTitle><CardDescription>{envioSeleccionado?.destinatarioTelefono ?? 'WhatsApp simulado'}</CardDescription></div></CardHeader>
          <CardContent className="flex min-h-[360px] flex-col gap-4 bg-background p-4 sm:p-6">
            <div className="flex flex-1 flex-col justify-end gap-3" aria-live="polite" aria-label="Mensajes de la conversación">
              {mensajesEnvio.length ? mensajesEnvio.map((mensaje) => <div key={mensaje.id} className={`max-w-[90%] rounded-xl border border-border p-3 text-sm leading-relaxed shadow-sm ${mensaje.tipo === 'salida' ? 'self-end bg-muted' : 'self-start bg-card'}`}><p className="whitespace-pre-wrap">{mensaje.texto}</p><span className="mt-2 flex items-center justify-end gap-1 text-[11px] text-muted-foreground"><time dateTime={mensaje.fecha}>{hora(mensaje.fecha)}</time>{mensaje.tipo === 'salida' && <CheckCheck size={13} aria-label="Enviado" />}</span></div>) : <div className="mx-auto max-w-sm rounded-xl border border-dashed border-border px-4 py-6 text-center"><MessageCircle size={20} aria-hidden="true" className="mx-auto text-muted-foreground" /><p className="mt-2 text-sm font-medium">La conversación está lista</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Envía una plantilla preventiva para verla aquí y probar las respuestas.</p></div>}
            </div>
            <div className="border-t border-border pt-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Respuesta simulada del destinatario</p><div className="grid grid-cols-2 gap-2">{respuestas.map((respuesta) => <Button key={respuesta} variant="outline" className="h-auto min-h-10 whitespace-normal px-2 py-2 text-xs sm:text-sm" onClick={() => envioSeleccionado && responder(envioSeleccionado.id, respuesta)} disabled={!yaTieneMensaje}>{botones[respuesta]}</Button>)}</div></div>
            {mensajesEnvio.some((mensaje) => mensaje.tipo === 'respuesta') && <p className="flex items-center gap-2 rounded-lg bg-risk-normal/10 px-3 py-2 text-xs leading-relaxed text-risk-normal"><ShieldCheck size={15} aria-hidden="true" />Respuesta guardada en la línea de tiempo; el riesgo se recalculó.</p>}
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
