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
    cierresEnRafaga?: number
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

/** Señal legada usada en datos existentes y componentes de detalle. */
export interface Senal {
  tipo: string
  descripcion: string
  peso: number
  detectadaEn: string
}

/** Señal explicable producida por el motor de riesgo. */
export interface SenalScore extends Senal {
  id: string
  nombre: string
  puntos: number
  razon: string
}

export interface ResultadoScore {
  score: number
  puntaje: number
  nivel: NivelRiesgo
  senales: SenalScore[]
  actualizadoEn: string
}

export type EjecutorAccion = 'auto' | 'coordinador' | 'soporte'
export type CanalAccion = 'llamada' | 'whatsapp' | 'coordinador' | 'dashboard' | 'portal' | 'sistema' | 'correo'

export interface AccionSugerida {
  id: string
  titulo: string
  descripcion: string
  prioridad: NivelRiesgo
  canal: CanalAccion
  ejecutor: EjecutorAccion
  plantillaMensaje: string
  impactoEsperado: string
  estado?: 'pendiente' | 'ejecutada'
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

export interface CierrePuntoReciente {
  lat: number
  lng: number
  timestamp: string
}

export interface ContextoScore {
  zona?: Zona
  repartidor?: Repartidor
  zonas?: Zona[]
  repartidores?: Repartidor[]
  etaProyectada?: Date | string
  paradasPendientes?: number
  minutosPromedioPorParada?: number
  horasRestantesTurno?: number
  hubNombre?: string
  cierresEnRafaga?: number
  cierresRecientesMismoPunto?: CierrePuntoReciente[]
}

export interface AccionEjecutada {
  id: string
  envioId: string
  accionId: string
  titulo: string
  ejecutor: EjecutorAccion
  canal: CanalAccion
  ejecutadaEn: string
  incidenciaEvitada: boolean
}
