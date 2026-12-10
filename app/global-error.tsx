'use client'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="es"><body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f7f8f7', color: '#202724', fontFamily: 'Arial, sans-serif', textAlign: 'center' }}><main><h1>La demo tuvo un problema</h1><p>Intenta cargar la aplicación otra vez. Los datos iniciales están precargados y se pueden restaurar desde Reiniciar demo.</p><button type="button" onClick={reset} style={{ border: 0, borderRadius: 8, padding: '12px 18px', background: '#202724', color: '#fff', cursor: 'pointer' }}>Intentar de nuevo</button></main></body></html>
}
