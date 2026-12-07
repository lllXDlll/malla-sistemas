// Respaldo del avance en Mi avance (HU08). textoInformeImportacion es pura; crearVistaRespaldo solo toca
// el DOM de avance.html: descarga el archivo y lee el que elige el usuario. Las reglas están en dominio/respaldo.js.

export const NOMBRE_ARCHIVO = 'avance-malla.json';

// "Se importó 1 curso. Se ignoraron: XX-999. Quedaron pendientes: IS-281"
export function textoInformeImportacion({ importados, ignorados = [], pendientes = [] }) {
  const partes = [importados === 1 ? 'Se importó 1 curso' : `Se importaron ${importados} cursos`];
  if (ignorados.length > 0) partes.push(`Se ignoraron: ${ignorados.join(', ')}`);
  if (pendientes.length > 0) partes.push(`Quedaron pendientes: ${pendientes.join(', ')}`);
  return partes.join('. ');
}

// alExportar(): devuelve el objeto del respaldo. alImportar(datos): recibe el JSON leído (undefined si el
// archivo no es JSON) y devuelve una promesa; la vista se deshabilita mientras tanto.
export function crearVistaRespaldo({ documento = document, ventana = window, alExportar, alImportar }) {
  const $ = (id) => documento.getElementById(id);
  const seccion = $('respaldo');
  const exportar = $('btn-exportar');
  const importar = $('btn-importar');
  const archivo = $('archivo-importar');

  function mensaje(id, texto) {
    const region = $(id);
    region.hidden = !texto;
    region.querySelector('[data-texto]').textContent = texto ?? '';
  }

  exportar.addEventListener('click', () => {
    const blob = new ventana.Blob([JSON.stringify(alExportar())], { type: 'application/json' });
    const url = ventana.URL.createObjectURL(blob);
    const enlace = documento.createElement('a');
    enlace.href = url;
    enlace.download = NOMBRE_ARCHIVO;
    documento.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    ventana.setTimeout(() => ventana.URL.revokeObjectURL(url), 1000);
  });

  importar.addEventListener('click', () => archivo.click());
  archivo.addEventListener('change', async () => {
    const elegido = archivo.files?.[0];
    archivo.value = ''; // Permite volver a elegir el mismo archivo.
    if (!elegido) return;
    let datos;
    try {
      datos = JSON.parse(await elegido.text());
    } catch {
      datos = undefined;
    }
    mensaje('respaldo-estado', null);
    mensaje('respaldo-error', null);
    exportar.disabled = true;
    importar.disabled = true;
    try {
      await alImportar(datos);
    } finally {
      exportar.disabled = false;
      importar.disabled = false;
    }
  });

  return {
    mostrar() {
      seccion.hidden = false;
    },
    mostrarInforme(texto) {
      mensaje('respaldo-error', null);
      mensaje('respaldo-estado', texto);
    },
    mostrarError(texto) {
      mensaje('respaldo-estado', null);
      mensaje('respaldo-error', texto);
    },
  };
}
