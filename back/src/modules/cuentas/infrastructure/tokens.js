// Token de sesión (32 bytes aleatorios en base64url), su huella SHA-256 en hex e identificadores de usuario.

function aBase64Url(bytes) {
  let texto = '';
  for (const byte of bytes) texto += String.fromCharCode(byte);
  return btoa(texto).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function crearTokens() {
  return {
    generar() {
      return aBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    },
    async huella(token) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
      return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    },
    nuevoId() {
      return crypto.randomUUID();
    },
  };
}
