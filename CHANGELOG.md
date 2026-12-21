# Registro de cambios

## 2026-12-21 · Interfaz en rust-v2

- RG-009 · Secciones de navegación agrupadas, textos de pantalla más directos, botones de importación y exportación con texto en móvil, recuento de resultados y filtros activos, y formulario dividido por temas. Conserva todos los campos y acciones. Alcance acordado para 2.0.

## 2026-12-21 · 2.0.0-alpha.1 · rama rust-v2

- RG-001 · Referencia 1.x fijada en 7ee8775, sin cambios en main ni en el sitio publicado. Comparación reproducible con esa revisión.
- RG-002 · Filtros e identificación de ciclos en Rust y WASM. Verificados con 10.000 animales y prueba nativa con cadenas de 50.000. Se mantiene el respaldo TypeScript.
- RG-003 · Prototipo SQLite para animales. Inserción transaccional, consulta por ID, conservación de campos adicionales y prueba de reapertura. Integración pendiente.
- RG-004 · Carga local de WASM con MIME y política de escritorio. Arranque probado en Chromium con y sin el módulo. Pendiente en dispositivos nativos.

Para cada cambio futuro, añadir fecha, ID, rama afectada, verificación y tarea correspondiente en PARITY.md. Registrar las mediciones reproducibles en BENCHMARKS.md.
