import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = dirname(fileURLToPath(import.meta.url))
const timeSource = await readFile(resolve(root, '../lib/tiempo.ts'), 'utf8')
const simulatedClock = timeSource.match(/AHORA_SIMULADO = new Date\('([^']+)'\)/)?.[1]
if (!simulatedClock) throw new Error('No se encontró AHORA_SIMULADO en lib/tiempo.ts.')
const AHORA_SIMULADO = new Date(simulatedClock)
const iso = (hoursAgo = 0, minutesAgo = 0) => new Date(AHORA_SIMULADO.getTime() - hoursAgo * 3_600_000 - minutesAgo * 60_000).toISOString()
const futuro = (hoursAhead = 0) => new Date(AHORA_SIMULADO.getTime() + hoursAhead * 3_600_000).toISOString()

const zonas = [
  { id: 'zona-gdl-centro', nombre: 'Guadalajara Centro', ciudad: 'Guadalajara, Jalisco', nivelCongestion: 'medio', lat: 20.6767, lng: -103.3475, tasaHistoricaIncidencias: 0.09 },
  { id: 'zona-zapopan-norte', nombre: 'Zapopan Norte', ciudad: 'Zapopan, Jalisco', nivelCongestion: 'alto', lat: 20.7412, lng: -103.4058, tasaHistoricaIncidencias: 0.34 },
  { id: 'zona-cdmx-iztapalapa', nombre: 'CDMX Iztapalapa', ciudad: 'Ciudad de México', nivelCongestion: 'medio', lat: 19.3574, lng: -99.0924, tasaHistoricaIncidencias: 0.06 },
]

const repartidores = [
  { id: 'rep-01', nombre: 'Nadia Salgado', telefono: '+52 33 5550 0101', zonaId: 'zona-gdl-centro', disponibilidad: 'en_ruta', paradasAsignadas: 12, paradasCompletadas: 7, tasaIncidencias: 0.04, ubicacionActual: { lat: 20.6742, lng: -103.3511 } },
  { id: 'rep-02', nombre: 'Emilio Cárdenas', telefono: '+52 33 5550 0102', zonaId: 'zona-gdl-centro', disponibilidad: 'en_ruta', paradasAsignadas: 10, paradasCompletadas: 6, tasaIncidencias: 0.08, ubicacionActual: { lat: 20.6818, lng: -103.3396 } },
  { id: 'rep-03', nombre: 'Renata Villaseñor', telefono: '+52 33 5550 0103', zonaId: 'zona-zapopan-norte', disponibilidad: 'en_ruta', paradasAsignadas: 14, paradasCompletadas: 8, tasaIncidencias: 0.12, ubicacionActual: { lat: 20.7481, lng: -103.3982 } },
  { id: 'rep-04', nombre: 'Gael Montoya', telefono: '+52 55 5550 0104', zonaId: 'zona-cdmx-iztapalapa', disponibilidad: 'en_ruta', paradasAsignadas: 11, paradasCompletadas: 5, tasaIncidencias: 0.05, ubicacionActual: { lat: 19.3612, lng: -99.1011 } },
  { id: 'rep-05', nombre: 'Ximena Téllez', telefono: '+52 55 5550 0105', zonaId: 'zona-cdmx-iztapalapa', disponibilidad: 'disponible', paradasAsignadas: 9, paradasCompletadas: 6, tasaIncidencias: 0.03, ubicacionActual: { lat: 19.3508, lng: -99.0847 } },
]

