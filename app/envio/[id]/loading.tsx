import { Skeleton } from '@/components/ui/skeleton'

export default function EnvioLoading() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8" aria-label="Cargando detalle del envío">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-12 w-72" />
      <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true"><Skeleton className="h-40 rounded-xl" /><Skeleton className="h-40 rounded-xl" /></div>
      <div className="grid gap-6 xl:grid-cols-2" aria-hidden="true"><Skeleton className="h-72 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></div>
    </main>
  )
}
