# Spec Delta

## MODIFIED Requirements

### Requirement: Navegación a Mi avance
La barra de navegación de `index.html`, `planificador.html`, `acceso.html` y `avance.html` SHALL incluir los enlaces "Malla", "Planificador" y "Mi avance", en ese orden. La página actual SHALL marcarse con `aria-current="page"`.

#### Scenario: Ir a Mi avance
- **WHEN** el usuario pulsa "Mi avance" en la malla
- **THEN** se abre `avance.html` con "Mi avance" marcado como página actual

#### Scenario: Ir al planificador
- **WHEN** el usuario pulsa "Planificador" en cualquier página
- **THEN** se abre `planificador.html` con "Planificador" marcado como página actual
