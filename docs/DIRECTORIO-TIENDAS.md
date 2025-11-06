# Directorio de Tiendas - Documentación

## Descripción
Sistema de directorio público que muestra todas las tiendas activas de Publica Web, permitiendo a usuarios registrados y no registrados explorar y visitar las diferentes tiendas creadas en la plataforma.

## Archivos creados

### 1. API Endpoint
**Archivo:** `src/pages/api/stores/active.js`

**URL:** `/api/stores/active`

**Método:** `GET`

**Respuesta:**
```json
{
  "success": true,
  "stores": [
    {
      "storeName": "mi-tienda",
      "storeTitle": "Mi Tienda Digital",
      "storeDescription": "Descripción de la tienda",
      "headerImage": "url-imagen",
      "planType": "full",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "productsCount": 15,
      "previewImage": "url-preview",
      "socialMedia": {
        "instagram": "url",
        "facebook": "url",
        "whatsapp": "numero",
        "website": "url"
      }
    }
  ],
  "totalStores": 25
}
```

**Criterios de filtrado:**
- ✅ Email verificado (`isEmailVerified: true`)
- ✅ No bloqueadas (`isBlocked: false`)
- ✅ Ordenadas por: Plan (FULL primero) y fecha de creación (más recientes primero)

### 2. Página del Directorio
**Archivo:** `src/pages/directorio.js`

**URL:** `/directorio`

**Características:**
- 🔍 Búsqueda por nombre, descripción o storeName
- 🎯 Filtro por tipo de plan (FULL / FREE / Todos)
- 📊 Contador de tiendas totales
- 🎨 Cards visuales con información de cada tienda
- 📱 Diseño responsive
- 🚀 CTA para crear nueva tienda

**Información mostrada en cada card:**
- Imagen principal (header o primera imagen del producto)
- Título de la tienda
- Descripción
- Badge del plan (si es FULL)
- Cantidad de productos
- Nombre de usuario (@storeName)
- Íconos de redes sociales
- Botón "Ver Tienda"

### 3. Estilos CSS
**Archivo:** `src/styles/globals.css` (líneas 872-909)

**Clases agregadas:**
- `.store-directory-card` - Estilo base de las cards
- Efectos hover con transformación y gradiente
- Responsive para móviles

## Cómo acceder al directorio

### Desde la página principal
1. En la página de inicio (`/`) hay un enlace: **"Explorar Directorio de Tiendas"**
2. Click en el enlace para acceder a `/directorio`

### URL directa
```
https://tu-dominio.com/directorio
```

## Funcionalidades

### 1. Búsqueda
Los usuarios pueden buscar tiendas escribiendo en el campo de búsqueda. La búsqueda filtra por:
- Título de la tienda
- Descripción
- Nombre de usuario (storeName)

### 2. Filtro por plan
Selector desplegable con opciones:
- **Todos los planes** - Muestra todas las tiendas
- **Plan FULL** - Solo tiendas con plan premium
- **Plan FREE** - Solo tiendas con plan gratuito

### 3. Click en tienda
Al hacer click en cualquier card o en el botón "Ver Tienda", el usuario es redirigido a:
```
/{storeName}
```

## Orden de las tiendas

Las tiendas se ordenan por:
1. **Tipo de plan** (descendente) - Las tiendas FULL aparecen primero
2. **Fecha de creación** (descendente) - Las más recientes primero

## Criterios de inclusión

Una tienda aparece en el directorio solo si cumple:
- ✅ Email verificado
- ✅ No está bloqueada
- ✅ Usuario activo

**Nota:** No es necesario tener productos para aparecer en el directorio, pero las tiendas con productos tienen mejor presentación.

## Personalización futura

### Posibles mejoras:
1. Paginación (cuando haya muchas tiendas)
2. Ordenamiento adicional (alfabético, por popularidad, etc.)
3. Categorías de tiendas
4. Sistema de favoritos
5. Estadísticas de visitas
6. Destacar tiendas recomendadas
7. Sistema de calificaciones

## Actualización de datos

Los datos se cargan en tiempo real desde la base de datos cada vez que se accede a la página. No hay caché, por lo que siempre muestra información actualizada.

## SEO

Para mejorar el SEO del directorio, considera agregar en el futuro:
- Meta tags específicos
- Open Graph tags
- Schema.org markup para negocios locales
- Sitemap XML que incluya todas las tiendas

## Ejemplos de uso

### 1. Usuario nuevo explorando
Un visitante sin cuenta puede explorar todas las tiendas activas, ver sus productos y decidir crear su propia tienda.

### 2. Usuario registrado buscando inspiración
Un usuario con tienda puede explorar otras tiendas para obtener ideas de diseño, productos, etc.

### 3. Cliente buscando productos
Un cliente final puede explorar múltiples tiendas para encontrar productos de su interés.

## Notas técnicas

- El componente usa hooks de React (useState, useEffect)
- La búsqueda y filtros son client-side (no requieren llamadas adicionales a la API)
- Las imágenes usan Next.js Image para optimización automática
- El diseño es mobile-first y totalmente responsive

## Seguridad

- No se exponen datos sensibles (emails, contraseñas, etc.)
- Solo se muestran tiendas verificadas y activas
- No hay acceso a panel de administración desde el directorio
