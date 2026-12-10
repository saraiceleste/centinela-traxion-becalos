import type { ContextoScore, Envio, NivelRiesgo, ResultadoScore, SenalScore } from '@/types'

export type InstanteScore = Date | string | number

const RADIO_TIERRA_METROS = 6_371_000
const DOS_HORAS_MS = 2 * 60 * 60 * 1000
const QUINCE_MINUTOS_MS = 15 * 60 * 1000
const RADIO_RAFAGA_METROS = 50

function aEpoch(instante: InstanteScore): number {
  return instante instanceof Date ? instante.getTime() : new Date(instante).getTime()
}

function timestampEvento(evento: Envio['eventos'][number]): number {
  return new Date(evento.timestamp || evento.fecha).getTime()
}

function normalizarTexto(valor: string): string {
  return valor.toLocaleLowerCase('es-MX').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function horasTexto(milisegundos: number): string {
  const minutos = Math.max(0, Math.floor(milisegundos / 60_000))
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return resto ? `${horas} h ${resto} min` : `${horas} h`
}

function agregarSenal(
  senales: SenalScore[],
  id: string,
  nombre: string,
  puntos: number,
  razon: string,
  detectadaEn: string,
): void {
  senales.push({ id, nombre, puntos, razon, tipo: id, descripcion: razon, peso: puntos, detectadaEn })
}

function coordenadasCierre(evento: Envio['eventos'][number]): { lat: number; lng: number } | null {
  const lat = evento.datos?.lat ?? evento.latitud
  const lng = evento.datos?.lng ?? evento.longitud
  return typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : null
}

/** Distancia geodésica entre dos pares de coordenadas, expresada en metros. */
export function distanciaHaversineMetros(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const radianes = (grados: number) => (grados * Math.PI) / 180
  const diferenciaLatitud = radianes(lat2 - lat1)
  const diferenciaLongitud = radianes(lng2 - lng1)
  const latitudInicial = radianes(lat1)
  const latitudFinal = radianes(lat2)
  const a = Math.sin(diferenciaLatitud / 2) ** 2
    + Math.cos(latitudInicial) * Math.cos(latitudFinal) * Math.sin(diferenciaLongitud / 2) ** 2
  const arcoCentral = 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)))
  return RADIO_TIERRA_METROS * arcoCentral
}

export function nivelDesdeScore(score: number): NivelRiesgo {
  if (score >= 70) return 'alto'
  if (score >= 40) return 'medio'
  return 'normal'
}

function detectarEstancamiento(envio: Envio, contexto: ContextoScore, ahoraMs: number, senales: SenalScore[]): void {
  const operativos = envio.eventos
    .filter((evento) => !/consulta.*rastreo|rastreo.*consulta|clic.*soporte|contacto.*soporte/i.test(normalizarTexto(evento.tipo)))
    .filter((evento) => Number.isFinite(timestampEvento(evento)) && timestampEvento(evento) <= ahoraMs)
    .sort((a, b) => timestampEvento(b) - timestampEvento(a))
  const ultimo = operativos[0]
  if (!ultimo) return

  const tipo = normalizarTexto(ultimo.tipo)
  const enHub = /hub|almacen|warehouse|escaneo_hub/.test(tipo)
  const enRuta = /ruta|reparto|out_for_delivery/.test(tipo)
  const limiteMs = enHub ? 12 * 60 * 60 * 1000 : enRuta ? 6 * 60 * 60 * 1000 : 0
  const edadMs = ahoraMs - timestampEvento(ultimo)
  if (!limiteMs || edadMs <= limiteMs) return

  const lugar = enHub ? (contexto.hubNombre ?? `Hub ${contexto.zona?.ciudad.split(',')[0] ?? 'de distribución'}`) : 'ruta'
  const eventoEscaneo = enHub ? 'Sin escaneo' : 'Sin evento de ruta'
  agregarSenal(senales, 'estancamiento', 'Estancamiento operativo', 35, `${eventoEscaneo} hace ${horasTexto(edadMs)} en ${lugar}.`, ultimo.timestamp || ultimo.fecha)
}

