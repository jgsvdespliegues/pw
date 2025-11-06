# Cómo Agregar Nuevas Categorías

## Guía Completa para Gestionar Categorías de Tiendas

### 📋 Categorías Actuales

El sistema actualmente soporta 12 categorías:

1. **ropa** - Ropa y Moda
2. **tecnologia** - Tecnología
3. **alimentos** - Alimentos y Bebidas
4. **hogar** - Hogar y Decoración
5. **belleza** - Belleza y Cuidado Personal
6. **deportes** - Deportes y Fitness
7. **mascotas** - Mascotas ⭐ (Nueva)
8. **juguetes** - Juguetes y Niños
9. **libros** - Libros y Educación
10. **arte** - Arte y Manualidades
11. **servicios** - Servicios
12. **general** - General

---

## 🆕 Agregar una Nueva Categoría

### Paso 1: Actualizar el Objeto CATEGORIES

Edita el archivo `/src/pages/directorio.js` y agrega la nueva categoría en el objeto CATEGORIES:

```javascript
const CATEGORIES = {
  'all': 'Todas las categorías',
  'ropa': 'Ropa y Moda',
  // ... otras categorías
  'mascotas': 'Mascotas',  // ← Nueva categoría
  // ... más categorías
  'general': 'General'
}
```

**Importante:**
- El código (key) debe ser en minúsculas, sin espacios ni caracteres especiales
- El nombre (value) puede tener mayúsculas y espacios
- Mantén el orden alfabético para mejor organización

### Paso 2: Actualizar Documentación

Actualiza los siguientes archivos de documentación:

1. **`docs/COMO-AGREGAR-CATEGORIAS.md`** (este archivo)
2. **`docs/CATEGORIAS-PAGINACION.md`**
3. **`scripts/add-category-field.js`**

### Paso 3: (Opcional) Actualizar Scripts

Si tienes scripts que usan categorías, actualízalos:

```javascript
// scripts/set-example-categories.js
const categoryMappings = {
  'mi-tienda-mascotas': 'mascotas',  // ← Nuevo mapping
  // ... otros mappings
}
```

---

## 🏪 Asignar Categoría a una Tienda

### Método 1: Script Interactivo (Recomendado)

Usa el script `assign-category.js`:

```bash
cd publica-web-v2
node scripts/assign-category.js
```

El script te guiará paso a paso:

```
========================================
  ASIGNAR CATEGORÍA A UNA TIENDA
========================================

📋 Tiendas disponibles:

   1. @pepito-store          → general
   2. @mis-plantitas         → hogar
   3. @la-bodega             → alimentos
   ...

📂 Categorías disponibles:

   1. ropa            → Ropa y Moda
   2. tecnologia      → Tecnología
   3. alimentos       → Alimentos y Bebidas
   7. mascotas        → Mascotas
   ...

🏪 Ingresa el nombre de la tienda (sin @): mis-plantitas

✅ Tienda encontrada: Mis Plantitas
   Categoría actual: hogar

📂 Ingresa el código de la nueva categoría: mascotas

¿Confirmas cambiar a "Mascotas"? (Si/No): Si

✅ ¡Categoría actualizada exitosamente!
   @mis-plantitas → Mascotas
```

### Método 2: Prisma Studio (Visual)

```bash
cd publica-web-v2
npx prisma studio
```

1. Navega a la tabla `users`
2. Encuentra la tienda que quieres editar
3. Edita el campo `storeCategory`
4. Escribe el código de la categoría (ejemplo: `mascotas`)
5. Guarda los cambios

### Método 3: SQL Directo

```sql
-- Cambiar categoría de una tienda específica
UPDATE users
SET "storeCategory" = 'mascotas'
WHERE "storeName" = 'mis-plantitas';

-- Cambiar categoría de múltiples tiendas
UPDATE users
SET "storeCategory" = 'mascotas'
WHERE "storeName" IN ('tienda1', 'tienda2', 'tienda3');

-- Ver todas las tiendas con su categoría
SELECT "storeName", "storeTitle", "storeCategory"
FROM users
ORDER BY "storeCategory", "storeName";
```

### Método 4: Script Node.js Manual

```javascript
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function updateCategory() {
  await prisma.user.update({
    where: { storeName: 'mis-plantitas' },
    data: { storeCategory: 'mascotas' }
  })
  console.log('✅ Categoría actualizada')
  await prisma.$disconnect()
}

updateCategory()
```

---

## 📊 Verificar Categorías

### Ver Distribución de Categorías

```bash
node scripts/verify-categories.js
```

Salida:
```
========================================
  VERIFICACIÓN DE CATEGORÍAS
========================================

📊 Total de usuarios: 6

📊 Distribución de categorías:

   general              → 3 tiendas (50.0%)
   hogar                → 1 tienda (16.7%)
   mascotas             → 1 tienda (16.7%)
   deportes             → 1 tienda (16.7%)
```

