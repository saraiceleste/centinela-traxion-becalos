import type { AccionSugerida, Envio, ResultadoScore } from '@/types'

interface DefinicionAccion {
  clave: string
  titulo: string
  descripcion: string
  ejecutor: AccionSugerida['ejecutor']
  canal: AccionSugerida['canal']
  plantillaMensaje: string
  impactoEsperado: string
}

const ACCIONES_POR_SENAL: Record<string, DefinicionAccion[]> = {
  estancamiento: [
    { clave: 'alerta-coordinador', titulo: 'Alertar al coordinador', descripcion: 'Notificar que el paquete no registra movimiento operativo.', ejecutor: 'auto', canal: 'dashboard', plantillaMensaje: 'Alerta operativa: {{id}} lleva detenido en centro de distribución. Coordinar seguimiento.', impactoEsperado: 'Reducir el tiempo de detección y asignar responsable.' },
    { clave: 'verificacion-fisica', titulo: 'Solicitar verificación física', descripcion: 'Confirmar en el hub que el paquete está localizado y listo para salir.', ejecutor: 'coordinador', canal: 'llamada', plantillaMensaje: 'Verificar físicamente el envío {{id}} en el hub y confirmar el siguiente escaneo.', impactoEsperado: 'Evitar pérdida o permanencia indefinida del paquete.' },
    { clave: 'priorizar-salida', titulo: 'Priorizar en la siguiente salida', descripcion: 'Colocar el envío en la siguiente ola disponible de reparto.', ejecutor: 'coordinador', canal: 'sistema', plantillaMensaje: 'Priorizar {{id}} en la siguiente salida de reparto.', impactoEsperado: 'Recuperar tiempo de tránsito.' },
    { clave: 'avisar-seller', titulo: 'Avisar al seller sobre la nueva ETA', descripcion: 'Compartir el estatus y la ventana estimada actualizada.', ejecutor: 'auto', canal: 'correo', plantillaMensaje: 'Hola {{seller}}, el envío {{id}} requiere seguimiento. La nueva ventana estimada es {{nueva_ventana}}. Te avisaremos si cambia.', impactoEsperado: 'Mantener informado al seller antes de que escale el retraso.' },
  ],
  'ventana-comprometida': [
    { clave: 'confirmar-ventana', titulo: 'Proponer una nueva ventana', descripcion: 'Enviar al destinatario una ventana actualizada con opciones para confirmar o cambiar.', ejecutor: 'auto', canal: 'whatsapp', plantillaMensaje: 'Hola {{nombre}}, el envío {{id}} presenta un retraso. Nueva ventana estimada: {{nueva_ventana}}. Responde CONFIRMAR para aceptarla o CAMBIAR para elegir otra.', impactoEsperado: 'Alinear expectativas y reducir entregas fallidas por horario.' },
    { clave: 'reasignar-parada', titulo: 'Reasignar a un repartidor con capacidad', descripcion: 'Buscar capacidad en la misma zona y transferir la parada si conviene.', ejecutor: 'coordinador', canal: 'dashboard', plantillaMensaje: 'Revisar capacidad disponible y reasignar la parada de {{id}} si mejora la ETA.', impactoEsperado: 'Recuperar la promesa de entrega con capacidad disponible.' },
  ],
  'reintentos-fallos': [
    { clave: 'ofrecer-pickup', titulo: 'Ofrecer punto de recolección', descripcion: 'Permitir que el destinatario elija un punto de recolección cercano.', ejecutor: 'auto', canal: 'whatsapp', plantillaMensaje: 'Hola {{nombre}}, no pudimos completar la entrega de {{id}}. Puedes elegir un punto de recolección o reprogramar para la fecha que prefieras.', impactoEsperado: 'Evitar un nuevo intento fallido y aumentar la probabilidad de entrega.' },
    { clave: 'reprogramar-fecha', titulo: 'Permitir reprogramar la entrega', descripcion: 'Solicitar una fecha elegida por el destinatario y conservar la prioridad del paquete.', ejecutor: 'auto', canal: 'portal', plantillaMensaje: 'Elige una nueva fecha para recibir {{id}}. Mantendremos tu envío marcado como prioritario.', impactoEsperado: 'Acordar un horario en el que el destinatario esté disponible.' },
    { clave: 'marcar-prioridad', titulo: 'Marcar envío como prioritario', descripcion: 'Mantener el paquete visible para la siguiente asignación de ruta.', ejecutor: 'coordinador', canal: 'sistema', plantillaMensaje: 'Marcar {{id}} como prioritario para el siguiente intento confirmado.', impactoEsperado: 'Evitar que el envío quede detrás de entregas sin incidencias.' },
  ],
  'anomalia-cierre': [
    { clave: 'poner-en-revision', titulo: 'Poner entrega en revisión', descripcion: 'Suspender el cierre automático hasta validar la evidencia de entrega.', ejecutor: 'auto', canal: 'sistema', plantillaMensaje: 'El envío {{id}} quedó en revisión por una señal de evidencia de entrega incompleta.', impactoEsperado: 'Evitar cerrar como válida una entrega potencialmente incorrecta.' },
    { clave: 'confirmar-recepcion', titulo: 'Preguntar al destinatario', descripcion: 'Confirmar directamente si recibió el paquete.', ejecutor: 'auto', canal: 'whatsapp', plantillaMensaje: 'Hola {{nombre}}, el rastreo marca como entregado el envío {{id}}. ¿Recibiste tu paquete? Responde SÍ o NO.', impactoEsperado: 'Confirmar la recepción antes de dar el caso por resuelto.' },
    { clave: 'validar-evidencia', titulo: 'Abrir validación de evidencia', descripcion: 'Solicitar revisión de ubicación, fotografía, código o firma disponibles.', ejecutor: 'soporte', canal: 'dashboard', plantillaMensaje: 'Validar evidencia y geolocalización del cierre de {{id}} antes de resolver la entrega.', impactoEsperado: 'Acelerar la investigación con datos verificables.' },
    { clave: 'alertar-soporte', titulo: 'Alertar a soporte', descripcion: 'Enviar el caso y las señales detectadas a la cola de incidencias.', ejecutor: 'auto', canal: 'dashboard', plantillaMensaje: 'Caso de posible entrega dudosa para {{id}}: revisar con prioridad.', impactoEsperado: 'Reducir el tiempo de respuesta ante una entrega no confirmada.' },
  ],
  'frustracion-destinatario': [
    { clave: 'escalar-soporte', titulo: 'Escalar a cola prioritaria', descripcion: 'Compartir el resumen cronológico del caso con soporte prioritario.', ejecutor: 'auto', canal: 'dashboard', plantillaMensaje: 'Escalar {{id}} a soporte prioritario con intentos, consultas y último estatus confirmado.', impactoEsperado: 'Atender primero a quien ya muestra señales reiteradas de preocupación.' },
    { clave: 'mensaje-empatico', titulo: 'Enviar actualización empática', descripcion: 'Reconocer la espera y comunicar solo el último estatus confirmado.', ejecutor: 'auto', canal: 'whatsapp', plantillaMensaje: 'Hola {{nombre}}, entendemos la espera por tu envío {{id}}. Este es el estatus confirmado: {{estatus}}. Estamos dando seguimiento y te avisaremos ante cualquier cambio.', impactoEsperado: 'Reducir incertidumbre sin prometer un evento no confirmado.' },
  ],
  'historial-operativo': [
    { clave: 'reforzar-prueba-entrega', titulo: 'Reforzar evidencia de entrega', descripcion: 'Solicitar código o fotografía con geolocalización en el siguiente intento.', ejecutor: 'coordinador', canal: 'sistema', plantillaMensaje: 'Para {{id}}, exigir código de entrega o foto geolocalizada antes de completar el cierre.', impactoEsperado: 'Mejorar trazabilidad y reducir disputas en rutas con más incidencias.' },
  ],
}

