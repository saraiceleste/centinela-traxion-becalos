import { describe, expect, it } from 'vitest'
import envios from './envios.json'
import repartidores from './repartidores.json'
import zonas from './zonas.json'
import { AHORA_SIMULADO } from '../lib/tiempo'
import type { Envio, Repartidor, Zona } from '../types'

const enviosTipados = envios as Envio[]
const repartidoresTipados = repartidores as Repartidor[]
const zonasTipadas = zonas as Zona[]

const distanciaMetros = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const rad = (valor: number) => (valor * Math.PI) / 180
  const x = rad(lng2 - lng1) * Math.cos(rad((lat1 + lat2) / 2))
  const y = rad(lat2 - lat1)
  return Math.sqrt(x * x + y * y) * 6_371_000
}

describe('datos simulados Centinela Redpack', () => {
  it('cumple los contratos TypeScript y la distribución obligatoria', () => {
    expect(enviosTipados).toHaveLength(36)
    expect(repartidoresTipados).toHaveLength(5)
    expect(zonasTipadas).toHaveLength(3)
    expect(enviosTipados.filter(({ resultadoScore }) => resultadoScore.nivel === 'alto')).toHaveLength(6)
    expect(enviosTipados.filter(({ resultadoScore }) => resultadoScore.nivel === 'medio')).toHaveLength(10)
    expect(enviosTipados.filter(({ resultadoScore }) => resultadoScore.nivel === 'normal')).toHaveLength(20)
    expect(new Set(enviosTipados.map(({ id }) => id)).size).toBe(36)
    expect(zonasTipadas.some((zona) => zona.tasaHistoricaIncidencias > 2 * (zonasTipadas.reduce((total, item) => total + item.tasaHistoricaIncidencias, 0) / zonasTipadas.length))).toBe(true)
  })

  it('incluye los tres casos de riesgo prioritarios', () => {
    const estancado = enviosTipados.find(({ resultadoScore }) => resultadoScore.senales.some(({ tipo }) => tipo === 'inactividad'))!
    const escaneosHub = estancado.eventos.filter(({ tipo }) => tipo === 'escaneo_hub')
    expect(escaneosHub).toHaveLength(1)
    expect(AHORA_SIMULADO.getTime() - new Date(escaneosHub[0].timestamp).getTime()).toBe(14 * 60 * 60 * 1000)
    expect(estancado.eventos.filter(({ tipo }) => tipo === 'consulta_rastreo')).toHaveLength(3)
    expect(new Date(estancado.promesaEntrega).toLocaleDateString('en-US', { timeZone: 'America/Mexico_City' })).toBe(AHORA_SIMULADO.toLocaleDateString('en-US', { timeZone: 'America/Mexico_City' }))

    const dudoso = enviosTipados.find(({ resultadoScore }) => resultadoScore.senales.some(({ tipo }) => tipo === 'entrega_dudosa'))!
    const cierre = dudoso.eventos.find(({ tipo }) => tipo === 'entregado')!
    expect(cierre.datos?.foto).toBe(false)
    expect(cierre.datos?.codigo).toBe(false)
    expect(cierre.datos?.segundosParada).toBe(12)
    expect(distanciaMetros(dudoso.lat, dudoso.lng, cierre.datos!.lat as number, cierre.datos!.lng as number)).toBeGreaterThan(350)
    expect(distanciaMetros(dudoso.lat, dudoso.lng, cierre.datos!.lat as number, cierre.datos!.lng as number)).toBeLessThan(500)

    const frustrado = enviosTipados.find(({ resultadoScore }) => resultadoScore.senales.some(({ tipo }) => tipo === 'frustracion'))!
    expect(frustrado.eventos.filter(({ tipo }) => tipo === 'intento_fallido')).toHaveLength(2)
    const consultasRecientes = frustrado.eventos.filter(({ tipo, timestamp }) => tipo === 'consulta_rastreo' && AHORA_SIMULADO.getTime() - new Date(timestamp).getTime() <= 2 * 60 * 60 * 1000)
    expect(consultasRecientes).toHaveLength(4)
  })

  it('mantiene eventos y promesas anclados al reloj simulado', () => {
    for (const envio of enviosTipados) {
      expect(envio.id).toMatch(/^RP-\d{6}$/)
      expect(new Date(envio.promesaEntrega).getTime()).toBeGreaterThanOrEqual(AHORA_SIMULADO.getTime())
      for (const evento of envio.eventos) {
        expect(evento.fecha).toBe(evento.timestamp)
        expect(new Date(evento.timestamp).getTime()).toBeLessThanOrEqual(AHORA_SIMULADO.getTime())
      }
    }
  })
})
