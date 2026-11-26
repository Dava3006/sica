# Presentación SICA

Material de exposición del proyecto **SICA · Sistema Integrado de Cuidados Animales**.

## Contenido

| Archivo | Descripción |
|---|---|
| `SICA-Presentacion.pptx` | 12 diapositivas en formato 16:9 con notas del expositor incluidas. |
| `GUION-EXPOSICION.md` | Guion completo diapositiva por diapositiva, demo paso a paso, cuentas, preguntas frecuentes y plan de contingencia. |
| `generar-presentacion.mjs` | Script que genera el PPTX con `pptxgenjs`. |

## Cómo usarla

1. Abre `SICA-Presentacion.pptx` en PowerPoint.
2. Activa **Vista → Patrón de notas** o **Presentación con diapositivas → Moderador** para leer las notas mientras expones.
3. Ten `GUION-EXPOSICION.md` abierto en otra ventana como respaldo: tiene más detalle que las notas.

## Regenerar el PPTX

Si editas textos en `generar-presentacion.mjs`:

```bash
node presentacion/generar-presentacion.mjs
```

Requiere `pptxgenjs`, ya instalado como dependencia de desarrollo en la raíz del proyecto.

## Antes de exponer

- PC enchufada y suspensión desactivada.
- Backend y `cloudflared` corriendo.
- Verificar `https://<tu-url>.trycloudflare.com/api/health`.
- Celular con la app instalada o el APK listo.
- Cuentas demo a la mano (diapositiva 11 del guion).
