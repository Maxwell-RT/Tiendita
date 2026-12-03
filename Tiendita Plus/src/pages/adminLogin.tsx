import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Boton from "../components/Boton";
import { login, esAdmin, haySesion, cerrarSesion } from "../data/api";

// Acceso de administrador (ruta /admin/login). Ahora valida contra el
// backend (/api/auth/login) y guarda el token JWT. Solo deja pasar al
// panel si la cuenta tiene rol ROLE_ADMIN.
//
// Credenciales del admin de prueba sembrado por el backend:
//   correo: admin@tuproyecto.cl   contraseña: admin123
function AdminLogin() {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Si ya hay sesión de admin activa, manda directo al panel.
  if (haySesion() && esAdmin()) {
    return <Navigate to="/admin" replace />;
  }

  async function manejarEnvio(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setCargando(true);
    try {
      const sesion = await login(correo.trim(), clave);
      // El login fue correcto, pero si no es admin no debe entrar al panel.
      if (!sesion.roles.includes("ROLE_ADMIN")) {
        cerrarSesion();
        setError("Esta cuenta no tiene permisos de administrador.");
        return;
      }
      navigate("/admin");
    } catch (e) {
      // Mensaje que viene del backend (ej. "Correo o contraseña incorrectos")
      setError(e instanceof Error ? e.message : "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="pantalla-login">
      <div className="panel-login">
        <p className="login-eyebrow">// ACCESO RESTRINGIDO</p>
        <h1>Panel de administración</h1>

        <form onSubmit={manejarEnvio}>
          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input
              type="email"
              id="correo"
              name="correo"
              autoComplete="username"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>
          <div className="campo">
            <label htmlFor="clave">Contraseña</label>
            <input
              type="password"
              id="clave"
              name="clave"
              autoComplete="current-password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              required
            />
          </div>
          <p className="error-login" role="alert">
            {error}
          </p>
          <Boton deshabilitado={cargando}>
            {cargando ? "Ingresando…" : "Ingresar"}
          </Boton>
        </form>

        <Link to="/" className="login-volver">
          ← Volver a la tienda
        </Link>
      </div>
    </div>
  );
}

export default AdminLogin;
