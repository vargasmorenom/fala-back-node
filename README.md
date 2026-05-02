# Report Tareas React Back

Backend API con arquitectura por capas: Route → Controller → Service → Model.

## Stack

- Node.js + Express
- MongoDB con Mongoose
- JWT (access + refresh token)
- dotenv, helmet, express-rate-limit
- morgan, multer, bcrypt

## Estructura

```
src/
├── app.ts                   # Configuración Express
├── server.ts                # Arranque del servidor
├── config/
├── controllers/            # Manejo req/res
│   ├── auth/
│   └── posts/
├── services/               # Lógica de negocio
│   ├── auth/
│   └── posts/
├── models/                 # Esquemas Mongoose
│   ├── User.ts
│   └── Post.ts
├── routes/                 # Endpoints
│   ├── auth/
│   └── posts/
├── middlewares/
│   ├── validaToken.ts
│   ├── validaAdmin.ts
│   └── errorHandler.ts
└── helpers/
```

## Instalación

```bash
yarn install
```

## Desarrollo

```bash
yarn dev
```

El servidor corre en `http://localhost:3000`

## Rutas

### Auth
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh-token` - Refresh token
- `GET /api/auth/me` - Usuario actual (requiere token)
- `POST /api/auth/logout` - Logout

### Posts
- `GET /api/posts` - Listar todos
- `GET /api/posts/:id` - Obtener por ID
- `POST /api/posts` - Crear (requiere token)
- `PUT /api/posts/:id` - Actualizar (requiere token)
- `DELETE /api/posts/:id` - Eliminar (requiere token + admin)

## Variables de entorno

Ver `.env.example` para configuración# fala-back-node proyecto
