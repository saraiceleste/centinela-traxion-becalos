import { create } from 'zustand'
import enviosMock from '../data/envios.json'
import repartidoresMock from '../data/repartidores.json'
import zonasMock from '../data/zonas.json'
import { sugerirAcciones } from './acciones'
import { calcularScore, nivelDesdeScore } from './score'
import { AHORA_SIMULADO } from './tiempo'
import type { AccionEjecutada, ContextoScore, Envio, NivelRiesgo, Repartidor, Zona } from '@/types'

export const AHORRO_POR_INCIDENCIA_MXN = 180 // SUPUESTO editable: ahorro estimado por incidencia evitada.
const MINUTOS_PROMEDIO_POR_PARADA = 50 // SUPUESTO de planeación para la simulación.
const enviosBase = enviosMock as Envio[]
const repartidores = repartidoresMock as Repartidor[]
const zonas = zonasMock as Zona[]

function horasRestantesDelTurno(ahora: Date): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Mexico_City',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(ahora)
  const hora = Number(partes.find((parte) => parte.type === 'hour')?.value ?? 0)
  const minuto = Number(partes.find((parte) => parte.type === 'minute')?.value ?? 0)
  return Math.max(0, 18 - hora - minuto / 60)
}

function contextoDeEnvio(envio: Envio, ahora: Date): ContextoScore {
  const zona = zonas.find((item) => item.id === envio.zonaId)
  const repartidor = envio.estado === 'entregado' ? undefined : repartidores.find((item) => item.id === envio.repartidorId)
  const paradasPendientes = envio.estado === 'entregado'
    ? undefined
    : repartidor ? Math.max(0, repartidor.paradasAsignadas - repartidor.paradasCompletadas) : 0
  const etaProyectada = envio.estado === 'entregado' || paradasPendientes === undefined
    ? undefined
    : new Date(ahora.getTime() + paradasPendientes * MINUTOS_PROMEDIO_POR_PARADA * 60_000)
  return {
    zona,
    repartidor,
    zonas,
    repartidores,
    paradasPendientes,
    minutosPromedioPorParada: MINUTOS_PROMEDIO_POR_PARADA,
    horasRestantesTurno: horasRestantesDelTurno(ahora),
    etaProyectada,
    hubNombre: `Hub ${zona?.ciudad.split(',')[0] ?? 'de distribución'}`,
  }
}

const SENAL_POR_ACCION: Record<string, string> = {
  'alerta-coordinador': 'estancamiento',
  'verificacion-fisica': 'estancamiento',
  'priorizar-salida': 'estancamiento',
  'avisar-seller': 'estancamiento',
  'confirmar-ventana': 'ventana-comprometida',
  'reasignar-parada': 'ventana-comprometida',
  'ofrecer-pickup': 'reintentos-fallos',
  'reprogramar-fecha': 'reintentos-fallos',
  'marcar-prioridad': 'reintentos-fallos',
  'poner-en-revision': 'anomalia-cierre',
  'confirmar-recepcion': 'anomalia-cierre',
  'validar-evidencia': 'anomalia-cierre',
  'alertar-soporte': 'anomalia-cierre',
  'escalar-soporte': 'frustracion-destinatario',
  'mensaje-empatico': 'frustracion-destinatario',
  'reforzar-prueba-entrega': 'historial-operativo',
}

function recalcularEnvios(
  envios: Envio[],
  ahora: Date,
  senalesMitigadas: Record<string, string[]>,
  accionesEjecutadas: AccionEjecutada[],
): Envio[] {
  return envios.map((envio) => {
    const calculo = calcularScore(envio, contextoDeEnvio(envio, ahora), ahora)
    const mitigadas = new Set(senalesMitigadas[envio.id] ?? [])
    const senales = calculo.senales.filter((senal) => !mitigadas.has(senal.id))
    const score = Math.min(100, senales.reduce((total, senal) => total + senal.puntos, 0))
    const resultadoScore = { ...calculo, senales, score, puntaje: score, nivel: nivelDesdeScore(score) }
    const sugeridas = sugerirAcciones(resultadoScore, envio)
    const ejecutadas = envio.accionesSugeridas
      .filter((accion) => accionesEjecutadas.some((registro) => registro.envioId === envio.id && registro.accionId === accion.id))
      .map((accion) => ({ ...accion, estado: 'ejecutada' as const }))
    const idsSugeridas = new Set(sugeridas.map((accion) => accion.id))
    return {
      ...envio,
      resultadoScore,
      accionesSugeridas: [...sugeridas, ...ejecutadas.filter((accion) => !idsSugeridas.has(accion.id))],
    }
  })
}

