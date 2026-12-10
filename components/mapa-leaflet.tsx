'use client'

import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import Link from 'next/link'
import type { Envio } from '@/types'

const centroGuadalajara: [number, number] = [20.6767, -103.3475]
const colores = { alto: '#c3423f', medio: '#8a6417', normal: '#38815e' }

function CentrarSeleccion({ envio }: { envio?: Envio }) {
  const mapa = useMap()
  useEffect(() => { if (envio) mapa.flyTo([envio.lat, envio.lng], Math.max(mapa.getZoom(), 13), { duration: 0.45 }) }, [envio, mapa])
  return null
}

export default function MapaLeaflet({ envios, seleccionado, alSeleccionar }: { envios: Envio[]; seleccionado: string | null; alSeleccionar: (id: string) => void }) {
  const envioActivo = envios.find((envio) => envio.id === seleccionado)
  return (
    <MapContainer center={centroGuadalajara} zoom={11} scrollWheelZoom className="h-[420px] w-full bg-muted" aria-label="Mapa de paradas de última milla">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <CentrarSeleccion envio={envioActivo} />
      {envios.map((envio) => {
        const color = colores[envio.resultadoScore.nivel]
        const icon = L.divIcon({ className: 'centinela-map-marker', html: `<span style="background:${color}">${envio.resultadoScore.score}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] })
        return <Marker key={envio.id} position={[envio.lat, envio.lng]} icon={icon} eventHandlers={{ click: () => alSeleccionar(envio.id) }}>
          <Popup><div className="flex flex-col gap-1"><strong>{envio.id} · {envio.resultadoScore.score}/100</strong><span>{envio.destinatario}</span><Link href={`/envio/${envio.id}`}>Ver detalle</Link></div></Popup>
        </Marker>
      })}
    </MapContainer>
  )
}
