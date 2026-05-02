const API_URL = 'http://localhost:3000/api';

async function register(email: string, password: string, name: string) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function refreshToken(token: string) {
  const response = await fetch(`${API_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: token }),
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function getMe(accessToken: string) {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function logout(accessToken: string) {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function getAllPosts() {
  const response = await fetch(`${API_URL}/posts`);
  return response.json() as Promise<Record<string, unknown>>;
}

async function getPostById(postId: string) {
  const response = await fetch(`${API_URL}/posts/${postId}`);
  return response.json() as Promise<Record<string, unknown>>;
}

async function createPost(accessToken: string, postData: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(postData),
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function updatePost(accessToken: string, postId: string, postData: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/posts/${postId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(postData),
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function deletePost(accessToken: string, postId: string) {
  const response = await fetch(`${API_URL}/posts/${postId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  return response.json() as Promise<Record<string, unknown>>;
}

async function ejemploCompleto() {
  const registerResult = await register(
    'usuario@ejemplo.com',
    'password123',
    'Juan Pérez'
  );
  console.log('Register:', registerResult);

  const loginResult = await login('usuario@ejemplo.com', 'password123');
  console.log('Login:', loginResult);

  const data = loginResult['data'] as Record<string, string>;
  const { accessToken, refreshToken: refreshTokenValue } = data;

  const meResult = await getMe(accessToken);
  console.log('Me:', meResult);

  const newPost = await createPost(accessToken, {
    title: 'Mi primera tarea',
    description: 'Descripción de la tarea',
    status: 'pendiente',
  });
  console.log('Post creado:', newPost);

  const posts = await getAllPosts();
  console.log('Todos los posts:', posts);

  const postData = newPost['data'] as Record<string, string>;
  const updatedPost = await updatePost(accessToken, postData['_id'], {
    status: 'en progreso',
  });
  console.log('Post actualizado:', updatedPost);

  const newTokens = await refreshToken(refreshTokenValue);
  console.log('Tokens renovados:', newTokens);

  await logout(accessToken);
  console.log('Logout exitoso');
}
