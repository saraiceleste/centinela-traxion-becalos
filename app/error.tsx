'use client'

import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col items-center justify-center gap-4 px-5 py-12 text-center"><span className="grid size-12 place-items-center rounded-xl bg-risk-medium/10 text-risk-medium"><AlertTriangle aria-hidden="true" /></span><h1 className="text-2xl font-semibold tracking-tight">Esta pantalla tuvo un problema</h1><p className="text-sm leading-relaxed text-muted-foreground">La demo sigue disponible. Intenta cargar esta sección otra vez o vuelve a la torre de control.</p><Button onClick={reset}><RotateCcw data-icon="inline-start" /> Intentar de nuevo</Button></main>
}
