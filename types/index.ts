// Contratos compartidos por todas las áreas del equipo Centinela Traxion.

export type NivelRiesgo = 'alto' | 'medio' | 'normal'

export interface EventoRastreo {
  id: string
  fecha: string
  timestamp: string
  tipo: string
  descripcion: string
  latitud?: number
  longitud?: number
  datos?: {
    lat?: number
    lng?: number
    foto?: boolean
    codigo?: boolean
    firma?: boolean
    segundosParada?: number
    [clave: string]: string | number | boolean | undefined
  }
}

export interface Repartidor {
  id: string
  nombre: string
  telefono: string
  zonaId: string
  disponibilidad: 'disponible' | 'en_ruta' | 'pausa'
  paradasAsignadas: number
  paradasCompletadas: number
  tasaIncidencias: number
  ubicacionActual: { lat: number; lng: number }
}

export interface Zona {
  id: string
  nombre: string
  ciudad: string
  nivelCongestion: NivelRiesgo
  lat: number
  lng: number
  tasaHistoricaIncidencias: number
}

export interface Senal {
  tipo: string
  descripcion: string
  peso: number
  detectadaEn: string
}

export interface ResultadoScore {
  puntaje: number
  nivel: NivelRiesgo
  senales: Senal[]
  actualizadoEn: string
}

export interface AccionSugerida {
  id: string
  titulo: string
  descripcion: string
  prioridad: NivelRiesgo
  canal: 'llamada' | 'whatsapp' | 'coordinador'
}

export interface Envio {
  id: string
  seller: string
  destinatario: string
  destinatarioTelefono: string
  direccion: string
  lat: number
  lng: number
  zonaId: string
  repartidorId: string
  estado: 'en_camino' | 'en_riesgo' | 'entregado' | 'pendiente'
  ventanaEntrega: string
  promesaEntrega: string
  eventos: EventoRastreo[]
  resultadoScore: ResultadoScore
  accionesSugeridas: AccionSugerida[]
}
