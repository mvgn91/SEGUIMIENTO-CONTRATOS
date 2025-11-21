# Sistema de Gestión de Licitaciones - Pietra Fina

## Tabla de Contenidos
- [Visión General](#visión-general)
- [Estado del Proyecto](#estado-del-proyecto)
- [Requisitos del Sistema](#requisitos-del-sistema)
- [Configuración Inicial](#configuración-inicial)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Documentación de la API](#documentación-de-la-api)
- [Despliegue](#despliegue)
- [Equipo](#equipo)

## Visión General
Sistema interno para la gestión integral del ciclo de vida de licitaciones ganadas con Vidanta, conectando los equipos administrativo y operativo de Pietra Fina.

## Estado del Proyecto

### Fase 1: Backend - Completado ✅
- [x] Estructura inicial del proyecto
- [x] Configuración del servidor Express
- [x] Conexión a MongoDB
- [x] Modelo de Usuario
- [x] Autenticación JWT
- [x] Middleware de autorización
- [x] Modelo de Licitación
- [x] Controladores y rutas de la API
- [x] Manejo de errores centralizado
- [x] Validación de datos
- [x] Documentación de la API

### Fase 2: Frontend - En Progreso
- [ ] Configuración de React
- [ ] Estructura de carpetas
- [ ] Configuración de rutas
- [ ] Contexto de autenticación
- [ ] Componentes de UI
- [ ] Vistas principales
- [ ] Integración con la API
- [ ] Manejo de formularios
- [ ] Validación de formularios
- [ ] Mensajes de retroalimentación

### Próximas Fases
- Fase 3: Módulo de Estimaciones
- Fase 4: Módulo de Órdenes de Compra
- Fase 5: Módulo de Incidencias
- Fase 6: Reportes y Dashboard
- Fase 7: Pruebas y Despliegue

## Requisitos del Sistema
- Node.js 16+
- npm 8+
- Cuenta de Firebase
- Firebase CLI (`npm install -g firebase-tools`)
- Git

## Configuración Inicial

1. **Clonar el repositorio**
```bash
git clone [url-del-repositorio]
cd seguimiento-contratos
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pietra-fina
JWT_SECRET=tu_clave_secreta_jwt
NODE_ENV=development
```

4. **Iniciar el servidor**
```bash
# Modo desarrollo
npm run dev

# Modo producción
npm start
```

## Estructura del Proyecto
```
backend/
├── config/               # Configuraciones (DB, middlewares)
├── controllers/          # Lógica de los controladores
├── middleware/           # Middlewares personalizados
├── models/              # Modelos de MongoDB
├── routes/              # Rutas de la API
├── utils/               # Utilidades
└── server.js            # Punto de entrada

frontend/                # (Próximamente)
  └── ...

.env                    # Variables de entorno
.gitignore
package.json
README.md
```

## Documentación de la API

### Autenticación

#### Registrar un nuevo usuario
```
POST /api/usuarios
Content-Type: application/json

{
  "nombre": "Nombre del Usuario",
  "email": "usuario@ejemplo.com",
  "password": "contraseña123",
  "rol": "administrativo"
}
```

#### Iniciar sesión
```
POST /api/auth
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña123"
}
```

#### Obtener perfil de usuario
```
GET /api/auth
Authorization: Bearer [token]
```

### Modelos de Datos

#### Usuario
```javascript
{
  "_id": "507f1f77bcf86cd799439011",
  "nombre": "Nombre del Usuario",
  "email": "usuario@ejemplo.com",
  "rol": "administrativo" | "operativo" | "admin",
  "activo": true,
  "fechaCreacion": "2023-11-14T00:00:00.000Z"
}
```

#### Licitación
```javascript
{
  "_id": "507f1f77bcf86cd799439012",
  "nombre": "Proyecto Ejemplo",
  "cliente": "Vidanta",
  "ubicacion": "Nuevo Vallarta",
  "contrato": {
    "numero": "CTO-2023-001",
    "archivos": ["url-archivo1.pdf", "url-archivo2.pdf"],
    "monto": 1000000,
    "anticipo": 300000,
    "fechaInicio": "2023-01-01T00:00:00.000Z",
    "fechaTermino": "2023-12-31T00:00:00.000Z"
  },
  "responsableOperativo": "507f1f77bcf86cd799439011",
  "responsableAdmin": "507f1f77bcf86cd799439011",
  "estado": "activa",
  "fechaCreacion": "2023-11-14T00:00:00.000Z"
}
```

## Despliegue

1. **Preparar entorno de producción**
```bash
# Instalar solo dependencias de producción
npm install --production

# Configurar variables de entorno en el servidor
# MONGO_URI, JWT_SECRET, etc.
```

2. **Usar PM2 para gestión de procesos**
```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar aplicación
pm2 start server.js --name "pietra-fina-api"

# Configurar inicio automático
pm2 startup
pm2 save
```

## Equipo
- **Desarrollo**: [Tu Nombre]
- **Diseño**: [Diseñador]
- **Product Owner**: Karla (Administrativo)
- **Usuario Clave**: Nicolás (Operativo)

---
**Última Actualización**: 14 de Noviembre de 2025
