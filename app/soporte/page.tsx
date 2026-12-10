'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Headset, MessageSquareText, PackageCheck, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RiesgoBadge } from '@/components/riesgo-badge'
import { useCentinelaStore } from '@/lib/store'

export default function SoportePage() {
  const envios = useCentinelaStore((estado) => estado.envios)
  const casosTomados = useCentinelaStore((estado) => estado.casosTomados)
  const tomarCaso = useCentinelaStore((estado) => estado.tomarCaso)
  const cola = useMemo(() => envios.filter((envio) => envio.resultadoScore.senales.length > 0 || envio.estado === 'en_riesgo').sort((a, b) => b.resultadoScore.score - a.resultadoScore.score), [envios])

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Atención / Incidencias</p><h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Soporte</h1><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Casos ordenados por score. Cada resumen usa señales del envío, sin inventar información.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium"><Headset size={15} aria-hidden="true" /> {cola.length} casos priorizados</span></header>

      <section className="flex flex-col gap-3" aria-label="Cola priorizada de soporte">
        {cola.length ? cola.map((envio) => {
          const tomado = casosTomados.includes(envio.id)
          const resumen = envio.resultadoScore.senales.length
            ? `Envío ${envio.id} para ${envio.destinatario}. Riesgo ${envio.resultadoScore.nivel} (${envio.resultadoScore.score}/100). ${envio.resultadoScore.senales.map((senal) => senal.razon).join(' ')}`
            : `Envío ${envio.id} para ${envio.destinatario}. Estado actual: ${envio.estado}. Sin señales de riesgo activas.`
          return <Card key={envio.id} size="sm" className="overflow-hidden">
            <CardHeader className="flex flex-col gap-4 border-b border-border sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground"><PackageCheck size={18} aria-hidden="true" /></span><div className="min-w-0"><CardTitle className="text-base"><Link href={`/envio/${envio.id}`} className="hover:underline">{envio.id} <ArrowRight className="inline" size={14} aria-hidden="true" /></Link></CardTitle><CardDescription className="mt-1 truncate">{envio.destinatario} · {envio.seller}</CardDescription></div></div>
              <RiesgoBadge nivel={envio.resultadoScore.nivel} score={envio.resultadoScore.score} />
            </CardHeader>
            <CardContent className="grid gap-4 pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div className="rounded-lg bg-muted/50 p-3"><p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><MessageSquareText size={14} aria-hidden="true" /> Resumen del caso</p><p className="text-sm leading-relaxed">{resumen}</p></div>
              <Button onClick={() => tomarCaso(envio.id)} disabled={tomado} variant={tomado ? 'outline' : 'default'} className="w-full md:w-auto"><ShieldCheck data-icon="inline-start" />{tomado ? 'Caso tomado' : 'Tomar caso'}</Button>
            </CardContent>
          </Card>
        }) : <Card size="sm"><CardContent className="py-12 text-center"><ShieldCheck size={24} aria-hidden="true" className="mx-auto text-risk-normal" /><p className="mt-3 text-sm font-semibold">La cola está despejada</p><p className="mt-1 text-sm text-muted-foreground">No hay señales de riesgo pendientes de revisión.</p></CardContent></Card>}
      </section>
      <p className="text-xs leading-relaxed text-muted-foreground">Los resúmenes se generan con una plantilla determinista. Si se conecta IA más adelante, el demo conserva este texto como fallback cuando no haya conexión o el modelo falle.</p>
    </main>
  )
}