function detectarVentanaComprometida(envio: Envio, contexto: ContextoScore, ahoraMs: number, senales: SenalScore[]): void {
  const promesaMs = new Date(envio.promesaEntrega).getTime()
  const etaMs = contexto.etaProyectada === undefined ? Number.NaN : aEpoch(contexto.etaProyectada)
  const etaTarde = Number.isFinite(promesaMs) && Number.isFinite(etaMs) && etaMs > promesaMs
  const paradas = contexto.paradasPendientes ?? (contexto.repartidor ? Math.max(0, contexto.repartidor.paradasAsignadas - contexto.repartidor.paradasCompletadas) : undefined)
  const minutos = contexto.minutosPromedioPorParada
  const turnoHoras = contexto.horasRestantesTurno
  const cargaExcedeTurno = paradas !== undefined && minutos !== undefined && turnoHoras !== undefined
    && Number.isFinite(paradas) && Number.isFinite(minutos) && Number.isFinite(turnoHoras)
    && paradas >= 0 && minutos > 0 && turnoHoras >= 0
    && (paradas * minutos) / 60 > turnoHoras

  if (!etaTarde && !cargaExcedeTurno) return
  const razones: string[] = []
  if (etaTarde) razones.push('la ETA proyectada rebasa la promesa de entrega')
  if (cargaExcedeTurno) razones.push(`${paradas} paradas pendientes × ${minutos} min superan las ${turnoHoras} h restantes del turno`)
  agregarSenal(senales, 'ventana-comprometida', 'Ventana de entrega comprometida', 30, `Ventana comprometida: ${razones.join('; ')}.`, new Date(ahoraMs).toISOString())
}

function detectarReintentos(envio: Envio, ahoraMs: number, senales: SenalScore[]): void {
  const recientes = envio.eventos.filter((evento) => Number.isFinite(timestampEvento(evento)) && timestampEvento(evento) <= ahoraMs)
  const fallidos = recientes.filter((evento) => /intento_fallido|fallo_entrega|entrega_fallida/i.test(normalizarTexto(evento.tipo))).length
  const reprogramaciones = recientes.filter((evento) => /reprogram|reagend/i.test(normalizarTexto(evento.tipo))).length
  if (fallidos < 1 && reprogramaciones < 2) return

  const motivo = [fallidos > 0 ? `${fallidos} intento(s) fallido(s)` : '', reprogramaciones >= 2 ? `${reprogramaciones} reprogramaciones` : ''].filter(Boolean).join(' y ')
  agregarSenal(senales, 'reintentos-fallos', 'Reintentos o fallos de entrega', 25, `Requiere seguimiento por ${motivo}.`, new Date(ahoraMs).toISOString())
}

function detectarAnomaliaCierre(envio: Envio, contexto: ContextoScore, ahoraMs: number, senales: SenalScore[]): void {
  const entregas = envio.eventos.filter((evento) => /entregado|delivery_completed/i.test(normalizarTexto(evento.tipo)))
  for (const cierre of entregas) {
    const fechaMs = timestampEvento(cierre)
    if (!Number.isFinite(fechaMs) || fechaMs > ahoraMs) continue
    const punto = coordenadasCierre(cierre)
    const distancia = punto ? distanciaHaversineMetros(envio.lat, envio.lng, punto.lat, punto.lng) : null
    const datos = cierre.datos ?? {}
    const evidencia = Boolean(datos.foto || datos.codigo || datos.firma)
    const segundosParada = datos.segundosParada
    const evidenciaInsuficiente = !evidencia && typeof segundosParada === 'number' && segundosParada < 30
    const ubicacionDistante = distancia !== null && distancia > 150
    const rafagaEnDatos = Number(datos.cierresEnRafaga ?? contexto.cierresEnRafaga ?? 0)
    const cierresCercanos = contexto.cierresRecientesMismoPunto?.filter((otro) => {
      const diferenciaTiempo = Math.abs(new Date(otro.timestamp).getTime() - fechaMs)
      return diferenciaTiempo <= QUINCE_MINUTOS_MS && distanciaHaversineMetros(punto?.lat ?? envio.lat, punto?.lng ?? envio.lng, otro.lat, otro.lng) <= RADIO_RAFAGA_METROS
    }).length ?? 0
    const rafaga = Math.max(rafagaEnDatos, cierresCercanos + 1) >= 3
    if (!ubicacionDistante && !evidenciaInsuficiente && !rafaga) continue

    const razones: string[] = []
    if (ubicacionDistante) razones.push(`cierre a ${Math.round(distancia)} m del domicilio`)
    if (evidenciaInsuficiente) razones.push(`sin foto, código ni firma y parada de ${segundosParada} s`)
    if (rafaga) razones.push('3 o más cierres en ráfaga en el mismo punto')
    agregarSenal(senales, 'anomalia-cierre', 'Anomalía en evidencia de entrega', 40, `Entrega marcada como entregada: ${razones.join('; ')}.`, cierre.timestamp || cierre.fecha)
    return
  }
}

