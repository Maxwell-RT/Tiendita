// ============================================================
// auth.ts — compatibilidad de sesión de administrador
// ------------------------------------------------------------
// ANTES: aquí vivían un usuario y una clave escritos a mano
// ("admin" / "Gato2026"). Eso NO era seguridad real: cualquiera
// podía leerlos en el navegador.
//
// AHORA: la sesión real la maneja api.ts con el token JWT que
// entrega el backend. Este archivo solo re-exporta esas funciones
// con los nombres que ya usaban otros componentes (admin.tsx),
// para no romper imports existentes.
// ============================================================

export { cerrarSesion, esAdmin } from "./api";
import { haySesion, esAdmin } from "./api";

// true si hay cualquier sesión iniciada (token guardado).
export function haySesionActiva(): boolean {
  return haySesion();
}

// true solo si la sesión es de administrador (rol ROLE_ADMIN).
export function haySesionAdmin(): boolean {
  return esAdmin();
}
