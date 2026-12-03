import { Navigate } from "react-router-dom";
import { haySesion, esAdmin } from "../data/api";

/**
 * RutaProtegida — deja ver una página solo si hay una sesión de
 * ADMINISTRADOR activa (token JWT con rol ROLE_ADMIN); si no,
 * redirige a /admin/login.
 *
 * La sesión real se maneja en src/data/api.ts (token del backend).
 *
 * Uso en App.tsx:
 *   <Route
 *     path="/admin"
 *     element={
 *       <RutaProtegida>
 *         <Admin />
 *       </RutaProtegida>
 *     }
 *   />
 */
function RutaProtegida({ children }: { children: React.ReactNode }) {
  // Sin token -> al login. Con token pero sin rol admin -> también
  // al login (una cuenta de cliente no puede entrar al panel).
  if (!haySesion() || !esAdmin()) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

export default RutaProtegida;
