# Guía de Ejecución: Migración Multi-Store

## Pasos para Ejecutar la Migración

### ⚠️ IMPORTANTE: ANTES DE COMENZAR

1. **Hacer backup completo de la base de datos**
2. **Ejecutar en ambiente de desarrollo primero**
3. **Verificar que todo funcione antes de producción**

---

## Paso 1: Generar Cliente de Prisma

Primero, necesitamos generar el cliente de Prisma con los nuevos modelos:

```bash
cd publica-web-v2
npx prisma generate
```

**Resultado esperado:**
```
✔ Generated Prisma Client (x.x.x) to ./node_modules/@prisma/client in 123ms
```

---

## Paso 2: Ejecutar Migración SQL

Ejecutar el archivo SQL para crear las nuevas tablas:

```bash
# Opción 1: Usar psql (si tienes acceso directo)
psql -d your_database_url -f prisma/migrations/add_multi_store_models.sql

# Opción 2: Usar Prisma (recomendado para Neon)
npx prisma db execute --file prisma/migrations/add_multi_store_models.sql --schema prisma/schema.prisma
```

**Resultado esperado:**
- Se crean las tablas `accounts` y `stores`
- Se añade columna `storeId` a `cards` y `store_configs`
- Se crean todos los índices

**Verificar con Prisma Studio:**
```bash
npx prisma studio
```
→ Deberías ver las nuevas tablas `accounts` y `stores` (vacías por ahora)

---

## Paso 3: Ejecutar Script de Migración de Datos

Este script copiará todos los datos de `users` a `accounts` + `stores`:

```bash
node scripts/migrate-to-multi-store.js
```

**Resultado esperado:**
```
========================================
  MIGRACIÓN: USER → ACCOUNT + STORE
========================================

📊 Total de usuarios a migrar: 6

✅ Account creado: juan@example.com
   ✅ Store creado: @pepito-store
   ✅ 5 cards migradas
   ✅ StoreConfig migrado
   1/6 completado

...

========================================
  RESUMEN DE MIGRACIÓN
========================================
✅ Migrados correctamente: 6
⏭️  Saltados (ya existían): 0
❌ Errores: 0
📊 Total procesados: 6

📊 ESTADO POST-MIGRACIÓN:
   Accounts: 6
   Stores: 6
   Cards migradas: 35
   StoreConfigs migrados: 6

✅ ¡Migración completada exitosamente!
========================================
```

---

## Paso 4: Verificar Migración

Ejecutar script de verificación:

```bash
node scripts/verify-multi-store-migration.js
```

**Resultado esperado:**
```
========================================
  VERIFICACIÓN DE MIGRACIÓN
========================================

📊 CONTEO DE REGISTROS:

   Users (legacy):            6
   Accounts (nuevo):          6
   Stores (nuevo):            6
   Cards total:               35
   - Con userId (legacy):     35
   - Con storeId (nuevo):     35
   StoreConfigs total:        6
   - Con storeId (nuevo):     6

🔍 VERIFICACIÓN DE COHERENCIA:

   📧 juan@example.com
      - Stores: 1
      - Store primaria: @pepito-store
      - Cards: 5
      - Config: Sí

✅ Todas las cards tienen storeId asignado
✅ Todos los storeConfigs tienen storeId asignado
✅ No hay emails duplicados en accounts
✅ No hay storeNames duplicados en stores

========================================
✅ MIGRACIÓN EXITOSA
   Todos los datos migrados correctamente
========================================
```

---

## Paso 5: Probar la Aplicación

### 5.1 Iniciar servidor de desarrollo

```bash
npm run dev
```

### 5.2 Verificar que todo funcione:

**Portal de Tiendas:**
- Ir a: http://localhost:3000/portal
- ✅ Verificar que se muestren todas las tiendas
- ✅ Verificar que los filtros funcionen
- ✅ Verificar que la búsqueda funcione

