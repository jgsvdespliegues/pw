# Script para Actualizar Precio de Membresía Full

## Descripción
Este script permite actualizar el precio de la membresía FULL en las vistas de `register.js` y `upgrade.js` de forma interactiva.

## Archivos que modifica
- `src/pages/register.js` - Línea 73: `useState(15000)`
- `src/pages/upgrade.js` - Línea 270: `$15.000`

## Cómo ejecutar el script

### Opción 1: Desde la raíz del proyecto
```bash
node scripts/update-membership-price.js
```

### Opción 2: Desde la carpeta scripts
```bash
cd scripts
node update-membership-price.js
```

## Ejemplo de uso

```
========================================
  ACTUALIZAR PRECIO DE MEMBRESÍA FULL
========================================

📋 Precio actual en register.js: $15.000
📋 Precio actual en upgrade.js: $15.000

💰 Por favor, coloca el nuevo importe (solo números, sin puntos ni símbolos): 20000

✅ El importe se actualizará a: $20.000

¿Desea confirmar? (Si/No): Si

✅ Archivo register.js actualizado correctamente
✅ Archivo upgrade.js actualizado correctamente

🎉 ¡El importe se ha actualizado exitosamente a $20.000!

📝 Archivos actualizados:
   - C:\...\publica-web-v2\src\pages\register.js
   - C:\...\publica-web-v2\src\pages\upgrade.js

========================================
```

## Notas importantes
- Ingresa solo números (sin puntos, comas ni símbolos)
- El script formatea automáticamente el número con separador de miles
- Puedes responder "Si", "Sí", "si", "sí" o "s" para confirmar
- Cualquier otra respuesta cancelará la operación
- Los archivos se actualizan solo después de confirmar

## Cancelar la operación
Si respondes "No" a la confirmación:
```
❌ El importe no se ha modificado. Operación cancelada.
```