export interface MensajeWhatsApp {
  id: string
  envioId: string
  texto: string
  tipo: 'salida' | 'respuesta'
  fecha: string
}

const repartidoresBase = repartidores.map((item) => ({ ...item, ubicacionActual: { ...item.ubicacionActual } }))

function estadoInicial() {
  const ahoraSimulado = new Date(AHORA_SIMULADO.getTime())
  return {
    envios: recalcularEnvios(enviosBase.map((envio) => ({ ...envio, eventos: [...envio.eventos] })), ahoraSimulado, {}, []),
    ahoraSimulado,
    repartidores: repartidoresBase.map((item) => ({ ...item, ubicacionActual: { ...item.ubicacionActual } })),
    accionesEjecutadas: [] as AccionEjecutada[],
    senalesMitigadas: {} as Record<string, string[]>,
    mensajesWhatsApp: [] as MensajeWhatsApp[],
    casosTomados: [] as string[],
    incidenciasEvitadas: 0,
    ahorroEstimado: 0,
    filtroRiesgo: 'todos' as NivelRiesgo | 'todos',
    envioSeleccionado: null as string | null,
  }
}

interface EstadoCentinela extends ReturnType<typeof estadoInicial> {
  establecerFiltro: (filtro: NivelRiesgo | 'todos') => void
  seleccionarEnvio: (id: string | null) => void
  avanzarTiempo: (horas: number) => void
  ejecutarAccion: (envioId: string, accionId: string) => void
  reasignarParada: (envioId: string, repartidorId: string) => void
  responderWhatsApp: (envioId: string, respuesta: 'Confirmar' | 'Reprogramar' | 'Sí recibí' | 'No recibí') => void
  tomarCaso: (envioId: string) => void
  reiniciarDemo: () => void
}

