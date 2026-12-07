// Repositorio D1 del módulo cuentas: tablas usuarios y sesiones. Toda consulta usa parámetros enlazados.

const SQL_BUSCAR_POR_EMAIL = `
SELECT id, nombre, email, password_hash, password_salt, intentos_fallidos, bloqueado_hasta
FROM usuarios WHERE email = ?`;

const SQL_CREAR_USUARIO = `
INSERT INTO usuarios (id, nombre, email, password_hash, password_salt) VALUES (?, ?, ?, ?, ?)`;

const SQL_ACTUALIZAR_INTENTOS = 'UPDATE usuarios SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id = ?';

const SQL_CREAR_SESION = 'INSERT INTO sesiones (token_hash, usuario_id, expira_en) VALUES (?, ?, ?)';

const SQL_BUSCAR_SESION = `
SELECT u.id, u.nombre, u.email
FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
WHERE s.token_hash = ? AND s.expira_en > ?`;

const SQL_BORRAR_SESION = 'DELETE FROM sesiones WHERE token_hash = ?';

function filaAUsuario(fila) {
  return {
    id: fila.id,
    nombre: fila.nombre,
    email: fila.email,
    passwordHash: fila.password_hash,
    passwordSalt: fila.password_salt,
    intentosFallidos: fila.intentos_fallidos,
    bloqueadoHasta: fila.bloqueado_hasta,
  };
}

function esCorreoRepetido(error) {
  return /UNIQUE constraint failed: usuarios\.email/i.test(String(error?.message ?? error));
}

export function crearRepositorioUsuariosD1(db) {
  return {
    async buscarPorEmail(email) {
      const fila = await db.prepare(SQL_BUSCAR_POR_EMAIL).bind(email).first();
      return fila ? filaAUsuario(fila) : null;
    },

    // Devuelve false si el correo ya existe (índice único sin distinguir mayúsculas).
    async crearUsuario({ id, nombre, email, passwordHash, passwordSalt }) {
      try {
        await db.prepare(SQL_CREAR_USUARIO).bind(id, nombre, email, passwordHash, passwordSalt).run();
        return true;
      } catch (error) {
        if (esCorreoRepetido(error)) return false;
        throw error;
      }
    },

    async actualizarIntentos(id, { intentosFallidos, bloqueadoHasta }) {
      await db.prepare(SQL_ACTUALIZAR_INTENTOS).bind(intentosFallidos, bloqueadoHasta, id).run();
    },

    async crearSesion({ tokenHash, usuarioId, expiraEn }) {
      await db.prepare(SQL_CREAR_SESION).bind(tokenHash, usuarioId, expiraEn).run();
    },

    // Solo sesiones vigentes: expira_en (ISO 8601 UTC) posterior a ahora.
    async buscarUsuarioDeSesion(tokenHash, ahoraIso) {
      const fila = await db.prepare(SQL_BUSCAR_SESION).bind(tokenHash, ahoraIso).first();
      return fila ? { id: fila.id, nombre: fila.nombre, email: fila.email } : null;
    },

    async borrarSesion(tokenHash) {
      await db.prepare(SQL_BORRAR_SESION).bind(tokenHash).run();
    },
  };
}

// Punto de entrada desde la raíz de composición: el binding DB solo se lee aquí.
export function crearRepositorioDesdeEntorno(env) {
  return crearRepositorioUsuariosD1(env.DB);
}
