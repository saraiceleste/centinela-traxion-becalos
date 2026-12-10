import { describe, expect, it } from 'vitest'
import enviosMock from '../data/envios.json'
import repartidoresMock from '../data/repartidores.json'
import zonasMock from '../data/zonas.json'
import { AHORA_SIMULADO } from './tiempo'
import { calcularScore, distanciaHaversineMetros } from './score'
import type { ContextoScore, Envio, Repartidor, Zona } from '../types'

const envios = enviosMock as Envio[]
const repartidores = repartidoresMock as Repartidor[]
const zonas = zonasMock as Zona[]
const ahora = AHORA_SIMULADO

function contextoPara(envio: Envio): ContextoScore {
  const zona = zonas.find((item) => item.id === envio.zonaId)
  const repartidor = repartidores.find((item) => item.id === envio.repartidorId)
  const paradasPendientes = repartidor ? repartidor.paradasAsignadas - repartidor.paradasCompletadas : 0
  const etaProyectada = envio.estado === 'entregado'
    ? undefined
    : new Date(ahora.getTime() + paradasPendientes * 50 * 60_000)
  return {
    zona,
    repartidor,
    zonas,
    repartidores,
    paradasPendientes,
    minutosPromedioPorParada: 50,
    horasRestantesTurno: 3,
    etaProyectada,
    hubNombre: `Hub ${zona?.ciudad.split(',')[0] ?? 'de distribución'}`,
  }
}

describe('calcularScore', () => {
  it('pone los tres casos estrella en nivel alto', () => {
    const estancado = calcularScore(envios[0], contextoPara(envios[0]), ahora)
    const entregaDudosa = calcularScore(envios[1], contextoPara(envios[1]), ahora)
    const frustracion = calcularScore(envios[2], contextoPara(envios[2]), ahora)

    expect(estancado.score).toBeGreaterThanOrEqual(70)
    expect(estancado.nivel).toBe('alto')
    expect(estancado.senales.map(({ id }) => id)).toEqual(expect.arrayContaining(['estancamiento', 'ventana-comprometida', 'frustracion-destinatario']))

    expect(entregaDudosa.score).toBeGreaterThanOrEqual(70)
    expect(entregaDudosa.nivel).toBe('alto')
    expect(entregaDudosa.senales.map(({ id }) => id)).toEqual(expect.arrayContaining(['anomalia-cierre', 'reintentos-fallos', 'frustracion-destinatario']))

    expect(frustracion.score).toBeGreaterThanOrEqual(70)
    expect(frustracion.nivel).toBe('alto')
    expect(frustracion.senales.map(({ id }) => id)).toEqual(expect.arrayContaining(['reintentos-fallos', 'frustracion-destinatario', 'ventana-comprometida']))
  })

  it('mantiene un envío limpio por debajo de 40', () => {
    const normal = calcularScore(envios[20], contextoPara(envios[20]), ahora)
    expect(normal.score).toBeLessThan(40)
    expect(normal.nivel).toBe('normal')
  })

  it('calcula la distancia geográfica con Haversine en metros', () => {
    const distancia = distanciaHaversineMetros(20.6748, -103.3459, 20.678, -103.3433)
    expect(distancia).toBeGreaterThan(350)
    expect(distancia).toBeLessThan(500)
  })

  it('limita la suma de señales a 100', () => {
    const anomalo = envios[1]
    const resultado = calcularScore(anomalo, {
      ...contextoPara(anomalo),
      cierresEnRafaga: 3,
      etaProyectada: new Date(ahora.getTime() + 24 * 60 * 60_000),
    }, ahora)
    expect(resultado.score).toBeLessThanOrEqual(100)
  })
})
