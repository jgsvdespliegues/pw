# Plan de Implementación: Multi-Tienda

## Resumen Ejecutivo

Implementar infraestructura para que una cuenta pueda gestionar múltiples tiendas, manteniendo el límite actual de **1 tienda por cuenta FULL**, con preparación para habilitar tiendas adicionales (pago extra) en el futuro.

### Objetivo Principal
> "Preparar todo el entorno y las modificaciones que se necesiten, para que eso quede disponible. En la interfaz de usuario, en el botón que diga 'agregar una tienda adicional' debemos poner por el momento 'un hover o modal' que diga 'proximamente, si necesitas crear una adicional, por favor escribe un mensaje a nuestro contacto'. **Lo que necesito es que tanto en lo visual como en la práctica, sufra el menor cambio posible por parte de la plataforma.**"

---

## 1. Cambios en el Esquema de Base de Datos

### Estrategia: Migración Suave con Backward Compatibility

#### Paso 1.1: Crear nuevos modelos Account y Store

```prisma
model Account {
  id                    String    @id @default(cuid())
  email                 String    @unique
  password              String
  nombre                String?
  apellido              String?
  telefono              String?
  domicilio             String?
  dniCuit               String?
  razonSocial           String?
  condicionIva          String?

  // Control de cuenta
  isEmailVerified       Boolean   @default(false)
  isBlocked             Boolean   @default(false)
  isAdmin               Boolean   @default(false)

  // Tokens de seguridad
  verificationToken     String?
  resetToken            String?
  resetTokenExpiry      DateTime?

  // Timestamps
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  // Relaciones
  stores                Store[]

  @@index([email])
  @@index([dniCuit])
  @@map("accounts")
}

model Store {
  id                    String       @id @default(cuid())
  accountId             String

  // Información de tienda
  storeName             String       @unique
  storeTitle            String
  storeDescription      String?
  storeCategory         String?      @default("general")
  headerImage           String?

  // Plan y estado
  planType              String       @default("free")
  planStartDate         DateTime?
  planEndDate           DateTime?
  daysRemaining         Int          @default(7)
  isEditingEnabled      Boolean      @default(false)
  editingEnabledAt      DateTime?
  editingExpiresAt      DateTime?

  // Redes sociales
  instagramUrl          String?
  facebookUrl           String?
  whatsappNumber        String?
  websiteUrl            String?

  // Control
  upgradeRequestPending Boolean      @default(false)
  isPrimary             Boolean      @default(false)  // Nueva: primera tienda de la cuenta

  // Timestamps
  createdAt             DateTime     @default(now())
  updatedAt             DateTime     @updatedAt

  // Relaciones
  account               Account      @relation(fields: [accountId], references: [id], onDelete: Cascade)
  cards                 Card[]
  storeConfig           StoreConfig?

  @@index([accountId])
  @@index([storeName])
  @@index([storeCategory])
  @@index([planType])
  @@map("stores")
}

model Card {
  id            String   @id @default(cuid())
  storeId       String   // CAMBIO: era userId, ahora es storeId
  title         String
  description   String?
  image1        String?
  image2        String?
  image3        String?
  order         Int      @default(0)
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  imagePublicId String?
  imageUrl      String?
  price         String?
  store         Store    @relation(fields: [storeId], references: [id], onDelete: Cascade)

  @@index([storeId])
  @@index([isActive])
  @@map("cards")
}

model StoreConfig {
  id              String   @id @default(cuid())
  storeId         String   @unique  // CAMBIO: era userId, ahora es storeId
  headerTitle     String   @default("")
  headerSubtitle  String   @default("")
  footerText      String   @default("")
  primaryColor    String   @default("#6366f1")
  backgroundColor String   @default("#1a1a1a")
  textColor       String   @default("#ffffff")
  whatsappNumber  String   @default("")
  whatsappMessage String   @default("")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  store           Store    @relation(fields: [storeId], references: [id], onDelete: Cascade)

  @@map("store_configs")
}
```

#### Paso 1.2: Mantener modelo User temporalmente (para migración)

Durante la migración, el modelo `User` existente permanecerá para permitir migración de datos gradual.

---

## 2. Script de Migración de Datos

### Paso 2.1: Crear script de migración

**Archivo: `scripts/migrate-to-multi-store.js`**

```javascript
/**
 * Migración: User → Account + Store
 *
 * Este script:
 * 1. Lee todos los usuarios existentes
 * 2. Crea una Account por cada usuario
 * 3. Crea una Store asociada con isPrimary=true
 * 4. Migra todas las Cards y StoreConfigs
 * 5. Mantiene todos los datos intactos
 */
```

### Estrategia de Migración:
1. **Fase 1**: Crear modelos Account y Store (schema actualizado)
2. **Fase 2**: Ejecutar script de migración para poblar nuevos modelos
3. **Fase 3**: Actualizar API endpoints para usar Store
4. **Fase 4**: Verificar que todo funcione correctamente
5. **Fase 5**: (Futuro) Eliminar modelo User cuando todo esté estable

