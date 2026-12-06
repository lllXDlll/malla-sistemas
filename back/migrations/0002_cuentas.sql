-- Módulo cuentas: usuarios y sesiones
CREATE TABLE IF NOT EXISTS usuarios (
  id                TEXT PRIMARY KEY,                       -- crypto.randomUUID()
  nombre            TEXT NOT NULL CHECK (length(nombre) BETWEEN 1 AND 100),
  email             TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash     TEXT NOT NULL,                          -- PBKDF2-SHA256, base64
  password_salt     TEXT NOT NULL,                          -- 16 bytes, base64
  intentos_fallidos INTEGER NOT NULL DEFAULT 0,
  bloqueado_hasta   TEXT,                                   -- ISO 8601 UTC o NULL
  creado_en         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sesiones (
  token_hash TEXT PRIMARY KEY,                              -- SHA-256 del token, hex
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_en  TEXT NOT NULL                                  -- ISO 8601 UTC
);

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON sesiones(usuario_id);
