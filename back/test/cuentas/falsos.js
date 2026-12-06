// Dobles en memoria para probar el módulo cuentas sin D1, crypto ni Turnstile reales.

export function crearRepositorioUsuariosFalso() {
  const usuarios = new Map(); // id -> usuario
  const sesiones = new Map(); // tokenHash -> { usuarioId, expiraEn }
  const llamadas = [];
  return {
    usuarios,
    sesiones,
    llamadas,
    async buscarPorEmail(email) {
      llamadas.push('buscarPorEmail');
      const u = [...usuarios.values()].find((x) => x.email.toLowerCase() === email.toLowerCase());
      return u ? { ...u } : null;
    },
    async crearUsuario(datos) {
      llamadas.push('crearUsuario');
      if ([...usuarios.values()].some((x) => x.email.toLowerCase() === datos.email.toLowerCase())) return false;
      usuarios.set(datos.id, { ...datos, intentosFallidos: 0, bloqueadoHasta: null });
      return true;
    },
    async actualizarIntentos(id, { intentosFallidos, bloqueadoHasta }) {
      llamadas.push('actualizarIntentos');
      Object.assign(usuarios.get(id), { intentosFallidos, bloqueadoHasta });
    },
    async crearSesion({ tokenHash, usuarioId, expiraEn }) {
      llamadas.push('crearSesion');
      sesiones.set(tokenHash, { usuarioId, expiraEn });
    },
    async buscarUsuarioDeSesion(tokenHash, ahoraIso) {
      const s = sesiones.get(tokenHash);
      if (!s || !(s.expiraEn > ahoraIso)) return null;
      const { id, nombre, email } = usuarios.get(s.usuarioId);
      return { id, nombre, email };
    },
    async borrarSesion(tokenHash) {
      llamadas.push('borrarSesion');
      sesiones.delete(tokenHash);
    },
  };
}

export function crearHasherFalso() {
  let n = 0;
  const hasher = {
    simulaciones: 0,
    verificaciones: 0,
    async derivar(password) {
      n += 1;
      return { hash: `hash(${password},sal${n})`, sal: `sal${n}` };
    },
    async verificar(password, sal, hash) {
      hasher.verificaciones += 1;
      return hash === `hash(${password},${sal})`;
    },
    async simular() {
      hasher.simulaciones += 1;
      return false;
    },
  };
  return hasher;
}

export function crearTokensFalsos() {
  let n = 0;
  return {
    generar: () => `token${++n}`,
    huella: async (token) => `H(${token})`,
    nuevoId: () => `u${++n}`,
  };
}

export function crearRelojFalso(iso = '2026-12-06T10:00:00.000Z') {
  let ahora = new Date(iso);
  return {
    ahora: () => new Date(ahora),
    avanzarMinutos(minutos) { ahora = new Date(ahora.getTime() + minutos * 60_000); },
    avanzarDias(dias) { ahora = new Date(ahora.getTime() + dias * 86_400_000); },
  };
}

export function crearTurnstileFalso(acepta = true) {
  const t = { llamadas: 0, async verificar(token) { t.llamadas += 1; return acepta && token === 'ok'; } };
  return t;
}