---

## 3. Cambios en Autenticación

### Objetivo: Minimal Changes

#### Paso 3.1: Actualizar JWT payload

**Antes:**
```javascript
const token = generateToken({ userId: user.id, storeName: user.storeName })
```

**Después:**
```javascript
const token = generateToken({
  accountId: account.id,
  storeId: store.id,  // Tienda activa actual
  storeName: store.storeName
})
```

#### Paso 3.2: Middleware de autenticación

**Archivo: `src/middleware/auth.js`**

Actualizar `requireAuth()` para:
1. Verificar token con `accountId` y `storeId`
2. Cargar datos de Account + Store activa
3. Mantener la misma estructura de respuesta para compatibilidad

**Cambios mínimos en la interfaz de respuesta:**
```javascript
// ANTES (authData)
{
  userId: user.id,
  email: user.email,
  storeName: user.storeName,
  storeTitle: user.storeTitle,
  planType: user.planType,
  // ... otros campos
}

// DESPUÉS (authData) - Compatible
{
  userId: account.id,        // AHORA es accountId (pero mismo campo)
  accountId: account.id,     // Nuevo campo explícito
  storeId: store.id,         // Nueva: ID de la tienda activa
  email: account.email,
  storeName: store.storeName,
  storeTitle: store.storeTitle,
  planType: store.planType,
  // ... otros campos (de Store)
}
```

---

## 4. Cambios en API Endpoints

### Archivos a modificar:

#### 4.1 Consultas de tienda: `/api/stores/active.js`
- Cambiar `prisma.user.findMany()` → `prisma.store.findMany()`
- Incluir `account` en select si se necesita email
- **Impacto visual: NINGUNO** (respuesta idéntica)

#### 4.2 Registro: `/api/auth/register.js`
- Crear Account primero
- Crear Store asociada con `isPrimary: true`
- **Impacto visual: NINGUNO** (mismo flujo)

#### 4.3 Login: `/api/auth/login.js`
- Buscar Account por email
- Cargar Store primaria del usuario
- Generar token con accountId + storeId
- **Impacto visual: NINGUNO** (mismo comportamiento)

#### 4.4 Dashboard: `/api/user/me.js` (si existe)
- Cargar Account + Store activa
- Retornar datos de la store primaria
- **Impacto visual: NINGUNO**

#### 4.5 Cards: `/api/cards/*`
- Cambiar `userId` → `storeId` en where clauses
- **Impacto visual: NINGUNO**

#### 4.6 StoreConfig: `/api/store-config/*`
- Cambiar `userId` → `storeId` en where clauses
- **Impacto visual: NINGUNO**

---

## 5. Interfaz de Usuario: "Agregar Tienda" (Proximamente)

### Objetivo: Preparar UI sin cambios disruptivos

#### Paso 5.1: Crear componente "Store Selector" en Dashboard

**Ubicación:** Nuevo componente en área de usuario autenticado

**Archivo: `src/components/dashboard/StoreSelector.js`**

```jsx
import { useState } from 'react'
import { Card, Button, Modal } from 'react-bootstrap'

export default function StoreSelector({ stores, currentStore }) {
  const [showModal, setShowModal] = useState(false)

  return (
    <Card className="mb-4">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1">{currentStore.storeTitle}</h5>
            <small className="text-muted">@{currentStore.storeName}</small>
          </div>

          {/* Botón "Agregar Tienda" - PROXIMAMENTE */}
          <Button
            variant="outline-primary"
            size="sm"
            onClick={() => setShowModal(true)}
            disabled={stores.length >= 1}  // Plan FULL = 1 tienda
          >
            <i className="bi bi-plus-circle me-2"></i>
            Agregar Tienda
          </Button>
        </div>

        {/* Modal "Proximamente" */}
        <Modal show={showModal} onHide={() => setShowModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Función Próximamente</Modal.Title>
          </Modal.Header>
          <Modal.Body className="text-center py-4">
            <i className="bi bi-hourglass-split" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
            <h5 className="mt-3">Pronto podrás crear tiendas adicionales</h5>
            <p className="text-muted">
              Si necesitas crear una tienda adicional ahora, por favor escribe un mensaje a nuestro contacto.
            </p>
            <a
              href="mailto:contacto@publica-web.com"
              className="btn btn-primary"
            >
              <i className="bi bi-envelope me-2"></i>
              Contactar
            </a>
          </Modal.Body>
        </Modal>
      </Card.Body>
    </Card>
  )
}
```

#### Paso 5.2: Integrar en página Dashboard

**Archivo: `src/pages/dashboard.js` o donde corresponda**

```jsx
import StoreSelector from '../components/dashboard/StoreSelector'

// En el render:
<StoreSelector
  stores={userStores}
  currentStore={currentStore}
/>
```

**Impacto visual:** Mínimo - Solo se agrega una card pequeña arriba del dashboard

---

## 6. Plan de Validación y Testing

