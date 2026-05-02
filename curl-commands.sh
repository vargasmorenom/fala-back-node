# ============================================
# CURL COMMANDS - Report Tareas API
# ============================================

# Base URL
BASE_URL="http://localhost:3000/api"

# ============================================
# AUTH
# ============================================

# 1. Register
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "password123",
    "name": "Juan Pérez"
  }'

# 2. Login
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "password123"
  }'

# 3. Refresh Token
curl -X POST "$BASE_URL/auth/refresh-token" \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "TU_REFRESH_TOKEN_AQUI"
  }'

# 4. Get Me (obtener usuario actual)
curl -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"

# 5. Logout
curl -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"

# ============================================
# POSTS
# ============================================

# 1. Get All Posts
curl -X GET "$BASE_URL/posts"

# 2. Get Post by ID
curl -X GET "$BASE_URL/posts/ID_DEL_POST"

# 3. Create Post
curl -X POST "$BASE_URL/posts" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI" \
  -d '{
    "title": "Mi primera tarea",
    "description": "Descripción de la tarea",
    "status": "pendiente"
  }'

# 4. Update Post
curl -X PUT "$BASE_URL/posts/ID_DEL_POST" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI" \
  -d '{
    "title": "Título actualizado",
    "status": "en progreso"
  }'

# 5. Delete Post (solo admin)
curl -X DELETE "$BASE_URL/posts/ID_DEL_POST" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN_AQUI"

# ============================================
# HEALTH
# ============================================

# Health Check
curl -X GET "http://localhost:3000/health"

# ============================================
# EJEMPLO COMPLETO DE FLUJO
# ============================================

# Paso 1: Register y obtener tokens
RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456","name":"Test User"}')

ACCESS_TOKEN=$(echo $RESPONSE | jq -r '.data.accessToken')
REFRESH_TOKEN=$(echo $RESPONSE | jq -r '.data.refreshToken')

echo "Access Token: $ACCESS_TOKEN"
echo "Refresh Token: $REFRESH_TOKEN"

# Paso 2: Crear post con el token
curl -X POST "$BASE_URL/posts" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"title":"Nueva tarea","status":"pendiente"}'

# Paso 3: Listar posts
curl -X GET "$BASE_URL/posts"

# Paso 4: Refresh token cuando expire
curl -X POST "$BASE_URL/auth/refresh-token" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"