// ============================================================
// api.ts — capa de conexión con el backend (Spring Boot)
// ------------------------------------------------------------
// Centraliza TODO lo que habla con el backend:
//   - URL base del backend
//   - login y registro contra /api/auth/**
//   - guardado del token JWT y de los datos de sesión
//   - header Authorization para las rutas protegidas
//   - helper apiFetch() para llamar endpoints protegidos
//
// La URL base se puede sobreescribir con una variable de entorno de
// Vite (crea un archivo .env en la raíz del proyecto):
//   VITE_API_URL=http://localhost:4040
// Si no existe, usa http://localhost:4040 (puerto del backend).
// ============================================================

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4040";

const CLAVE_TOKEN = "biblioteca_token";
const CLAVE_SESION = "biblioteca_sesion";

// Forma de la respuesta de /api/auth/login y /api/auth/register.
// Coincide con AuthResponse del backend.
export interface Sesion {
  token: string;
  nombre: string;
  correo: string;
  roles: string[];
}

// ------------------------------------------------------------
// Almacenamiento del token y la sesión (localStorage)
// ------------------------------------------------------------

function guardarSesion(sesion: Sesion): Sesion {
  try {
    localStorage.setItem(CLAVE_TOKEN, sesion.token);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  } catch {
    /* el navegador bloquea localStorage: la sesión no persiste */
  }
  return sesion;
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function getSesion(): Sesion | null {
  try {
    const crudo = localStorage.getItem(CLAVE_SESION);
    return crudo ? (JSON.parse(crudo) as Sesion) : null;
  } catch {
    return null;
  }
}

export function cerrarSesion(): void {
  try {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    /* nada que borrar */
  }
}

// ¿Hay un token guardado? (no comprueba si expiró; eso lo decide el
// backend al devolver 401/403 en una ruta protegida.)
export function haySesion(): boolean {
  return getToken() !== null;
}

// ¿La sesión actual tiene rol de administrador?
export function esAdmin(): boolean {
  const sesion = getSesion();
  return !!sesion && sesion.roles.includes("ROLE_ADMIN");
}

// Header Authorization para peticiones protegidas.
// Úsalo así:  headers: { ...authHeader(), "Content-Type": "application/json" }
export function authHeader(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ------------------------------------------------------------
// Autenticación
// ------------------------------------------------------------

async function peticionAuth(
  ruta: "login" | "register",
  cuerpo: unknown
): Promise<Sesion> {
  const resp = await fetch(`${API_URL}/api/auth/${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });

  if (!resp.ok) {
    // El backend devuelve algo como { "error": "Correo o contraseña incorrectos" }
    let mensaje = "No se pudo completar la solicitud.";
    try {
      const data = await resp.json();
      mensaje = data.error ?? data.message ?? mensaje;
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    throw new Error(mensaje);
  }

  const sesion = (await resp.json()) as Sesion;
  return guardarSesion(sesion);
}

// Inicia sesión. Lanza Error con el mensaje del backend si falla.
export function login(correo: string, password: string): Promise<Sesion> {
  return peticionAuth("login", { correo, password });
}

// Registra un nuevo cliente (rol ROLE_CLIENTE). Lanza Error si falla.
export function registrar(datos: {
  nombre: string;
  correo: string;
  rut: string;
  password: string;
}): Promise<Sesion> {
  return peticionAuth("register", datos);
}

// ------------------------------------------------------------
// Helper para endpoints protegidos (ej. crear/editar/borrar productos)
// ------------------------------------------------------------
// Agrega automáticamente la URL base y el header Authorization.
//   await apiFetch("/api/productos", { method: "POST", body: JSON.stringify(p) })
export async function apiFetch(ruta: string, opciones: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...authHeader(),
    ...(opciones.headers as Record<string, string> | undefined),
  };
  return fetch(`${API_URL}${ruta}`, { ...opciones, headers });
}
