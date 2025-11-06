# Sistema de Categorías y Paginación - Directorio de Tiendas

## Cambios Implementados

### 1. Botón Animado en Index
**Archivo:** `src/pages/index.js`

Se reemplazó el enlace simple por una sección completa con:
- Título: "Conoce algunas de las tiendas disponibles en línea"
- Botón animado con efecto de pulso y hover
- Íconos: tienda y flecha
- Color: Accent color (cyan) de la paleta

### 2. Campo de Categoría en Base de Datos
**Archivo:** `prisma/schema.prisma`

Se agregó el campo `storeCategory` al modelo User:
```prisma
storeCategory  String?  @default("general")
```

**Categorías disponibles:**
- `ropa` - Ropa y Moda
- `tecnologia` - Tecnología
- `alimentos` - Alimentos y Bebidas
- `hogar` - Hogar y Decoración
- `belleza` - Belleza y Cuidado Personal
- `deportes` - Deportes y Fitness
- `juguetes` - Juguetes y Niños
- `libros` - Libros y Educación
- `arte` - Arte y Manualidades
- `servicios` - Servicios
- `general` - General (por defecto)

### 3. API con Paginación y Filtros
**Archivo:** `src/pages/api/stores/active.js`

**Parámetros aceptados:**
- `page` - Número de página (default: 1)
- `category` - Categoría a filtrar (default: 'all')

**Configuración:**
- Items por página: 12 tiendas
- Ordenamiento: Plan FULL primero, luego por fecha de creación

**Respuesta:**
```json
{
  "success": true,
  "stores": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalStores": 58,
    "itemsPerPage": 12,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### 4. Página de Directorio Actualizada
**Archivo:** `src/pages/directorio.js`

**Nuevas características:**
- ✅ Selector de categorías (12 opciones)
- ✅ Paginación con navegación completa
- ✅ Búsqueda client-side (no afecta paginación)
- ✅ Filtro por plan (client-side)
- ✅ Contador de páginas en header
- ✅ Scroll automático al cambiar de página

**Layout de filtros:**
```
[     Búsqueda (50%)     ] [Categoría (25%)] [  Plan (25%)  ]
```

### 5. Estilos CSS
**Archivo:** `src/styles/globals.css`

Se agregaron estilos para:
- Botón animado con efecto pulse
- Paginación personalizada
- Responsive para móviles

## Migración de Base de Datos

### Paso 1: Ejecutar la migración de Prisma

```bash
cd publica-web-v2
npx prisma migrate dev --name add-store-category
```

Esto creará:
- Nueva columna `storeCategory` en la tabla `users`
- Valor por defecto: `"general"`
- Índice en el campo para mejorar performance

### Paso 2: Verificar la migración

```bash
npx prisma studio
```

Verifica que:
1. La columna `storeCategory` existe
2. Todas las tiendas tienen el valor `"general"`

### Paso 3: (Opcional) Actualizar categorías manualmente

Puedes actualizar las categorías de tiendas existentes desde:
- Prisma Studio
- Panel de administración (cuando se implemente)
- Directamente en la base de datos

## Cómo Asignar Categorías

### Opción 1: Desde Prisma Studio
```bash
npx prisma studio
```
1. Navega a la tabla `users`
2. Edita el campo `storeCategory`
3. Selecciona una categoría de la lista

### Opción 2: Desde código (para futura implementación)

En el panel de administración del usuario, agregar un selector:

```jsx
<Form.Select
  value={storeCategory}
  onChange={(e) => updateCategory(e.target.value)}
>
  <option value="ropa">Ropa y Moda</option>
  <option value="tecnologia">Tecnología</option>
  <option value="alimentos">Alimentos y Bebidas</option>
  {/* ... más opciones */}
</Form.Select>
```

### Opción 3: Script SQL directo

```sql
-- Actualizar una tienda específica
UPDATE users
SET "storeCategory" = 'tecnologia'
WHERE "storeName" = 'mi-tienda';

-- Actualizar múltiples tiendas
UPDATE users
SET "storeCategory" = 'ropa'
WHERE "email" IN ('user1@example.com', 'user2@example.com');
```

## Uso del Directorio

### Desde el Usuario Final

1. **Acceder al directorio:**
   - Click en "Ver Tiendas" desde la página principal
   - O navegar a `/directorio`

2. **Filtrar por categoría:**
   - Seleccionar una categoría del desplegable
   - La página se recarga mostrando solo tiendas de esa categoría

3. **Buscar tiendas:**
   - Escribir en el campo de búsqueda
   - Filtra por nombre, descripción o username

4. **Navegar páginas:**
   - Click en números de página
   - Usar botones anterior/siguiente
   - Ir a primera/última página

### Ejemplos de URLs

```
/directorio                          → Todas las tiendas, página 1
/directorio?page=2                   → Todas las tiendas, página 2
/directorio?category=tecnologia      → Solo tecnología, página 1
/directorio?page=3&category=ropa     → Solo ropa, página 3
```

## Performance

### Optimizaciones implementadas:

1. **Server-side:**
   - Paginación en base de datos (LIMIT/OFFSET)
   - Índice en `storeCategory`
   - Solo 12 items por página

2. **Client-side:**
   - Búsqueda y filtro de plan sin llamadas adicionales al API
   - Scroll automático al cambiar página
   - Lazy loading de imágenes con Next.js Image

3. **Caché:**
   - Las categorías son estáticas (no requieren llamadas al API)
   - Paginación se recalcula solo cuando cambian los filtros

## Mejoras Futuras Sugeridas

### 1. Panel de Usuario - Selector de Categoría
Agregar en el perfil del usuario un campo para seleccionar su categoría.

### 2. Categorías Múltiples
Permitir que una tienda pertenezca a varias categorías (relación many-to-many).

### 3. Estadísticas
- Cantidad de tiendas por categoría
- Categorías más populares
- Gráficos visuales

### 4. SEO
- URLs amigables: `/directorio/tecnologia/pagina-2`
- Meta tags dinámicas por categoría
- Sitemap por categorías

### 5. Filtros Avanzados
- Combinar múltiples categorías
- Ordenar por: popularidad, fecha, nombre
- Filtro por redes sociales disponibles

### 6. Categorización Automática
Sistema de IA que sugiera categorías basándose en:
- Descripción de la tienda
- Productos/cards creadas
- Palabras clave

## Testing

### 1. Crear tiendas de prueba en diferentes categorías
```sql
-- Ejemplo de tiendas de prueba
UPDATE users SET "storeCategory" = 'tecnologia' WHERE "storeName" = 'tech-store';
UPDATE users SET "storeCategory" = 'ropa' WHERE "storeName" = 'fashion-store';
UPDATE users SET "storeCategory" = 'alimentos' WHERE "storeName" = 'food-store';
```

### 2. Probar la paginación
- Crear más de 12 tiendas activas
- Verificar que aparezcan los controles de paginación
- Navegar entre páginas

### 3. Probar los filtros
- Combinar categoría + búsqueda
- Combinar categoría + plan
- Verificar que los contadores sean correctos

## Mantenimiento

### Agregar nueva categoría

1. Actualizar el objeto CATEGORIES en `/src/pages/directorio.js`
2. Actualizar la documentación
3. Informar a los usuarios sobre la nueva categoría

### Eliminar una categoría

1. Mover tiendas de esa categoría a 'general'
2. Eliminar del objeto CATEGORIES
3. Actualizar documentación

## Soporte

Para problemas o dudas sobre el sistema de categorías y paginación, verificar:
- Logs del servidor (errores de API)
- Console del navegador (errores de frontend)
- Estado de la base de datos (campos correctos)
