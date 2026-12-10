import { create } from 'zustand'
import enviosMock from '../data/envios.json'
import repartidoresMock from '../data/repartidores.json'
import zonasMock from '../data/zonas.json'
import { sugerirAcciones } from './acciones'
import { calcularScore } from './score'
import { AHORA_SIMULADO } from './tiempo'
import type { AccionEjecutada, AccionSugerida, ContextoScore, Envio, NivelRiesgo, Repartidor, Zona } from '@/types'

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
  const repartidor = repartidores.find((item) => item.id === envio.repartidorId)
  const paradasPendientes = repartidor ? Math.max(0, repartidor.paradasAsignadas - repartidor.paradasCompletadas) : 0
  const etaProyectada = envio.estado === 'entregado'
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

function recalcularEnvios(envios: Envio[], ahora: Date): Envio[] {
  return envios.map((envio) => {
    const resultadoScore = calcularScore(envio, contextoDeEnvio(envio, ahora), ahora)
    return { ...envio, resultadoScore, accionesSugeridas: sugerirAcciones(resultadoScore, envio) }
  })
}

interface EstadoCentinela {
  envios: Envio[]
  ahoraSimulado: Date
  accionesEjecutadas: AccionEjecutada[]
  incidenciasEvitadas: number
  ahorroEstimado: number
  filtroRiesgo: NivelRiesgo | 'todos'
  envioSeleccionado: string | null
  establecerFiltro: (filtro: NivelRiesgo | 'todos') => void
  seleccionarEnvio: (id: string | null) => void
  avanzarTiempo: (horas: number) => void
  registrarAccionEjecutada: (envioId: string, accion: AccionSugerida, incidenciaEvitada?: boolean) => void
}

export const useCentinelaStore = create<EstadoCentinela>((set) => {
  const ahoraInicial = new Date(AHORA_SIMULADO.getTime())
  return {
    envios: recalcularEnvios(enviosBase, ahoraInicial),
    ahoraSimulado: ahoraInicial,
    accionesEjecutadas: [],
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
        return { ahoraSimulado, envios: recalcularEnvios(estado.envios, ahoraSimulado) }
      })
    },
    registrarAccionEjecutada: (envioId, accion, incidenciaEvitada = false) => set((estado) => {
      const secuencia = estado.accionesEjecutadas.length + 1
      const registro: AccionEjecutada = {
        id: `accion-${secuencia}`,
        envioId,
        accionId: accion.id,
        titulo: accion.titulo,
        ejecutor: accion.ejecutor,
        canal: accion.canal,
        ejecutadaEn: estado.ahoraSimulado.toISOString(),
        incidenciaEvitada,
      }
      const incidenciasEvitadas = estado.incidenciasEvitadas + Number(incidenciaEvitada)
      return {
        accionesEjecutadas: [...estado.accionesEjecutadas, registro],
        incidenciasEvitadas,
        ahorroEstimado: incidenciasEvitadas * AHORRO_POR_INCIDENCIA_MXN,
      }
    }),
  }
})
