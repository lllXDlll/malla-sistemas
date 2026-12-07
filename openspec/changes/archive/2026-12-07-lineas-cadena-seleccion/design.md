# Diseño: líneas de la cadena del curso seleccionado

## Context

Ver proposal.md (Why). El estilo de cada línea lo decide una función pura, `estiloArista(arista, consecuencias, enCadena)` en `front/public/js/ui/lineas-svg.js`. Hoy la prioridad es: rojo, verde de habilitado, verde de aprobado, y recién después la cadena (resaltada o atenuada). `enCadena` es `null` sin selección y un `Set` con el curso, sus antecesores y sus dependientes cuando hay uno seleccionado (`main.js`, `seleccionar`). Las tarjetas ya se atenúan bien (`ui/malla.js`): cualquier tarjeta fuera de la cadena lleva `opacity-40`, esté aprobada o no.

## Goals / Non-Goals

**Goals:**
- Que la selección decida primero si una línea está dentro o fuera de la cadena, y que el color de consecuencias se aplique solo dentro.

**Non-Goals:**
- Cambiar qué cursos forman la cadena. Una línea "entre" dos cursos de la cadena sigue resaltándose aunque no pase por el curso seleccionado (por ejemplo, un antecesor que además es prerrequisito directo de un dependiente). La especificación actual lo pide así.
- Cambiar las tarjetas, `main.js`, el móvil (no tiene líneas) o los colores de `css/tema.css`.

## Decisions

**D1. Nuevo orden en `estiloArista`.** Si `enCadena` existe y la arista no tiene sus dos extremos en él, devuelve `atenuado` antes de mirar las consecuencias. Si los tiene, sigue la prioridad de siempre (rojo, habilita, aprobada) y termina en `cadena`. Sin `enCadena` no cambia nada.
- Alternativa descartada: mantener el color de consecuencias fuera de la cadena con menos opacidad (verde tenue). Con 18 o más líneas verdes tenues sobre el gris, la cadena sigue sin destacar, que es justo la queja. El estilo `atenuado` ya existe y es el que usan las líneas sin consecuencias.
- Alternativa descartada: arreglarlo en `main.js`, sin pasar los aprobados mientras hay selección. Mezcla dos responsabilidades y además apagaría el verde de los aprobados dentro de la cadena.

**D2. El orden de dibujo no cambia.** `ENCIMA` ya deja `atenuado` debajo. Con D1, las líneas verdes fuera de la cadena pasan a `atenuado` y quedan debajo de las de la cadena.

## Risks / Trade-offs

- [Mientras hay selección, el rojo real de un desaprobado fuera de la cadena se atenúa] → Es lo mismo que ya pasa con sus tarjetas, y vuelve al cerrar el detalle. La simulación no se ve afectada: sus líneas rojas son dependientes del curso seleccionado y, por lo tanto, están en la cadena.
- [Una prueba existente fija el comportamiento anterior (`aprobada` gana sobre una cadena que no incluye la arista)] → Se reemplaza por la prueba del comportamiento nuevo.

## Migration Plan

Desplegar el front con el procedimiento F (1 archivo). Para volver atrás, se vuelve a subir la versión anterior de `lineas-svg.js`. No hay datos que migrar.
