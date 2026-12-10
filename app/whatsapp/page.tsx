'use client'

import { useState } from 'react'
import { AlertTriangle, Check, CheckCheck, Clock, MapPin, MessageCircle, Radio, Send, Sparkles } from 'lucide-react'
import envios from '@/data/envios.json'
import zonas from '@/data/zonas.json'
import type { Envio, Zona } from '@/types'

const enviosTipados = (envios as Envio[])
  .filter((e) => e.resultadoScore.nivel === 'alto' || e.resultadoScore.nivel === 'medio')
  .sort((a, b) => b.resultadoScore.puntaje - a.resultadoScore.puntaje)

const zonasTipadas = zonas as Zona[]

function obtenerNombreZona(zonaId: string): string {
  return zonasTipadas.find((z) => z.id === zonaId)?.nombre ?? zonaId
}

function generarPlantilla(envio: Envio, tipo: 'preventivo' | 'confirmar' | 'reprogramar'): string {
  const nombre = envio.destinatario.split(' ')[0]
  const motivo = envio.resultadoScore.senales[0]?.descripcion.toLowerCase() || 'alta demanda en la ruta'

  if (tipo === 'confirmar') {
    return `Hola ${nombre}, te saludamos de Traxion. Tu envío ${envio.id} está programado para hoy entre ${envio.ventanaEntrega} en ${envio.direccion}. ¿Nos confirmas si habrá alguien disponible para recibirlo?`
  }
  if (tipo === 'reprogramar') {
    return `Hola ${nombre}, somos el equipo de Traxion. Detectamos ${motivo} cerca de tu zona. Para evitar contratiempos con tu guía ${envio.id}, ¿prefieres mantener la entrega hoy o reprogramarla para mañana a primera hora?`
  }
  return `Hola ${nombre}, te escribimos de Traxion respecto a tu pedido ${envio.id}. Detectamos ${motivo}, por lo que tu entrega podría ajustarse ligeramente dentro de la ventana de ${envio.ventanaEntrega}. Seguimos monitoreando tu ruta en vivo.`
}