### 6.1 Tests de Migración
- [ ] Verificar que todos los usuarios migren correctamente
- [ ] Verificar que todas las cards mantengan sus relaciones
- [ ] Verificar que todas las storeConfigs migren correctamente
- [ ] Verificar que no haya pérdida de datos

### 6.2 Tests de Funcionalidad
- [ ] Login funciona igual que antes
- [ ] Registro funciona igual que antes
- [ ] Dashboard muestra la tienda correcta
- [ ] Edición de cards funciona igual
- [ ] Portal muestra las mismas tiendas
- [ ] Búsqueda y filtros funcionan igual

### 6.3 Tests de UI
- [ ] No hay cambios visuales en las páginas existentes
- [ ] Componente StoreSelector se muestra correctamente
- [ ] Modal "Proximamente" funciona
- [ ] Botón disabled cuando ya tiene 1 tienda

---

## 7. Cronograma de Implementación

### Fase 1: Preparación (Base de datos)
- [x] Crear plan de implementación
- [ ] Actualizar schema.prisma con modelos Account y Store
- [ ] Crear migración SQL
- [ ] Ejecutar migración en desarrollo

### Fase 2: Migración de Datos
- [ ] Crear script migrate-to-multi-store.js
- [ ] Ejecutar en ambiente de desarrollo
- [ ] Verificar integridad de datos
- [ ] Documentar proceso

### Fase 3: Actualizar Backend
- [ ] Actualizar middleware de autenticación
- [ ] Actualizar API de registro
- [ ] Actualizar API de login
- [ ] Actualizar API de stores/active
- [ ] Actualizar API de cards
- [ ] Actualizar API de store-config

### Fase 4: Actualizar Frontend (Minimal)
- [ ] Crear componente StoreSelector
- [ ] Integrar en dashboard (si existe vista de dashboard)
- [ ] Probar modal "Proximamente"

### Fase 5: Testing y Validación
- [ ] Tests de regresión completos
- [ ] Verificar que todo funcione igual que antes
- [ ] Verificar que no haya cambios visuales no deseados

### Fase 6: Deployment
- [ ] Backup completo de base de datos
- [ ] Ejecutar migración en producción
- [ ] Monitoreo post-deployment

---

## 8. Consideraciones Importantes

### 8.1 Backward Compatibility
- JWT tokens antiguos deben seguir funcionando temporalmente
- API responses mantienen misma estructura
- Frontend no sufre breaking changes

### 8.2 Límites de Plan
- **Plan FREE**: 1 tienda, máximo 3 cards
- **Plan FULL**: 1 tienda, cards ilimitadas
- **Futuro**: Tiendas adicionales con pago extra

### 8.3 Experiencia de Usuario
- **Sin cambios visuales** en páginas públicas
- **Cambio mínimo** en dashboard (solo nueva card de StoreSelector)
- **Funcionalidad completa** mantenida

### 8.4 Escalabilidad Futura
- Infraestructura preparada para múltiples tiendas por cuenta
- Fácil habilitar "tiendas adicionales" más adelante
- Solo cambiar límite y agregar lógica de pago

---

## 9. Rollback Plan

En caso de problemas:

### Opción 1: Rollback de Migración
```sql
-- Restaurar desde backup
-- Los modelos User, Card, StoreConfig antiguos siguen existiendo
```

### Opción 2: Convivencia temporal
- Mantener ambos modelos (User + Account/Store) funcionando simultáneamente
- API puede consultar ambos según sea necesario
- Migración gradual en lugar de instantánea

---

## 10. Próximos Pasos (Post-Implementación)

### Funcionalidades futuras a implementar:
1. **Sistema de pago para tiendas adicionales**
   - Integración con Mercado Pago / Stripe
   - Precio por tienda adicional
   - Límite máximo de tiendas por cuenta

2. **Selector de tienda activa**
   - Dropdown para cambiar entre tiendas
   - Persistir selección en localStorage
   - Actualizar contexto global

3. **Dashboard multi-tienda**
   - Vista consolidada de todas las tiendas
   - Estadísticas por tienda
   - Switch rápido entre tiendas

4. **Gestión de tiendas**
   - Crear nueva tienda
   - Editar tienda existente
   - Eliminar tienda (con confirmación)
   - Transferir tienda a otra cuenta

---

## Resumen de Impacto

| Área | Cambios | Impacto Visual | Impacto Funcional |
|------|---------|----------------|-------------------|
| Base de Datos | Alto | Ninguno | Ninguno (post-migración) |
| Autenticación | Medio | Ninguno | Ninguno |
| API Endpoints | Medio | Ninguno | Ninguno |
| Portal Público | Ninguno | Ninguno | Ninguno |
| Dashboard | Bajo | Mínimo (1 card) | Mínimo (botón disabled) |
| Registro/Login | Bajo | Ninguno | Ninguno |

**Conclusión:** Cambios de infraestructura significativos con impacto visual y funcional mínimo para el usuario final. ✅
