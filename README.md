# Publica Web v2.0

Plataforma para crear tiendas digitales que se pueden compartir en WhatsApp Estados, Instagram y redes sociales.

## 🚀 Características

- ✅ Registro y verificación por email
- ✅ Sistema de autenticación seguro con JWT
- ✅ Panel de administración para gestionar usuarios
- ✅ Creación y edición de tiendas personalizables
- ✅ Sistema de cards con imágenes (máximo 10 por tienda)
- ✅ Upload de imágenes a Cloudinary
- ✅ Footer social con enlaces dinámicos
- ✅ Sistema de permisos con expiración (30 días)
- ✅ Diseño mobile-first y responsive
- ✅ Rutas dinámicas para cada tienda

## 🛠️ Tecnologías

- **Frontend:** Next.js 14 + React 18
- **Styling:** Bootstrap 5 + CSS personalizado
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL + Prisma ORM
- **File Upload:** Cloudinary
- **Email:** Nodemailer con Gmail SMTP
- **Auth:** JWT + bcrypt
- **Deploy:** Vercel

## 📁 Estructura del proyecto

```
publica-web-v2/
├── prisma/
│   ├── schema.prisma          # Esquema de base de datos
│   ├── seed.js               # Datos iniciales
│   └── migrations/           # Migraciones
├── src/
│   ├── components/           # Componentes React
│   │   ├── auth/            # Componentes de autenticación
│   │   ├── common/          # Componentes comunes
│   │   ├── layout/          # Componentes de layout
│   │   └── store/           # Componentes de tienda
│   ├── lib/                 # Utilidades y configuraciones
│   │   ├── auth.js          # Funciones de autenticación
│   │   ├── cloudinary.js    # Configuración de Cloudinary
│   │   ├── email.js         # Configuración de email
│   │   └── prisma.js        # Cliente de Prisma
│   ├── middleware/          # Middleware de autenticación
│   ├── pages/               # Páginas y API routes
│   │   ├── api/             # API endpoints
│   │   ├── admin/           # Panel de administración
│   │   └── [storeName]/     # Páginas dinámicas de tienda
│   └── styles/              # Estilos CSS
├── public/                  # Archivos estáticos
├── .env.local              # Variables de entorno
├── next.config.js          # Configuración de Next.js
└── vercel.json            # Configuración de Vercel
```

## 🔧 Instalación y configuración

### 1. Clonar y instalar dependencias

```bash
git clone [url-del-repositorio]
cd publica-web-v2
npm install
```

### 2. Configurar variables de entorno

Crear archivo `.env.local`:

```bash
# Database (Neon.tech recomendado para Vercel)
DATABASE_URL="postgresql://usuario:password@host:5432/database"

# Cloudinary
CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="318147298777683"
CLOUDINARY_API_SECRET="CMbDjWIY4TDZ71g2_dvlBGVmI0k"

# JWT Secret
JWT_SECRET="tu_jwt_secret_super_seguro_aqui"

# Email Configuration (Gmail SMTP)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="tu_email@gmail.com"
EMAIL_PASS="tu_app_password_de_gmail"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_EMAIL="admin@publica.com"
ADMIN_PASSWORD="admin123"
```

### 3. Configurar base de datos

```bash
# Generar cliente de Prisma
npm run db:generate

# Aplicar migraciones
npm run db:push

# Poblar con datos iniciales
npm run db:seed
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🗄️ Base de datos

### Configurar Neon (PostgreSQL gratuito)

1. Ir a [neon.tech](https://neon.tech)
2. Crear cuenta gratuita
3. Crear nuevo proyecto
4. Copiar URL de conexión
5. Actualizar `DATABASE_URL` en `.env.local`

### Modelos principales

- **User:** Usuarios/tiendas
- **Card:** Productos/servicios
- **Admin:** Administradores
- **EmailVerification:** Tokens de verificación

## 📧 Configuración de Email

### Gmail SMTP

1. Habilitar verificación en 2 pasos
2. Generar contraseña de aplicación
3. Usar la contraseña de aplicación en `EMAIL_PASS`

## ☁️ Deploy en Vercel

### 1. Preparar para deploy

```bash
npm run build
```

### 2. Configurar en Vercel

1. Conectar repositorio de GitHub
2. Configurar variables de entorno en el dashboard
3. Deploy automático

### 3. Variables de entorno en Vercel

```
DATABASE_URL=postgresql://...
JWT_SECRET=tu_jwt_secret
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=318147298777683
CLOUDINARY_API_SECRET=CMbDjWIY4TDZ71g2_dvlBGVmI0k
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password
NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app
ADMIN_EMAIL=admin@publica.com
ADMIN_PASSWORD=admin123
```

## 🎯 Uso del sistema

### Para usuarios (dueños de tienda)

1. **Registro:** Crear cuenta en la página principal
2. **Verificación:** Confirmar email
3. **Aprobación:** Esperar habilitación del admin
4. **Configuración:** Editar tienda (header, footer, redes)
5. **Contenido:** Crear hasta 10 cards
6. **Compartir:** Publicar link en WhatsApp Estados

### Para administradores

1. **Login:** `/admin/login`
2. **Dashboard:** Gestionar usuarios y permisos
3. **Habilitar:** Dar permisos de edición (30 días)
4. **Monitorear:** Ver estadísticas y tiendas activas

## 🔗 Rutas principales

- `/` - Página de registro
- `/login` - Login de usuarios
- `/{storeName}` - Vista pública de tienda
- `/{storeName}/admin` - Panel del dueño
- `/admin/login` - Login de administrador
- `/admin/dashboard` - Panel de administración

## 🎨 Diseño

- **Mobile First:** Optimizado para dispositivos móviles
- **Responsive:** Se adapta a tablets y desktop
- **Dark Theme:** Colores pasteles oscuros
- **Bootstrap 5:** Framework CSS
- **Iconos:** Bootstrap Icons

## 🔒 Seguridad

- Autenticación JWT con expiración
- Passwords hasheados con bcrypt
- Middleware de protección de rutas
- Validación de permisos
- Sanitización de inputs

## 📝 Licencia

Desarrollado por **@vstecnic by Juan G. Soto**

## 🐛 Soporte

Para soporte técnico o consultas, contactar al desarrollador.