### Consulta SQL

```sql
-- Contar tiendas por categoría
SELECT "storeCategory", COUNT(*) as total
FROM users
WHERE "isEmailVerified" = true AND "isBlocked" = false
GROUP BY "storeCategory"
ORDER BY total DESC;

-- Listar tiendas de una categoría específica
SELECT "storeName", "storeTitle", "storeCategory"
FROM users
WHERE "storeCategory" = 'mascotas'
  AND "isEmailVerified" = true
  AND "isBlocked" = false;
```

---

## 🎯 Ejemplo Práctico: Agregar "Mascotas"

### 1. Ya está agregada en el código ✅

La categoría "Mascotas" ya está disponible en:
- ✅ `/src/pages/directorio.js`
- ✅ `/scripts/add-category-field.js`

### 2. Asignar a una tienda

**Opción A: Script interactivo**
```bash
node scripts/assign-category.js
```
→ Sigue las instrucciones para cambiar una tienda a "mascotas"

**Opción B: SQL directo**
```sql
UPDATE users
SET "storeCategory" = 'mascotas'
WHERE "storeName" = 'mis-plantitas';
```

### 3. Verificar en el directorio

1. Inicia el servidor: `npm run dev`
2. Ve a: `http://localhost:3000/directorio`
3. Selecciona "Mascotas" en el filtro de categorías
4. Deberías ver la tienda que actualizaste

---

## 🔍 Troubleshooting

### La categoría no aparece en el selector

**Problema:** Agregué la categoría pero no aparece en el dropdown.

**Solución:**
1. Verifica que agregaste la categoría en `CATEGORIES` en `/src/pages/directorio.js`
2. Reinicia el servidor de desarrollo (`npm run dev`)
3. Limpia la caché del navegador (Ctrl + Shift + R)

### Error: Invalid category

**Problema:** Al asignar una categoría, sale error.

**Solución:**
1. Verifica que el código sea exactamente igual (minúsculas)
2. Correcto: `mascotas`
3. Incorrecto: `Mascotas`, `MASCOTAS`, `mascota`

### Las tiendas no se filtran correctamente

**Problema:** Al seleccionar una categoría, no se filtran bien las tiendas.

**Solución:**
1. Verifica que las tiendas tengan el campo `storeCategory` correctamente asignado
2. Ejecuta: `node scripts/verify-categories.js`
3. Verifica los logs de la API en la consola del servidor

---

## 📝 Scripts Disponibles

### 1. assign-category.js
**Uso:** Asignar categoría a una tienda de forma interactiva
```bash
node scripts/assign-category.js
```

### 2. verify-categories.js
**Uso:** Ver estadísticas de categorías
```bash
node scripts/verify-categories.js
```

### 3. set-example-categories.js
**Uso:** Asignar categorías a múltiples tiendas de ejemplo
```bash
node scripts/set-example-categories.js
```

### 4. add-category-field.js
**Uso:** Ver lista de categorías disponibles
```bash
node scripts/add-category-field.js
```

---

## 🎨 Mejores Prácticas

### Códigos de Categorías

✅ **HACER:**
- Usar minúsculas: `mascotas`
- Sin espacios: `cuidado-personal`
- Sin caracteres especiales: `libros`
- Ser descriptivo pero breve

❌ **NO HACER:**
- Mayúsculas: `Mascotas`
- Espacios: `cuidado personal`
- Caracteres especiales: `libros&revistas`
- Muy largo: `productos-para-mascotas-y-animales`

### Nombres de Categorías

✅ **HACER:**
- Capitalizar: "Mascotas"
- Ser claro: "Ropa y Moda"
- Usar ampersand cuando corresponda: "Alimentos & Bebidas"

❌ **NO HACER:**
- Todo mayúsculas: "MASCOTAS"
- Muy largo: "Productos para Mascotas, Animales y Accesorios"

---

## 🚀 Futuras Mejoras

### 1. Panel de Administración
Crear interfaz web para que los usuarios seleccionen su categoría:

```jsx
<Form.Select
  value={user.storeCategory}
  onChange={handleCategoryChange}
>
  {Object.entries(CATEGORIES).map(([key, value]) => (
    <option key={key} value={key}>{value}</option>
  ))}
</Form.Select>
```

### 2. Categorías Múltiples
Permitir que una tienda pertenezca a varias categorías.

### 3. Subcategorías
Agregar jerarquía: Mascotas → Perros, Gatos, Accesorios

### 4. Categorización Automática
IA que sugiera categorías basándose en productos y descripción.

---

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs del servidor
2. Ejecuta `node scripts/verify-categories.js`
3. Verifica la base de datos con Prisma Studio
4. Consulta la documentación en `/docs`