function detectarFrustracion(envio: Envio, ahoraMs: number, senales: SenalScore[]): void {
  const consultas = envio.eventos.filter((evento) => /consulta.*rastreo|rastreo.*consulta|tracking_query/i.test(normalizarTexto(evento.tipo)))
    .filter((evento) => {
      const fecha = timestampEvento(evento)
      return Number.isFinite(fecha) && fecha <= ahoraMs && ahoraMs - fecha <= DOS_HORAS_MS
    }).length
  const contactoSoporte = envio.eventos.some((evento) => /clic.*soporte|contacto.*soporte|support_contact/i.test(normalizarTexto(evento.tipo))
    && Number.isFinite(timestampEvento(evento)) && timestampEvento(evento) <= ahoraMs)
  if (consultas < 3 && !contactoSoporte) return

  const motivo = [consultas >= 3 ? `${consultas} consultas de rastreo en las últimas 2 h` : '', contactoSoporte ? 'clic para contactar soporte' : ''].filter(Boolean).join(' y ')
  agregarSenal(senales, 'frustracion-destinatario', 'Frustración del destinatario', 20, `Señal de frustración: ${motivo}.`, new Date(ahoraMs).toISOString())
}

function detectarHistorial(envio: Envio, contexto: ContextoScore, ahoraMs: number, senales: SenalScore[]): void {
  const tasasZona = contexto.zonas?.map((zona) => zona.tasaHistoricaIncidencias).filter(Number.isFinite) ?? []
  const tasasRepartidor = contexto.repartidores?.map((repartidor) => repartidor.tasaIncidencias).filter(Number.isFinite) ?? []
  const zona = contexto.zona ?? contexto.zonas?.find((item) => item.id === envio.zonaId)
  const repartidor = contexto.repartidor ?? contexto.repartidores?.find((item) => item.id === envio.repartidorId)
  const promedioZona = tasasZona.length ? tasasZona.reduce((suma, tasa) => suma + tasa, 0) / tasasZona.length : undefined
  const promedioRepartidor = tasasRepartidor.length ? tasasRepartidor.reduce((suma, tasa) => suma + tasa, 0) / tasasRepartidor.length : undefined
  const zonaMala = Boolean(zona && promedioZona !== undefined && promedioZona > 0 && zona.tasaHistoricaIncidencias > 2 * promedioZona)
  const repartidorMalo = Boolean(repartidor && promedioRepartidor !== undefined && promedioRepartidor > 0 && repartidor.tasaIncidencias > 2 * promedioRepartidor)
  if (!zonaMala && !repartidorMalo) return

  const razones = [
    zonaMala ? `zona ${zona!.nombre} (${Math.round(zona!.tasaHistoricaIncidencias * 100)}% vs. promedio ${Math.round(promedioZona! * 100)}%)` : '',
    repartidorMalo ? `repartidor ${repartidor!.nombre} (${Math.round(repartidor!.tasaIncidencias * 100)}% vs. promedio ${Math.round(promedioRepartidor! * 100)}%)` : '',
  ].filter(Boolean)
  agregarSenal(senales, 'historial-operativo', 'Historial de zona o repartidor', 10, `Incidencia histórica elevada: ${razones.join('; ')}.`, new Date(ahoraMs).toISOString())
}

/** Calcula un score explicable usando únicamente el envío, contexto y reloj recibidos. */
export function calcularScore(envio: Envio, contexto: ContextoScore, ahora: InstanteScore): ResultadoScore {
  const ahoraMs = aEpoch(ahora)
  if (!Number.isFinite(ahoraMs)) throw new RangeError('El instante de evaluación debe ser una fecha válida.')

  const senales: SenalScore[] = []
  detectarEstancamiento(envio, contexto, ahoraMs, senales)
  detectarVentanaComprometida(envio, contexto, ahoraMs, senales)
  detectarReintentos(envio, ahoraMs, senales)
  detectarAnomaliaCierre(envio, contexto, ahoraMs, senales)
  detectarFrustracion(envio, ahoraMs, senales)
  detectarHistorial(envio, contexto, ahoraMs, senales)

  const score = Math.min(100, senales.reduce((total, senal) => total + senal.puntos, 0))
  return { score, puntaje: score, nivel: nivelDesdeScore(score), senales, actualizadoEn: new Date(ahoraMs).toISOString() }
}