function nuevaVentana(envio: Envio): string {
  const promesa = new Date(envio.promesaEntrega)
  if (Number.isNaN(promesa.getTime())) return envio.ventanaEntrega
  return new Intl.DateTimeFormat('es-MX', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }).format(promesa)
}

function ultimoEstatusOperativo(envio: Envio): string {
  const evento = [...envio.eventos]
    .filter((item) => !/consulta.*rastreo|rastreo.*consulta|clic.*soporte|contacto.*soporte/i.test(item.tipo))
    .sort((a, b) => new Date(b.timestamp || b.fecha).getTime() - new Date(a.timestamp || a.fecha).getTime())[0]
  return evento?.descripcion ?? 'En seguimiento; aún no hay una actualización operativa confirmada'
}

function interpolarPlantilla(plantilla: string, envio: Envio): string {
  const valores: Record<string, string> = {
    nombre: envio.destinatario,
    id: envio.id,
    seller: envio.seller,
    nueva_ventana: nuevaVentana(envio),
    estatus: ultimoEstatusOperativo(envio),
  }
  return plantilla.replace(/\{\{([a-z_]+)\}\}/g, (coincidencia, clave: string) => valores[clave] ?? coincidencia)
}

export function sugerirAcciones(resultado: ResultadoScore, envio: Envio): AccionSugerida[] {
  const acciones: AccionSugerida[] = []
  for (const senal of resultado.senales) {
    for (const definicion of ACCIONES_POR_SENAL[senal.id] ?? []) {
      acciones.push({
        id: `${envio.id}-${definicion.clave}`,
        titulo: definicion.titulo,
        descripcion: definicion.descripcion,
        prioridad: resultado.nivel,
        canal: definicion.canal,
        ejecutor: definicion.ejecutor,
        plantillaMensaje: interpolarPlantilla(definicion.plantillaMensaje, envio),
        impactoEsperado: definicion.impactoEsperado,
      })
    }
  }
  return acciones
}

export type GeneradorResumenIA = (prompt: string) => Promise<string>

function resumenDePlantilla(resultado: ResultadoScore, envio: Envio): string {
  const listaSenales = resultado.senales.length
    ? resultado.senales.map((senal) => senal.razon).join(' ')
    : 'No se detectaron señales de riesgo con los datos disponibles.'
  return `Envío ${envio.id} para ${envio.destinatario}. Riesgo ${resultado.nivel} (${resultado.score}/100). ${listaSenales}`
}

/** La IA es opcional e inyectable; cualquier ausencia o error vuelve al resumen fijo. */
export async function resumirCasoConIA(envio: Envio, resultado: ResultadoScore, generarConIA?: GeneradorResumenIA): Promise<string> {
  const fallback = resumenDePlantilla(resultado, envio)
  if (!generarConIA) return fallback
  try {
    const generado = await generarConIA(`Resume en español, sin inventar datos, el envío ${envio.id}: ${fallback}`)
    return generado.trim() || fallback
  } catch {
    return fallback
  }
}
