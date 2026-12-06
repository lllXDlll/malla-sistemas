-- Módulo progreso: estado de cada curso por estudiante
CREATE TABLE IF NOT EXISTS progreso (
  usuario_id     TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_codigo   TEXT NOT NULL REFERENCES cursos(codigo),
  estado         TEXT NOT NULL CHECK (estado IN ('aprobado', 'desaprobado')),
  actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (usuario_id, curso_codigo)
);
