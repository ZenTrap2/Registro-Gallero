# Seguimiento entre versiones

Base 1.x en 7ee8775. La interfaz compartida mantiene el comportamiento existente. Las pruebas parciales no certifican la equivalencia completa.

| ID | Función 1.x | Estado 2.0 | Próxima comprobación |
|---|---|---|---|
| RG-001 | Interfaz React | Reutilizada, estrés web en 19 tamaños | Comparar capturas en equipos reales |
| RG-002 | Búsqueda y filtros | Rust con normalización española en TS, 13 consultas equivalentes | Reducir coste inicial del índice |
| RG-002 | Árbol y validación | Detección de ciclos en Rust, árbol y edición en React | Ampliar pruebas de ancestros manuales |
| RG-003 | Animales, granjas y salud en IndexedDB | Web conserva IndexedDB, SQLite aislado para animales | Integrar granjas, eventos, ajustes y migración reversible |
| RG-004 | Electron y Capacitor | Se conservan los empaquetadores antiguos | Crear y probar Tauri en Windows y Android |
| RG-005 | Fotos y adjuntos | Almacenamiento 1.x reutilizado | Migrar referencias y verificar archivos |
| RG-006 | Duplicados e intercambio CSV y JSON | TypeScript reutilizado | Comparar decisiones de importación en Rust |
| RG-007 | PDF y reportes | Motor anterior | Comparar documentos exportados |
| RG-008 | Categorías, PIN y recuperación | Motor anterior | Probar migración de configuración y acceso |

| RG-009 | Navegación, filtros y formulario originales | Interfaz reorganizada en rust-v2 con las mismas funciones | Ajuste visual exclusivo de 2.0 por indicación del usuario |

Los cambios arquitectónicos RG-002 a RG-004 son exclusivos de 2.0. No hay correcciones funcionales pendientes de portar a main en este corte.
