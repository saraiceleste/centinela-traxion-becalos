'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Activity, Headset, LayoutDashboard, MessageCircle, RotateCcw, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCentinelaStore } from '@/lib/store'

const navigation = [
  { href: '/', label: 'Torre de control', icon: LayoutDashboard },
  { href: '/coordinador', label: 'Coordinador', icon: Truck },
  { href: '/whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { href: '/soporte', label: 'Soporte', icon: Headset },
]

// La navegación marca la ruta actual y conserva enlaces accesibles con teclado.
export function AppSidebar() {
  const pathname = usePathname()
  const reiniciarDemo = useCentinelaStore((estado) => estado.reiniciarDemo)

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-card px-5 py-5 md:min-h-screen md:w-64 md:border-r md:border-b-0 md:px-4 md:py-7">
      <Link href="/" className="mb-7 flex items-center gap-3 px-2" aria-label="Centinela Traxion, inicio">
        <span className="grid size-10 place-items-center rounded-xl bg-foreground text-background">
          <Activity aria-hidden="true" size={20} />
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-bold tracking-tight">CENTINELA</span>
          <span className="text-xs text-muted-foreground">TRAXION · última milla</span>
        </span>
      </Link>
      <Button type="button" variant="outline" size="sm" onClick={reiniciarDemo} className="mb-5 justify-start gap-2"><RotateCcw data-icon="inline-start" /> Reiniciar demo</Button>
      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Operación</p>
      <nav aria-label="Navegación principal" className="flex gap-2 overflow-x-auto md:flex-col">
        {navigation.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' || pathname.startsWith('/envio/') : pathname.startsWith(href)
          return (
            <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              <Icon aria-hidden="true" size={18} />
              {label}
              {href === '/' && <span className="ml-auto hidden size-2 rounded-full bg-risk-high md:block" aria-label="Alertas activas" />}
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto hidden rounded-xl border border-border bg-background p-4 md:block">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><span className="size-2 rounded-full bg-risk-normal" /> Sistema activo</div>
        <p className="text-xs leading-relaxed text-muted-foreground">Monitoreo preventivo con datos simulados para el MVP.</p>
      </div>
    </aside>
  )
}
