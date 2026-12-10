# Guion del demo Centinela Traxion (3–4 minutos)

## Antes de presentar

- Abrir la URL de la app y confirmar que aparecen los envíos de demostración.
- Usar **Reiniciar demo** para restaurar scores, eventos, mensajes y asignaciones iniciales.
- Las acciones, el reloj, los casos y las respuestas son simulados; no se contacta a destinatarios ni repartidores.
- Los importes de ahorro son **supuestos para el pitch**, no resultados financieros medidos. La demo estima $180 MXN por incidencia evitada.

## Guion

### 0:00–0:40 · Contexto — Torre de control

**Abrir:** `/`

**Decir:** “En última milla, el problema no es solo saber dónde está un paquete. Es detectar qué entrega se va a convertir en una incidencia y actuar antes de que el cliente tenga que reclamar.”

- **Problema:** el volumen de envíos oculta señales tempranas y obliga a revisar caso por caso.
- **Señal detectada:** la torre ordena los envíos por score explicable y muestra los motivos.
- **Acción:** abre un envío priorizado para ver su historia y las acciones sugeridas.
- **Resultado:** la operación pasa de una lista de rastreo a una cola de decisiones.
- **Ahorro:** explicar que la tarjeta usa una estimación de $180 MXN por incidencia evitada; es un supuesto para el pitch.

### 0:40–1:35 · Caso estrella 1 — RP-000123, estancamiento

**Abrir:** `/envio/RP-000123`, después `/coordinador`.

- **Problema:** RP-000123 lleva horas sin un escaneo operativo posterior al ingreso al hub.
- **Señal detectada:** el sistema explica el estancamiento y eleva su score.
- **Acción:** desde el detalle, ejecutar “Alertar al coordinador”; en Coordinador, revisar el mapa y la carga por repartidor. Para mostrar el flujo, reasignar la parada a otra persona disponible de la misma zona.
- **Resultado:** la asignación se actualiza, la carga cambia y la bitácora conserva el evento.
- **Ahorro:** se presenta como una incidencia potencialmente evitada, valuada con el supuesto del pitch; no como ahorro real confirmado.

### 1:35–2:30 · Caso estrella 2 — RP-000124, entrega dudosa

**Abrir:** `/envio/RP-000124`, después `/whatsapp`.

- **Problema:** el rastreo marca entregado, pero la geolocalización/evidencia requiere validación.
- **Señal detectada:** score y explicación de anomalía de cierre aparecen en el detalle.
- **Acción:** abrir WhatsApp, seleccionar RP-000124, enviar la plantilla preventiva y pulsar **Sí recibí** o **No recibí**.
- **Resultado:** la respuesta queda en la conversación y en la línea de tiempo; el estado y las señales se recalculan. Si se confirma la recepción, el caso se marca entregado y baja el riesgo.
- **Ahorro:** la cifra estimada representa el costo supuesto de una incidencia evitada, no un dato medido.

### 2:30–3:20 · Caso estrella 3 — RP-000125, destinatario frustrado

**Abrir:** `/soporte`.

- **Problema:** varios intentos y consultas de rastreo elevan la frustración y pueden terminar en contacto con soporte.
- **Señal detectada:** la cola ordena los casos por score y resume las señales con una plantilla fija.
- **Acción:** abrir RP-000125, pulsar **Tomar caso** y, si se desea, enviar una actualización desde WhatsApp con **Confirmar** o **Reprogramar**.
- **Resultado:** el equipo recibe contexto priorizado, registra quién tomó el caso y reduce incertidumbre con una respuesta concreta.
- **Ahorro:** presentar únicamente como potencial estimado basado en el supuesto de $180 MXN/incidencia.

### 3:20–3:40 · Cierre

**Decir:** “Centinela conecta señal, decisión y seguimiento en un mismo flujo. El siguiente paso sería validar estos supuestos con datos operativos reales y conectar los canales productivos.”

## Checklist de despliegue en Vercel

- [ ] Crear/actualizar un Preview Deployment y revisar logs de compilación.
- [ ] Ejecutar `npm run build` y confirmar que termina sin errores de TypeScript.
- [ ] Si se habilita una API key de IA, guardarla en **Vercel → Settings → Environment Variables** con los entornos necesarios. **Nunca** poner claves en el repositorio, en el cliente ni en este guion.
- [ ] Verificar que las rutas `/`, `/coordinador`, `/whatsapp`, `/soporte` y `/envio/RP-000124` carguen en producción.
- [ ] Abrir la URL de producción desde un celular real: probar navegación, scroll, controles, mapa con conectividad disponible y el ancho responsive.
- [ ] Confirmar que **Reiniciar demo** limpia las acciones de la sesión.
- [ ] Plan B para una presentación sin conectividad o con problemas de demo: grabar antes un video corto del flujo completo y llevarlo descargado localmente.
