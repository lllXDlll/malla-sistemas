// Respuestas JSON de la API (docs/04-API.md).

const TIPO_JSON = 'application/json; charset=utf-8';

export function json(datos, status = 200, cabeceras = {}) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': TIPO_JSON, ...cabeceras },
  });
}

export function sinContenido(cabeceras = {}) {
  return new Response(null, { status: 204, headers: cabeceras });
}

export function errorJson(status, codigo, mensaje, cabeceras = {}) {
  return json({ error: { codigo, mensaje } }, status, cabeceras);
}