**Registro de nuevo usuario:**
- Ir a: http://localhost:3000/register
- ✅ Intentar registrar un usuario nuevo
- ⚠️ **IMPORTANTE**: Por ahora esto seguirá usando el modelo `User` legacy

**Login existente:**
- Ir a: http://localhost:3000/login
- ✅ Intentar hacer login con un usuario existente
- ⚠️ **IMPORTANTE**: Por ahora esto seguirá usando el modelo `User` legacy

---

## Paso 6: Actualizar API Endpoints (Próximo paso)

Una vez verificado que la migración fue exitosa, necesitamos actualizar los endpoints de la API para usar los nuevos modelos.

**Archivos a modificar:**
1. `/api/stores/active.js` - Cambiar `prisma.user` → `prisma.store`
2. `/api/auth/login.js` - Cambiar para usar `Account` + `Store`
3. `/api/auth/register.js` - Cambiar para crear `Account` + `Store`
4. `/api/cards/*` - Cambiar `userId` → `storeId`
5. `/api/store-config/*` - Cambiar `userId` → `storeId`
6. `/src/middleware/auth.js` - Actualizar autenticación

**Este será el próximo paso después de verificar que la migración funcionó correctamente.**

---

## Troubleshooting

### Error: "relation accounts does not exist"

**Problema:** La migración SQL no se ejecutó correctamente.

**Solución:**
```bash
# Verificar conexión a la base de datos
npx prisma db pull

# Ejecutar migración nuevamente
npx prisma db execute --file prisma/migrations/add_multi_store_models.sql
```

### Error: "Unique constraint failed on the fields: (email)"

**Problema:** Ya existe un Account con ese email.

**Solución:**
El script es idempotente. Simplemente vuelve a ejecutarlo:
```bash
node scripts/migrate-to-multi-store.js
```

### Error: "Cards no migradas (sin storeId)"

**Problema:** El script no pudo actualizar las cards.

**Solución:**
Ejecutar manualmente la actualización:
```sql
UPDATE cards
SET "storeId" = (
  SELECT s.id
  FROM stores s
  JOIN accounts a ON s."accountId" = a.id
  WHERE a.id = cards."userId"
  LIMIT 1
)
WHERE "storeId" IS NULL AND "userId" IS NOT NULL;
```

---

## Rollback (Si algo sale mal)

### Opción 1: Restaurar desde backup

```bash
# Restaurar backup de PostgreSQL
pg_restore -d your_database your_backup_file
```

### Opción 2: Eliminar tablas nuevas (mantener users)

```sql
DROP TABLE IF EXISTS "store_configs" CASCADE;
DROP TABLE IF EXISTS "cards" CASCADE;
DROP TABLE IF EXISTS "stores" CASCADE;
DROP TABLE IF EXISTS "accounts" CASCADE;

-- Revertir cambios en schema.prisma
-- Eliminar modelos Account y Store
-- Restaurar modelo User original
```

```bash
npx prisma db push
```

---

## Checklist de Verificación

Antes de continuar con el siguiente paso, verifica:

- [ ] Las tablas `accounts` y `stores` existen
- [ ] Todas las cards tienen `storeId` asignado
- [ ] Todos los storeConfigs tienen `storeId` asignado
- [ ] El portal muestra todas las tiendas correctamente
- [ ] No hay errores en la consola del servidor
- [ ] Prisma Studio muestra los datos correctamente
- [ ] Script de verificación muestra "✅ MIGRACIÓN EXITOSA"

Si todos los puntos están marcados, puedes continuar con **Paso 6: Actualizar API Endpoints**.

---

## Siguiente Paso

Una vez completada y verificada la migración, el próximo documento será:

**`MULTI-STORE-API-UPDATES.md`**
- Actualización de endpoints para usar `Store` en lugar de `User`
- Cambios en autenticación para usar `Account`
- Modificaciones mínimas con backward compatibility
