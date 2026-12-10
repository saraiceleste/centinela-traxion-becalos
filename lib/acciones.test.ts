import { describe, expect, it } from 'vitest'
import enviosMock from '../data/envios.json'
import repartidoresMock from '../data/repartidores.json'
import zonasMock from '../data/zonas.json'
import { AHORA_SIMULADO } from './tiempo'
import { sugerirAcciones, resumirCasoConIA } from './acciones'
import { calcularScore } from './score'
import type { ContextoScore, Envio, Repartidor, Zona } from '../types'

const envios = enviosMock as Envio[]
const repartidores = repartidoresMock as Repartidor[]
const zonas = zonasMock as Zona[]

function contextoPara(envio: Envio): ContextoScore {
  const zona = zonas.find((item) => item.id === envio.zonaId)
  const repartidor = repartidores.find((item) => item.id === envio.repartidorId)
  const pendientes = repartidor ? repartidor.paradasAsignadas - repartidor.paradasCompletadas : 0
  return {
    zona,
    repartidor,
    zonas,
    repartidores,
    paradasPendientes: pendientes,
    minutosPromedioPorParada: 50,
    horasRestantesTurno: 3,
    etaProyectada: envio.estado === 'entregado' ? undefined : new Date(AHORA_SIMULADO.getTime() + pendientes * 50 * 60_000),
  }
}

describe('acciones sugeridas y resumen del caso', () => {
  it('propone acciones de anomalía, con plantilla personalizada y datos de estado operativos', () => {
    const envio = envios[1]
    const score = calcularScore(envio, contextoPara(envio), AHORA_SIMULADO)
    const acciones = sugerirAcciones(score, envio)
    const mensaje = acciones.find(({ id }) => id.endsWith('confirmar-recepcion'))

    expect(acciones.map(({ id }) => id)).toEqual(expect.arrayContaining([
      expect.stringContaining('poner-en-revision'),
      expect.stringContaining('confirmar-recepcion'),
      expect.stringContaining('validar-evidencia'),
      expect.stringContaining('alertar-soporte'),
    ]))
    expect(mensaje?.plantillaMensaje).toContain(envio.destinatario)
    expect(mensaje?.plantillaMensaje).toContain(envio.id)
    expect(mensaje?.plantillaMensaje).toContain('¿Recibiste tu paquete?')
  })

  it('usa un resumen fijo cuando no se inyecta IA o cuando el generador falla', async () => {
    const envio = envios[2]
    const resultado = calcularScore(envio, contextoPara(envio), AHORA_SIMULADO)
    const resumen = await resumirCasoConIA(envio, resultado)
    const resumenTrasFallo = await resumirCasoConIA(envio, resultado, async () => { throw new Error('sin conexión') })

    expect(resumen).toContain(envio.id)
    expect(resumen).toContain(`Riesgo ${resultado.nivel}`)
    expect(resumenTrasFallo).toBe(resumen)
  })
})
