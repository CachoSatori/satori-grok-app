# 里 Satori Grok App

**Sistema unificado para Satori Sushi Bar**  
Diseño Satori desde el día 1. Arquitectura escalable estilo Lavu / InvoPos.

## Estado actual (26 mayo 2026)

- Diseño 100% fiel al que ya usan en producción (papel, oro, rojo, DM Mono)
- Dos caminos de entrada: **Operaciones** (sin PIN) y **Administración** (con PIN)
- Sincronización agresiva (al cargar, al volver a la pestaña, al cambiar de módulo)
- Modo Demo por defecto (datos falsos, cero riesgo al Sheet real)
- Caja funcional (apertura, cierre 2 fases, 4 cajas físicas, pagos, movimientos) — basado en SOP_SATORI_CAJA
- Propinas funcional (registro por empleado/turno + vista gerencial)
- Dashboard de ventas básico (solo visible en Administración)
- PWA listo + botón visible “Instalar como aplicación”
- Esqueleto de Tauri preparado para Fase 2 (desktop nativo)

Nunca se modificó la carpeta antigua `Satori Dash` ni los 3 repos originales.

## Cómo correrlo (instrucciones para el usuario)

```bash
cd /Users/ismaelgutierrezpechemiel/satori-grok-app
npm install
npm run dev
```

Abre la URL en Chrome o Edge.

### Instalar como aplicación (icono en escritorio)

Una vez que la app esté corriendo en Chrome/Edge, busca el ícono de instalación en la barra de direcciones (cuadradito con flecha) y haz clic en “Instalar Satori Grok App”.

Funciona igual en Mac y Windows.

## Pasar de Demo a datos reales (seguro)

1. Duplicá tu Google Sheet actual.
2. (Opcional) Creá una copia del Apps Script v4.1 apuntando al Sheet de prueba.
3. En la app entrá como **Administración** → pestaña **Config**.
4. Pegá la nueva URL del Apps Script.
5. Desactivá “Modo Demo”.

## Roadmap (orden que se está siguiendo)

1. Caja realmente funcional ✅ (hecho)
2. Propinas funcional ✅ (hecho)
3. Dashboard de ventas (Administración) ✅ (básico hecho)
4. PWA + botón de instalar visible ✅
5. Esqueleto Tauri para desktop nativo ✅ (Fase 2 lista para avanzar)
6. Siguiente: Conectar más endpoints reales del Apps Script v4.1 + pulir Caja/Propinas con datos reales

## Reglas que se respetan

- Nunca se toca la carpeta antigua `Satori Dash` ni los 3 repos de GitHub.
- Se usa esa información solo como referencia de negocio y diseño.
- Siempre se prioriza simplicidad y no romper lo que ya funciona.

---

Cuando quieras avanzar en el siguiente bloque (más integración real, pulido de Caja, Tauri completo, etc.) avisame. Estoy ejecutando todo lo que haga falta.