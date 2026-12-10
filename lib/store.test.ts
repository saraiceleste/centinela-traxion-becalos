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

  it('registra acciones y estima ahorro solo cuando se marca incidencia evitada', () => {
    const inicial = useCentinelaStore.getState()
    try {
      const envio = inicial.envios[0]
      const accion = envio.accionesSugeridas[0]
      inicial.registrarAccionEjecutada(envio.id, accion, true)
      const actualizado = useCentinelaStore.getState()
      expect(actualizado.accionesEjecutadas).toHaveLength(1)
      expect(actualizado.incidenciasEvitadas).toBe(1)
      expect(actualizado.ahorroEstimado).toBe(AHORRO_POR_INCIDENCIA_MXN)
    } finally {
      useCentinelaStore.setState(inicial, true)
    }
  })
})
