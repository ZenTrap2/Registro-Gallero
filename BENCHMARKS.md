# Mediciones del 21 de diciembre de 2026

Linux x86_64, Node 24.22.3, Rust 1.100.1. Datos sintéticos. Ejecutar npm run build y node scripts/compare.mjs con el historial de Git disponible. Se contrastan los identificadores ordenados en 51 consultas de texto sobre 10.000 animales. La primera incluye preparar los datos, con WASM ya cargado. Mediana y percentil 95 corresponden a las 50 restantes. Se excluyen renderizado, lectura en disco y ordenamiento visual.

| Motor | Primera (ms) | Mediana (ms) | P95 (ms) |
|---|---:|---:|---:|
| 1.x 7ee8775 | 56,92 | 1,68 | 3,15 |
| 2.0 WASM | 78,85 | 0,54 | 1,13 |
| 1.x segunda ejecución | 31,45 | 2,08 | 3,79 |
| 2.0 WASM segunda ejecución | 64,94 | 0,94 | 1,76 |

La construcción del índice penaliza la primera búsqueda. Medir el coste de serialización antes de moverlo a un worker. Estas ejecuciones no predicen los tiempos en Android o Windows.

- SQLite local en modo debug, 10.000 filas pequeñas en una transacción en 172 ms. Referencias de fotos sin binarios. Reversión y reapertura comprobadas.
- Chromium con cabeceras de escritorio, 1.630 animales, 4.890 eventos, 48.000 posiciones genealógicas, 2.400 fotos y 19 tamaños. IndexedDB tardó 10.678 ms en escribir y 422 ms en leer. Importación final hasta 1.730 IDs únicos. Esta prueba usa el almacenamiento web.
- Ejecutar node scripts/smoke-core.mjs tras compilar para probar carga normal y fallo de WASM. Quedan pendientes las mediciones nativas de memoria y arranque.