const direcciones = [
  ['Calle Pedro Moreno 684, Col. Americana, Guadalajara', 20.6751, -103.3561],
  ['Av. Juárez 412, Zona Centro, Guadalajara', 20.6748, -103.3459],
  ['Calle Libertad 1532, Col. Americana, Guadalajara', 20.6712, -103.3594],
  ['Calle Garibaldi 928, Col. Artesanos, Guadalajara', 20.6823, -103.3421],
  ['Av. Hidalgo 1775, Col. Ladrón de Guevara, Guadalajara', 20.6861, -103.3662],
  ['Calle Pavo 221, Zona Centro, Guadalajara', 20.6704, -103.3501],
  ['Av. Patria 1890, Col. Jardines Universidad, Zapopan', 20.7038, -103.4147],
  ['Calle Santa Esther 143, Col. Santa Margarita, Zapopan', 20.7332, -103.4259],
  ['Av. Valle de Atemajac 2280, Col. La Tuzanía, Zapopan', 20.7394, -103.4381],
  ['Calle Servidor Público 112, Col. Puerta del Valle, Zapopan', 20.7463, -103.4122],
  ['Av. Federalistas 1560, Col. La Cima, Zapopan', 20.7527, -103.4316],
  ['Calle Arco de la Estrella 512, Col. Arcos de Zapopan', 20.7591, -103.3978],
  ['Av. Tláhuac 5380, Col. Los Olivos, Iztapalapa, CDMX', 19.3034, -99.0618],
  ['Calle Ermita Iztapalapa 822, Col. San Miguel, CDMX', 19.3566, -99.0921],
  ['Av. Rojo Gómez 115, Col. Leyes de Reforma, Iztapalapa, CDMX', 19.3762, -99.0674],
  ['Calle 5 de Mayo 47, Barrio San Lucas, Iztapalapa, CDMX', 19.3589, -99.0981],
  ['Av. Javier Rojo Gómez 1870, Col. Sideral, Iztapalapa, CDMX', 19.3284, -99.0747],
  ['Calle Pípila 203, Col. Santa María Aztahuacán, CDMX', 19.3502, -99.0218],
]
const nombres = ['Ariadna Solís', 'Mateo Pineda', 'Valeria Ochoa', 'Bruno Esquivel', 'Camila Duarte', 'Iker Zamora', 'Natalia Ríos', 'Santiago Meza', 'Paula Castañeda', 'Leonardo Figueroa', 'Mía Beltrán', 'Damián Rocha', 'Regina Tapia', 'Julián Ponce', 'Alma Escobar', 'Thiago Cárdenas', 'Elisa Robles', 'Nicolás Lara', 'Abril Fuentes', 'Samuel Ibarra', 'Renata Lozano', 'Iván Carrillo', 'Luna Aguilar', 'Diego Nájera', 'Emilia Padilla', 'Tomás Ceballos', 'Inés Valdés', 'Gael Navarro', 'Sara Olmedo', 'Adrián Cuevas', 'Noa Peralta', 'Marina Vela', 'Hugo Becerra', 'Zoe Santillán', 'Pablo Macías', 'Lía Barrera']
const zonaIds = [...Array(6).fill(zonas[0].id), ...Array(6).fill(zonas[1].id), ...Array(24).fill(zonas[2].id)]
const repartidorPorZona = { [zonas[0].id]: ['rep-01', 'rep-02'], [zonas[1].id]: ['rep-03'], [zonas[2].id]: ['rep-04', 'rep-05'] }
const repartidorPara = (index) => repartidorPorZona[zonaIds[index]][index % repartidorPorZona[zonaIds[index]].length]
const crearEvento = (id, tipo, descripcion, hoursAgo, minutesAgo, lat, lng, datos = {}) => {
  const timestamp = iso(hoursAgo, minutesAgo)
  return { id, fecha: timestamp, timestamp, tipo, descripcion, latitud: datos.lat ?? lat, longitud: datos.lng ?? lng, datos: { foto: false, codigo: false, firma: false, segundosParada: 0, lat: datos.lat ?? lat, lng: datos.lng ?? lng, ...datos } }
}