export default function WhatsAppPage() {
  const [seleccionadoId, setSeleccionadoId] = useState(enviosTipados[0]?.id ?? '')
  const [tipoPlantilla, setTipoPlantilla] = useState<'preventivo' | 'confirmar' | 'reprogramar'>('preventivo')
  const [mensajesEditados, setMensajesEditados] = useState<Record<string, string>>({})
  const [notificados, setNotificados] = useState<Record<string, { texto: string; hora: string }>>({})

  const envioActual = enviosTipados.find((e) => e.id === seleccionadoId) ?? enviosTipados[0]
  if (!envioActual) return null

  const textoActual = mensajesEditados[envioActual.id] ?? generarPlantilla(envioActual, tipoPlantilla)
  const yaNotificado = Boolean(notificados[envioActual.id])

  const cambiarPlantilla = (nuevoTipo: 'preventivo' | 'confirmar' | 'reprogramar') => {
    setTipoPlantilla(nuevoTipo)
    setMensajesEditados((prev) => ({ ...prev, [envioActual.id]: generarPlantilla(envioActual, nuevoTipo) }))
  }

  const enviarAviso = () => {
    if (!textoActual.trim()) return
    const hora = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
    setNotificados((prev) => ({ ...prev, [envioActual.id]: { texto: textoActual.trim(), hora } }))
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 py-7 md:px-8 md:py-9">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Radio size={14} className="text-risk-normal" /> Comunicación preventiva
            <span className="size-1.5 rounded-full bg-risk-normal" />
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">WhatsApp</h1>
          <p className="mt-2 text-sm text-muted-foreground">Anticipa desvíos al destinatario antes de que se conviertan en una queja.</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
          <span className="text-muted-foreground">Avisos enviados hoy:</span>
          <span className="font-semibold">{Object.keys(notificados).length} / {enviosTipados.length}</span>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold">Envíos prioritarios ({enviosTipados.length})</h2>
            <span className="text-xs text-muted-foreground">Ordenados por riesgo</span>
          </div>

          {enviosTipados.map((envio) => {
            const activo = envio.id === envioActual.id
            const enviado = Boolean(notificados[envio.id])
            const esAlto = envio.resultadoScore.nivel === 'alto'

            return (
              <button
                key={envio.id}
                type="button"
                onClick={() => { setSeleccionadoId(envio.id); setTipoPlantilla('preventivo') }}
                className={`flex flex-col gap-2.5 rounded-xl border p-4 text-left transition-all ${activo ? 'border-foreground bg-card shadow-sm' : 'border-border bg-card/60 hover:bg-card'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{envio.id}</span>
                      {enviado ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-risk-normal/15 px-2 py-0.5 text-[11px] font-medium text-risk-normal">
                          <CheckCheck size={12} /> Notificado
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${esAlto ? 'bg-risk-high/15 text-risk-high' : 'bg-risk-medium/15 text-risk-medium'}`}>
                          <AlertTriangle size={11} /> {esAlto ? 'Alto' : 'Medio'} · {envio.resultadoScore.puntaje}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{envio.destinatario}</p>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={12} /> {envio.ventanaEntrega}
                  </span>
                </div>
                {envio.resultadoScore.senales[0] && (
                  <p className="rounded-lg bg-muted/70 px-3 py-1.5 text-xs text-muted-foreground">
                    Señal: {envio.resultadoScore.senales[0].descripcion}
                  </p>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-card p-5 md:p-6 lg:col-span-7">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Destinatario seleccionado</span>
                <h2 className="mt-1 text-lg font-semibold">{envioActual.destinatario} · {envioActual.id}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin size={13} /> {envioActual.direccion} · {obtenerNombreZona(envioActual.zonaId)}
                </p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>Ventana comprometida</p>
                <p className="mt-0.5 font-semibold text-foreground">{envioActual.ventanaEntrega}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Sparkles size={13} /> Plantilla sugerida
              </span>
              <div className="flex flex-wrap gap-2">
                {(['preventivo', 'confirmar', 'reprogramar'] as const).map((tipo) => (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => cambiarPlantilla(tipo)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${tipoPlantilla === tipo ? 'border-foreground bg-foreground text-background' : 'border-border bg-background hover:bg-muted'}`}
                  >
                    {tipo === 'preventivo' ? 'Aviso de demora' : tipo === 'confirmar' ? 'Confirmar recepción' : 'Reprogramar'}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="mb-3 flex items-center gap-2 border-b border-border/70 pb-2.5">
                <div className="flex size-8 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <MessageCircle size={16} />
                </div>
                <div>
                  <p className="text-xs font-semibold">Traxion Última Milla · Oficial</p>
                  <p className="text-[11px] text-muted-foreground">Vista previa del destinatario</p>
                </div>
              </div>
              <div className="ml-auto max-w-md rounded-2xl rounded-tr-sm bg-emerald-500/15 p-3.5 text-sm">
                <p>{notificados[envioActual.id]?.texto ?? textoActual}</p>
                <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
                  <span>{notificados[envioActual.id]?.hora ?? 'Ahora'}</span>
                  {yaNotificado ? <CheckCheck size={14} className="text-sky-500" /> : <Check size={14} />}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Personalizar mensaje antes de enviar
              </p>
              <textarea
                rows={3}
                value={textoActual}
                onChange={(e) =>
                  setMensajesEditados((prev) => ({ ...prev, [envioActual.id]: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-foreground"
              />
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              {yaNotificado
                ? `Aviso registrado a las ${notificados[envioActual.id].hora} · Queja mitigada.`
                : 'Simulación vía API de WhatsApp Business.'}
            </p>
            <button
              type="button"
              onClick={enviarAviso}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors sm:w-auto ${
                yaNotificado
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-foreground text-background hover:opacity-90'
              }`}
            >
              {yaNotificado ? (
                <>
                  <CheckCheck size={16} /> Reenviar actualización
                </>
              ) : (
                <>
                  <Send size={16} /> Enviar mensaje preventivo
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