export const useCentinelaStore = create<EstadoCentinela>((set) => ({
  ...estadoInicial(),
  establecerFiltro: (filtroRiesgo) => set({ filtroRiesgo }),
  seleccionarEnvio: (envioSeleccionado) => set({ envioSeleccionado }),
  reiniciarDemo: () => set(estadoInicial()),
  avanzarTiempo: (horas) => {
    if (!Number.isFinite(horas) || horas < 0) throw new RangeError('Las horas para avanzar deben ser un número finito no negativo.')
    set((estado) => {
      const ahoraSimulado = new Date(estado.ahoraSimulado.getTime() + horas * 60 * 60 * 1000)
      return { ahoraSimulado, envios: recalcularEnvios(estado.envios, ahoraSimulado, estado.senalesMitigadas, estado.accionesEjecutadas) }
    })
  },
  reasignarParada: (envioId, repartidorId) => set((estado) => {
    const envio = estado.envios.find((item) => item.id === envioId)
    const destino = estado.repartidores.find((item) => item.id === repartidorId)
    if (!envio || !destino || envio.repartidorId === repartidorId || envio.estado === 'entregado' || destino.zonaId !== envio.zonaId) return estado
    const origen = estado.repartidores.find((item) => item.id === envio.repartidorId)
    const repartidoresActualizados = estado.repartidores.map((repartidor) => {
      if (repartidor.id === envio.repartidorId) return { ...repartidor, paradasAsignadas: Math.max(repartidor.paradasCompletadas, repartidor.paradasAsignadas - 1) }
      if (repartidor.id === repartidorId) return { ...repartidor, paradasAsignadas: repartidor.paradasAsignadas + 1 }
      return repartidor
    })
    const fecha = estado.ahoraSimulado.toISOString()
    const enviosActualizados = estado.envios.map((item) => item.id !== envioId ? item : {
      ...item,
      repartidorId,
      eventos: [...item.eventos, { id: `${item.id}-reasignacion-${estado.accionesEjecutadas.length + 1}`, fecha, timestamp: fecha, tipo: 'parada_reasignada', descripcion: `Parada reasignada de ${origen?.nombre ?? 'repartidor anterior'} a ${destino.nombre}.` }],
    })
    return { repartidores: repartidoresActualizados, envios: recalcularEnvios(enviosActualizados, estado.ahoraSimulado, estado.senalesMitigadas, estado.accionesEjecutadas) }
  }),
  responderWhatsApp: (envioId, respuesta) => set((estado) => {
    const envio = estado.envios.find((item) => item.id === envioId)
    if (!envio) return estado
    const fecha = estado.ahoraSimulado.toISOString()
    const tipoEvento = respuesta === 'Sí recibí' ? 'destinatario_confirmo_recepcion' : respuesta === 'No recibí' ? 'destinatario_no_recibio' : respuesta === 'Reprogramar' ? 'reprogramacion_destinatario' : 'confirmacion_ventana'
    const descripcion = respuesta === 'Sí recibí' ? 'El destinatario confirmó que recibió el paquete.' : respuesta === 'No recibí' ? 'El destinatario indicó que no recibió el paquete; se mantiene seguimiento.' : respuesta === 'Reprogramar' ? 'El destinatario solicitó reprogramar la entrega.' : 'El destinatario confirmó la ventana de entrega propuesta.'
    const evento = { id: `${envioId}-respuesta-${estado.mensajesWhatsApp.length + 1}`, fecha, timestamp: fecha, tipo: tipoEvento, descripcion }
    const clavesMitigadas = respuesta === 'Sí recibí' ? ['anomalia-cierre', 'frustracion-destinatario'] : ['frustracion-destinatario']
    const senalesMitigadas = { ...estado.senalesMitigadas, [envioId]: [...new Set([...(estado.senalesMitigadas[envioId] ?? []), ...clavesMitigadas])] }
    const nuevoEstado: Envio['estado'] = respuesta === 'Sí recibí' ? 'entregado' : respuesta === 'No recibí' ? 'en_riesgo' : respuesta === 'Reprogramar' ? 'pendiente' : 'en_camino'
    const enviosActualizados = estado.envios.map((item) => item.id === envioId ? { ...item, estado: nuevoEstado, eventos: [...item.eventos, evento] } : item)
    const repartidoresActualizados = respuesta === 'Sí recibí' && envio.estado !== 'entregado'
      ? estado.repartidores.map((repartidor) => repartidor.id === envio.repartidorId ? { ...repartidor, paradasCompletadas: Math.min(repartidor.paradasAsignadas, repartidor.paradasCompletadas + 1) } : repartidor)
      : estado.repartidores
    const mensaje: MensajeWhatsApp = { id: evento.id, envioId, texto: respuesta, tipo: 'respuesta', fecha }
    return { envios: recalcularEnvios(enviosActualizados, estado.ahoraSimulado, senalesMitigadas, estado.accionesEjecutadas), senalesMitigadas, repartidores: repartidoresActualizados, mensajesWhatsApp: [...estado.mensajesWhatsApp, mensaje] }
  }),
  tomarCaso: (envioId) => set((estado) => estado.casosTomados.includes(envioId) ? estado : { casosTomados: [...estado.casosTomados, envioId] }),
  ejecutarAccion: (envioId, accionId) => set((estado) => {
    const envio = estado.envios.find((item) => item.id === envioId)
    const accion = envio?.accionesSugeridas.find((item) => item.id === accionId)
    if (!envio || !accion || accion.estado === 'ejecutada') return estado
    const claveAccion = accionId.slice(envioId.length + 1)
    const senalMitigada = SENAL_POR_ACCION[claveAccion]
    const senalesMitigadas = senalMitigada ? { ...estado.senalesMitigadas, [envioId]: [...new Set([...(estado.senalesMitigadas[envioId] ?? []), senalMitigada])] } : estado.senalesMitigadas
    const registro: AccionEjecutada = { id: `accion-${estado.accionesEjecutadas.length + 1}`, envioId, accionId, titulo: accion.titulo, ejecutor: accion.ejecutor, canal: accion.canal, ejecutadaEn: estado.ahoraSimulado.toISOString(), incidenciaEvitada: true }
    const accionesEjecutadas = [...estado.accionesEjecutadas, registro]
    const enviosConAccionHecha = estado.envios.map((item) => item.id !== envioId ? item : { ...item, accionesSugeridas: item.accionesSugeridas.map((sugerida) => sugerida.id === accionId ? { ...sugerida, estado: 'ejecutada' as const } : sugerida) })
    const mensaje: MensajeWhatsApp | null = accion.canal === 'whatsapp' ? { id: registro.id, envioId, texto: accion.plantillaMensaje, tipo: 'salida', fecha: registro.ejecutadaEn } : null
    const incidenciasEvitadas = estado.incidenciasEvitadas + 1
    return { envios: recalcularEnvios(enviosConAccionHecha, estado.ahoraSimulado, senalesMitigadas, accionesEjecutadas), senalesMitigadas, accionesEjecutadas, mensajesWhatsApp: mensaje ? [...estado.mensajesWhatsApp, mensaje] : estado.mensajesWhatsApp, incidenciasEvitadas, ahorroEstimado: incidenciasEvitadas * AHORRO_POR_INCIDENCIA_MXN }
  }),
}))