const envios = nombres.map((destinatario, index) => {
  const [direccion, lat, lng] = direcciones[index % direcciones.length]
  const zonaId = zonaIds[index]
  const zona = zonas.find((item) => item.id === zonaId)
  const repartidorId = repartidorPara(index)
  const categoria = index < 6 ? 'alto' : index < 16 ? 'medio' : 'normal'
  const id = `RP-${String(123 + index).padStart(6, '0')}`
  const promesaEntrega = index === 0 ? futuro(4) : index === 1 ? futuro(1) : index === 2 ? futuro(2) : futuro(index < 6 ? 3 + (index % 3) : index < 16 ? 2 + (index % 5) : 1 + (index % 6))
  const eventos = []

  if (index === 0) {
    eventos.push(crearEvento(`${id}-ev-1`, 'escaneo_hub', 'Ingreso al hub de distribución; sin escaneo operativo posterior desde entonces.', 14, 0, zona.lat, zona.lng))
    for (let query = 0; query < 3; query++) eventos.push(crearEvento(`${id}-ev-q${query + 1}`, 'consulta_rastreo', 'El destinatario consultó el rastreo mientras el paquete sigue en hub.', 1, 50 - query * 30, lat, lng, { origen: 'portal_cliente' }))
  } else if (index === 1) {
    eventos.push(crearEvento(`${id}-ev-1`, 'escaneo_hub', 'Paquete recibido en hub.', 4, 10, zona.lat, zona.lng))
    eventos.push(crearEvento(`${id}-ev-2`, 'salida_ruta', 'Repartidor inició recorrido.', 2, 30, lat - 0.003, lng - 0.003))
    eventos.push(crearEvento(`${id}-ev-3`, 'intento_fallido', 'Primer intento no completado; entrega marcada como resuelta después.', 1, 30, lat, lng))
    eventos.push(crearEvento(`${id}-ev-4`, 'entregado', 'Entrega registrada; ubicación de cierre a aproximadamente 400 m del domicilio.', 0, 20, lat + 0.0032, lng + 0.0026, { foto: false, codigo: false, firma: false, segundosParada: 12 }))
    eventos.push(crearEvento(`${id}-ev-5`, 'clic_soporte', 'El destinatario abrió el canal de soporte por la confirmación de entrega.', 0, 10, lat, lng, { canal: 'centro_ayuda' }))
  } else if (index === 2) {
    eventos.push(crearEvento(`${id}-ev-1`, 'escaneo_hub', 'Paquete recibido en hub.', 5, 0, zona.lat, zona.lng))
    eventos.push(crearEvento(`${id}-ev-2`, 'salida_ruta', 'Salida a ruta confirmada.', 3, 20, lat - 0.006, lng - 0.004))
    eventos.push(crearEvento(`${id}-ev-3`, 'intento_fallido', 'No se localizó al destinatario.', 1, 45, lat, lng))
    eventos.push(crearEvento(`${id}-ev-4`, 'intento_fallido', 'Segundo intento sin respuesta.', 1, 10, lat, lng))
    for (let query = 0; query < 4; query++) eventos.push(crearEvento(`${id}-ev-q${query + 1}`, 'consulta_rastreo', 'El destinatario consultó el rastreo.', 0, 110 - query * 25, lat, lng, { origen: 'portal_cliente' }))
    eventos.push(crearEvento(`${id}-ev-s1`, 'clic_soporte', 'El destinatario abrió el canal de soporte.', 0, 12, lat, lng, { canal: 'centro_ayuda' }))
  } else {
    eventos.push(crearEvento(`${id}-ev-1`, 'escaneo_hub', 'Paquete escaneado en centro de distribución.', 7 - (index % 4), 15, zona.lat, zona.lng))
    eventos.push(crearEvento(`${id}-ev-2`, 'salida_ruta', 'Paquete salió a ruta de entrega.', 4 - (index % 3), 25, lat - 0.008, lng - 0.006))
    if (index < 6) {
      eventos.push(crearEvento(`${id}-ev-3`, 'intento_fallido', 'Primer intento de entrega sin éxito; requiere seguimiento.', 1, 35 + index, lat, lng))
      eventos.push(crearEvento(`${id}-ev-4`, 'consulta_rastreo', 'Consulta reciente del estado del envío.', 0, 35, lat, lng))
      if (index === 3) eventos.push(crearEvento(`${id}-ev-5`, 'clic_soporte', 'Solicitud de ayuda desde el rastreo.', 0, 18, lat, lng))
    } else if (index < 16 && index % 2 === 0) {
      eventos.push(crearEvento(`${id}-ev-3`, 'intento_fallido', 'No se pudo completar la entrega en el primer intento.', 1, 20, lat, lng))
    } else {
      eventos.push(crearEvento(`${id}-ev-3`, 'entregado', 'Entrega confirmada en domicilio.', 0, 35, lat, lng, { foto: true, codigo: true, firma: index % 2 === 0, segundosParada: 74 + (index % 5) * 11 }))
    }
  }

  const score = categoria === 'alto' ? 78 + (index % 4) * 4 : categoria === 'medio' ? 44 + (index % 5) * 5 : 8 + (index % 5) * 5
  const senal = categoria === 'alto'
    ? { tipo: ['inactividad', 'entrega_dudosa', 'frustracion', 'intento_fallido', 'sin_confirmacion', 'incidencia_repartidor'][index], descripcion: ['Sin escaneo durante 14 horas y promesa para hoy.', 'Entrega sin evidencia suficiente y geolocalización distante.', 'Dos intentos fallidos y cuatro consultas recientes.', 'Incidencia de entrega que requiere revisión prioritaria.', 'Paquete en ruta con confirmación pendiente.', 'Historial reciente de incidencias del operador.'][index], peso: score, detectadaEn: eventos.at(-1).timestamp }
    : categoria === 'medio'
      ? { tipo: index % 2 === 0 ? 'ruta_cargada' : index % 3 === 0 ? 'intento_fallido' : 'zona_historial', descripcion: index % 2 === 0 ? 'Carga de ruta y ventana de entrega ajustada.' : index % 3 === 0 ? 'Un intento de entrega no completado.' : 'Zona con tasa histórica de incidencias elevada.', peso: score, detectadaEn: eventos.at(-1).timestamp }
      : null
  const estado = index === 1 || (index >= 6 && index < 16 && index % 2 === 1) ? 'entregado' : categoria === 'alto' ? 'en_riesgo' : categoria === 'medio' ? 'en_camino' : 'en_camino'
  return {
    id,
    seller: ['Tienda Demo MX', 'Casa Nopal', 'Mercado del Centro'][index % 3],
    destinatario,
    destinatarioTelefono: `+52 ${zonaId === zonas[2].id ? '55' : '33'} 5550 ${String(2000 + index).slice(-4)}`,
    direccion,
    lat,
    lng,
    zonaId,
    repartidorId,
    estado,
    ventanaEntrega: estado === 'entregado' ? '12:00–15:00' : `${String(15 + (index % 3)).padStart(2, '0')}:00–${String(17 + (index % 3)).padStart(2, '0')}:00`,
    promesaEntrega,
    eventos,
    resultadoScore: { puntaje: score, nivel: categoria, senales: senal ? [senal] : [], actualizadoEn: eventos.at(-1).timestamp },
    accionesSugeridas: categoria === 'alto' ? [{ id: `${id}-accion`, titulo: 'Dar seguimiento prioritario', descripcion: 'Verificar el estado con el repartidor y actualizar al destinatario.', prioridad: 'alto', canal: 'coordinador' }] : [],
  }
})

if (envios.length !== 36 || envios.filter((envio) => envio.resultadoScore.nivel === 'alto').length !== 6 || envios.filter((envio) => envio.resultadoScore.nivel === 'medio').length !== 10 || envios.filter((envio) => envio.resultadoScore.nivel === 'normal').length !== 20) throw new Error('La distribución de envíos no cumple 6 alto, 10 medio y 20 normal.')
await Promise.all([
  writeFile(resolve(root, 'zonas.json'), `${JSON.stringify(zonas, null, 2)}\n`),
  writeFile(resolve(root, 'repartidores.json'), `${JSON.stringify(repartidores, null, 2)}\n`),
  writeFile(resolve(root, 'envios.json'), `${JSON.stringify(envios, null, 2)}\n`),
])
console.log(`Generados ${zonas.length} zonas, ${repartidores.length} repartidores y ${envios.length} envíos desde ${AHORA_SIMULADO.toISOString()}.`)
