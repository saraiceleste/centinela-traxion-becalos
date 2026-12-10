'use client'

import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { Envio, NivelRiesgo } from '@/types'
import { ChartNoAxesColumn, PieChart as PieIcon } from 'lucide-react'

const niveles: { nivel: NivelRiesgo; etiqueta: string; variable: string }[] = [
  { nivel: 'alto', etiqueta: 'Alto', variable: 'var(--color-alto)' },
  { nivel: 'medio', etiqueta: 'Medio', variable: 'var(--color-medio)' },
  { nivel: 'normal', etiqueta: 'Normal', variable: 'var(--color-normal)' },
]

const configRiesgo = {
  alto: { label: 'Alto', color: 'var(--risk-high)' },
  medio: { label: 'Medio', color: 'var(--risk-medium)' },
  normal: { label: 'Normal', color: 'var(--risk-normal)' },
} satisfies ChartConfig

const configSenales = {
  total: { label: 'Envíos', color: 'var(--risk-high)' },
} satisfies ChartConfig

export function RiskCharts({ envios }: { envios: Envio[] }) {
  const distribucion = useMemo(() => niveles.map(({ nivel, etiqueta, variable }) => ({
    nivel,
    etiqueta,
    total: envios.filter((envio) => envio.resultadoScore.nivel === nivel).length,
    fill: variable,
  })), [envios])

  const senales = useMemo(() => {
    const conteo = new Map<string, number>()
    for (const envio of envios) {
      for (const senal of envio.resultadoScore.senales) conteo.set(senal.nombre, (conteo.get(senal.nombre) ?? 0) + 1)
    }
    return [...conteo.entries()].map(([nombre, total]) => ({ nombre, total }))
      .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, 'es-MX'))
      .slice(0, 5)
  }, [envios])

  return (
    <section aria-label="Gráficas de riesgo" className="grid gap-4 xl:grid-cols-2">
      <Card size="sm">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div><CardTitle className="text-base">Distribución de riesgo</CardTitle><CardDescription className="mt-1">Envíos por nivel actual</CardDescription></div>
          <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><PieIcon size={17} aria-hidden="true" /></span>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <ChartContainer config={configRiesgo} className="h-52 min-h-52 w-full">
            <PieChart accessibilityLayer>
              <ChartTooltip content={<ChartTooltipContent nameKey="nivel" />} />
              <Pie data={distribucion} dataKey="total" nameKey="nivel" innerRadius={56} outerRadius={82} strokeWidth={4} stroke="var(--background)">
                {distribucion.map((item) => <Cell key={item.nivel} fill={item.fill} />)}
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 sm:flex-col sm:gap-3" aria-label="Leyenda de niveles de riesgo">
            {distribucion.map((item) => (
              <li key={item.nivel} className="flex items-center gap-2 text-sm">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: item.fill }} aria-hidden="true" />
                <span className="text-muted-foreground">{item.etiqueta}</span>
                <span className="font-semibold tabular-nums">{item.total}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div><CardTitle className="text-base">Señales más frecuentes</CardTitle><CardDescription className="mt-1">Incidencias activas por tipo de señal</CardDescription></div>
          <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><ChartNoAxesColumn size={17} aria-hidden="true" /></span>
        </CardHeader>
        <CardContent>
          {senales.length ? (
            <ChartContainer config={configSenales} className="h-52 min-h-52 w-full">
              <BarChart accessibilityLayer data={senales} margin={{ top: 8, right: 4, left: -18, bottom: 3 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="nombre" tickLine={false} axisLine={false} tickMargin={9} tick={{ fontSize: 11 }} tickFormatter={(nombre: string) => nombre.length > 17 ? `${nombre.slice(0, 16)}…` : nombre} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="total" fill="var(--color-total)" radius={[5, 5, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ChartContainer>
          ) : (
            <Empty className="h-52 border border-dashed border-border">
              <EmptyHeader>
                <EmptyMedia variant="icon"><ChartNoAxesColumn aria-hidden="true" /></EmptyMedia>
                <EmptyTitle>Sin señales activas</EmptyTitle>
                <EmptyDescription>La distribución aparecerá cuando se detecten incidencias.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
