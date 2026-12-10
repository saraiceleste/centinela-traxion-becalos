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

interface EstadoCentinela {
  envios: Envio[]
  ahoraSimulado: Date
  accionesEjecutadas: AccionEjecutada[]
  senalesMitigadas: Record<string, string[]>
  incidenciasEvitadas: number
  ahorroEstimado: number
  filtroRiesgo: NivelRiesgo | 'todos'
  envioSeleccionado: string | null
  establecerFiltro: (filtro: NivelRiesgo | 'todos') => void
  seleccionarEnvio: (id: string | null) => void
  avanzarTiempo: (horas: number) => void
  ejecutarAccion: (envioId: string, accionId: string) => void
}

export const useCentinelaStore = create<EstadoCentinela>((set) => {
  const ahoraInicial = new Date(AHORA_SIMULADO.getTime())
  return {
    envios: recalcularEnvios(enviosBase, ahoraInicial, {}, []),
    ahoraSimulado: ahoraInicial,
    accionesEjecutadas: [],
    senalesMitigadas: {},
    incidenciasEvitadas: 0,
    ahorroEstimado: 0,
    filtroRiesgo: 'todos',
    envioSeleccionado: null,
    establecerFiltro: (filtroRiesgo) => set({ filtroRiesgo }),
    seleccionarEnvio: (envioSeleccionado) => set({ envioSeleccionado }),
    avanzarTiempo: (horas) => {
      if (!Number.isFinite(horas) || horas < 0) throw new RangeError('Las horas para avanzar deben ser un número finito no negativo.')
      set((estado) => {
        const ahoraSimulado = new Date(estado.ahoraSimulado.getTime() + horas * 60 * 60 * 1000)
        return {
          ahoraSimulado,
          envios: recalcularEnvios(estado.envios, ahoraSimulado, estado.senalesMitigadas, estado.accionesEjecutadas),
        }
      })
    },
    ejecutarAccion: (envioId, accionId) => set((estado) => {
      const envio = estado.envios.find((item) => item.id === envioId)
      const accion = envio?.accionesSugeridas.find((item) => item.id === accionId)
      if (!envio || !accion || accion.estado === 'ejecutada') return estado

      const claveAccion = accionId.slice(envioId.length + 1)
      const senalMitigada = SENAL_POR_ACCION[claveAccion]
      const senalesMitigadas = senalMitigada
        ? { ...estado.senalesMitigadas, [envioId]: [...new Set([...(estado.senalesMitigadas[envioId] ?? []), senalMitigada])] }
        : estado.senalesMitigadas
      const registro: AccionEjecutada = {
        id: `accion-${estado.accionesEjecutadas.length + 1}`,
        envioId,
        accionId,
        titulo: accion.titulo,
        ejecutor: accion.ejecutor,
        canal: accion.canal,
        ejecutadaEn: estado.ahoraSimulado.toISOString(),
        incidenciaEvitada: true,
      }
      const accionesEjecutadas = [...estado.accionesEjecutadas, registro]
      const enviosConAccionHecha = estado.envios.map((item) => item.id !== envioId ? item : {
        ...item,
        accionesSugeridas: item.accionesSugeridas.map((sugerida) => sugerida.id === accionId ? { ...sugerida, estado: 'ejecutada' as const } : sugerida),
      })
      const incidenciasEvitadas = estado.incidenciasEvitadas + 1
      return {
        envios: recalcularEnvios(enviosConAccionHecha, estado.ahoraSimulado, senalesMitigadas, accionesEjecutadas),
        senalesMitigadas,
        accionesEjecutadas,
        incidenciasEvitadas,
        ahorroEstimado: incidenciasEvitadas * AHORRO_POR_INCIDENCIA_MXN,
      }
    }),
  }
})
