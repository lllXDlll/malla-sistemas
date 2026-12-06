-- Módulo progreso: estado de cada curso marcado por cuenta (docs/03-DATOS.md sección 2).
-- Un curso pendiente no tiene fila.
CREATE TABLE IF NOT EXISTS progreso (
  usuario_id     TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_codigo   TEXT NOT NULL REFERENCES cursos(codigo),
  estado         TEXT NOT NULL CHECK (estado IN ('aprobado', 'desaprobado')),
  actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (usuario_id, curso_codigo)
);
