import { Skeleton } from '@/components/ui/skeleton'

export default function HomeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8" aria-label="Cargando torre de control">
      <Skeleton className="h-10 w-64" />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-32 rounded-xl" />)}</section>
      <section className="grid gap-4 xl:grid-cols-2" aria-hidden="true"><Skeleton className="h-64 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></section>
      <Skeleton className="h-80 rounded-xl" aria-hidden="true" />
    </main>
  )
}
