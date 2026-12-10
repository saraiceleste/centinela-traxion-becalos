import { describe, expect, it } from 'vitest'
import { AHORRO_POR_INCIDENCIA_MXN, useCentinelaStore } from './store'
import { AHORA_SIMULADO } from './tiempo'

describe('estado simulado Centinela', () => {
  it('inicia con todos los envíos puntuados y recalcula al avanzar el reloj', () => {
    const inicial = useCentinelaStore.getState()
    try {
      expect(inicial.envios).toHaveLength(36)
      expect(inicial.envios[0].resultadoScore.nivel).toBe('alto')
      expect(inicial.envios[1].resultadoScore.nivel).toBe('alto')
      expect(inicial.envios[2].resultadoScore.nivel).toBe('alto')

      inicial.avanzarTiempo(1)
      const actualizado = useCentinelaStore.getState()
      expect(actualizado.ahoraSimulado.getTime()).toBe(AHORA_SIMULADO.getTime() + 60 * 60 * 1000)
      expect(actualizado.envios.every(({ resultadoScore }) => resultadoScore.actualizadoEn === actualizado.ahoraSimulado.toISOString())).toBe(true)
    } finally {
      useCentinelaStore.setState(inicial, true)
    }
  })

  it('ejecuta una acción, registra la hora, mitiga la señal y actualiza el ahorro', () => {
    const inicial = useCentinelaStore.getState()
    try {
      const envio = inicial.envios[0]
      const accion = envio.accionesSugeridas.find(({ id }) => id.endsWith('alerta-coordinador'))!
      const scoreAntes = envio.resultadoScore.score
      inicial.ejecutarAccion(envio.id, accion.id)
      const actualizado = useCentinelaStore.getState()
      const envioActualizado = actualizado.envios.find(({ id }) => id === envio.id)!
      const accionHecha = envioActualizado.accionesSugeridas.find(({ id }) => id === accion.id)
      expect(actualizado.accionesEjecutadas).toHaveLength(1)
      expect(actualizado.accionesEjecutadas[0].ejecutadaEn).toBe(inicial.ahoraSimulado.toISOString())
      expect(accionHecha?.estado).toBe('ejecutada')
      expect(envioActualizado.resultadoScore.score).toBeLessThan(scoreAntes)
      expect(actualizado.incidenciasEvitadas).toBe(1)
      expect(actualizado.ahorroEstimado).toBe(AHORRO_POR_INCIDENCIA_MXN)

      actualizado.avanzarTiempo(1)
      expect(useCentinelaStore.getState().envios.find(({ id }) => id === envio.id)?.resultadoScore.senales.some(({ id }) => id === 'estancamiento')).toBe(false)
    } finally {
      useCentinelaStore.setState(inicial, true)
    }
  })
})
