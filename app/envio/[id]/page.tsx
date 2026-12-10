import { ShipmentDetail } from '@/components/shipment-detail'

export default async function EnvioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ShipmentDetail envioId={id} />
}
