-- Módulo catalogo: plan de estudios (solo lectura desde la API)
CREATE TABLE IF NOT EXISTS cursos (
  codigo           TEXT PRIMARY KEY CHECK (codigo GLOB '[A-Z][A-Z]-[0-9][0-9][0-9]'),
  nombre           TEXT NOT NULL CHECK (length(nombre) > 0),
  creditos         INTEGER NOT NULL CHECK (creditos > 0),
  ht               INTEGER NOT NULL CHECK (ht >= 0),
  hp               INTEGER NOT NULL CHECK (hp >= 0),
  hl               INTEGER NOT NULL CHECK (hl >= 0),
  serie            INTEGER NOT NULL CHECK (serie IN (100, 200, 300, 400, 500)),
  semestre         INTEGER NOT NULL CHECK (semestre BETWEEN 1 AND 10),
  tipo             TEXT NOT NULL CHECK (tipo IN ('general', 'especifico', 'especialidad', 'extracurricular')),
  electivo         INTEGER NOT NULL DEFAULT 0 CHECK (electivo IN (0, 1)),
  no_exonerable    INTEGER NOT NULL DEFAULT 0 CHECK (no_exonerable IN (0, 1)),
  creditos_minimos INTEGER NOT NULL DEFAULT 0 CHECK (creditos_minimos >= 0)
);

CREATE TABLE IF NOT EXISTS prerrequisitos (
  curso    TEXT NOT NULL REFERENCES cursos(codigo),
  requiere TEXT NOT NULL REFERENCES cursos(codigo),
  PRIMARY KEY (curso, requiere),
  CHECK (curso <> requiere)
);

CREATE INDEX IF NOT EXISTS idx_prerrequisitos_requiere ON prerrequisitos(requiere);

CREATE TABLE IF NOT EXISTS requisitos_grado (
  categoria TEXT PRIMARY KEY CHECK (categoria IN ('obligatorias', 'electivas', 'extracurriculares', 'idioma')),
  cantidad  INTEGER NOT NULL CHECK (cantidad > 0),
  creditos  INTEGER NOT NULL CHECK (creditos > 0)
);
