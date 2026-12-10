export const AHORA_SIMULADO = new Date('2026-12-09T15:00:00-06:00')

export function avanzarHoras(n: number): Date {
  return new Date(AHORA_SIMULADO.getTime() + n * 60 * 60 * 1000)
}

export function fechaRelativa(horasAntes: number, minutosAntes = 0): string {
  return new Date(AHORA_SIMULADO.getTime() - horasAntes * 3_600_000 - minutosAntes * 60_000).toISOString()
}

export function formatearHora(fecha: string, locale = 'es-MX'): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(fecha))
}

export function minutosTranscurridos(fecha: string, ahora = AHORA_SIMULADO.getTime()): number {
  return Math.max(0, Math.floor((ahora - new Date(fecha).getTime()) / 60_000))
}

export function formatearHace(fecha: string, ahora = AHORA_SIMULADO.getTime()): string {
  const minutos = minutosTranscurridos(fecha, ahora)
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.floor(minutos / 60)
  const minutosRestantes = minutos % 60
  return minutosRestantes ? `hace ${horas} h ${minutosRestantes} min` : `hace ${horas} h`
}
