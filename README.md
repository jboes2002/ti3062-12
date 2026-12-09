# Proyecto Integrador TI3062 — Seguridad en Infraestructura Cloud y Redes (Lista N° 12)

Sistema Web de Gestión, Planificación y Generación Dinámica de Documentación Técnica para la Evaluación 4 de la asignatura **TI3062** (INACAP Sede La Serena).

- **Autor:** Jason Santiagos (N° de Lista: 12)
- **Docente:** Daniel Ruz Moreno
- **Sistema Web Publicado (Cloudflare Pages):** https://ti3062-12.pages.dev
- **Aplicación Dinámica del Caso (AWS EC2 `web-12`):** http://50.17.224.223

## Arquitectura y Funcionalidades

1. **Panel de Resumen Ejecutivo:** Calcula automáticamente el porcentaje de avance, tareas por rol/estado, controles NIST SP 800-53 Rev. 5 implementados, pruebas técnicas aprobadas y riesgos residuales.
2. **Módulos Editables en Vivo:** Planificación (hitos y tareas), problemática y requerimientos (`RF`/`RNF`), comparativa multicloud, controles NIST por capas, bitácora con carga de capturas de evidencia, pruebas `P1` a `P8`, hallazgos, análisis CIA, riesgos residuales, Gobierno TI y acciones de mejora.
3. **Persistencia e Intercambio JSON:** Almacenamiento automático en `localStorage` y botones para exportar e importar el proyecto completo desde `/data/proyecto-12.json`.
4. **Generador Dinámico de PDF:** Construye al vuelo el informe técnico completo (Secciones 0 a 7) reflejando cualquier modificación realizada en la interfaz.

## Instrucciones de Uso

1. Acceder a `https://ti3062-12.pages.dev` (el sistema precarga automáticamente los datos desde `/data/proyecto-12.json`).
2. Navegar por las pestañas `0` a `7` para revisar o editar registros y adjuntar las capturas de pantalla en las secciones **5. Implementación & Evidencias** y **6. Pruebas & Hallazgos**.
3. Usar **Exportar JSON** para guardar una copia actualizada en `/data/proyecto-12.json`.
4. Presionar **Generar PDF Técnico** en la barra superior para descargar el documento oficial listo para entrega.
