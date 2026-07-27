# Estructura de base de datos — Almacén Confección Pijamas (TikTok)

## Contexto

Sistema de administración de almacén para una empresa de confección de pijamas
que vende principalmente por TikTok. Fase actual: **control de inventario**
(stock por SKU, entradas/ajustes, ventas). Fuera de alcance por ahora:
múltiples canales de venta y módulo de producción (se agregarán en fases
futuras — dejar la estructura abierta a esos cambios, no cerrarla).

## Reglas de negocio clave

### Composición del SKU
El SKU se arma concatenando el código corto de 5 catálogos distintos, en este
orden:

```
{abreviatura_modelo}-{codigo_tela}-{codigo_talla}-{id_estampado}-{codigo_categoria}
```

Ejemplo: `PE-J-4-1-Z`
- `PE` → abreviatura del modelo (alm_modelos.abreviatura)
- `J` → código de tela (alm_tela.codigo_sku)
- `4` → código de talla (alm_talla.codigo_sku)
- `1` → id del estampado (alm_estampados.idestampado) — **opcional**, la
  prenda puede no llevar estampado
- `Z` → código de categoría (alm_categoria.codigo_sku)

El campo `idestampado` en `alm_sku` debe ser **FK nullable**.

### Actualización de stock (`alm_sku.stock_actual`)
`stock_actual` se recalcula en cada movimiento y en cada venta. Es un campo
derivado/cacheado; la fuente de verdad para auditoría es el historial en
`alm_movimiento` (entradas/ajustes) y `vt_detalle` (salidas por venta).

`alm_movimiento.tipo` tiene dos comportamientos distintos sobre
`stock_actual`:

- **tipo = 1 (entrada):** `cantidad` es la cantidad que se **suma** al stock
  actual. `a_remplazar` no aplica (null).
- **tipo = 2 (ajuste):** representa un conteo físico real del almacén.
  `a_remplazar` es el stock final real contado; `stock_actual` se
  **reemplaza** por ese valor (no se suma). `cantidad` puede usarse para
  guardar la diferencia calculada (stock nuevo − stock anterior) como dato
  informativo del historial.

Una venta (`vt_detalle`) siempre **resta** `cantidad` de `stock_actual`.

### Alertas de reposición
`alm_sku.stock_minimo`: umbral por SKU. Cuando `stock_actual <=
stock_minimo`, el sistema debe poder marcar ese SKU como "reponer pronto".
Cada SKU puede agotarse a un ritmo distinto, por eso el umbral es por fila,
no global.

## Entidades

### alm_categoria
| Campo | Tipo | Restricción |
|---|---|---|
| idcategoria | INT | PK |
| codigo_sku | VARCHAR | usado para armar el SKU |
| abreviatura | VARCHAR | |

### alm_modelos
| Campo | Tipo | Restricción |
|---|---|---|
| idmodelo | INT | PK |
| descripcion | VARCHAR | |
| abreviatura | VARCHAR | usado para armar el SKU |
| idcategoria | INT | FK → alm_categoria.idcategoria |
| precio | DECIMAL | |
| precio_igv | DECIMAL | |

### alm_talla
| Campo | Tipo | Restricción |
|---|---|---|
| idtalla | INT | PK |
| talla | VARCHAR | |
| codigo_sku | VARCHAR | usado para armar el SKU |

### alm_tela
| Campo | Tipo | Restricción |
|---|---|---|
| idtela | INT | PK |
| descripcion | VARCHAR | |
| codigo_sku | VARCHAR | usado para armar el SKU |
| abreviatura | VARCHAR | |

### alm_estampados
| Campo | Tipo | Restricción |
|---|---|---|
| idestampado | INT | PK |
| descripcion | VARCHAR | |
| url_img | VARCHAR | referencia visual del dibujo |

### alm_sku
| Campo | Tipo | Restricción |
|---|---|---|
| idsku | INT | PK |
| idmodelo | INT | FK → alm_modelos.idmodelo |
| idtalla | INT | FK → alm_talla.idtalla |
| idtela | INT | FK → alm_tela.idtela |
| idestampado | INT | FK → alm_estampados.idestampado, **nullable** |
| sku | VARCHAR | único, string final compuesto (ver regla arriba) |
| stock_actual | INT | se actualiza vía alm_movimiento y vt_detalle |
| stock_minimo | INT | umbral de alerta de reposición |
| cat_codigo_sku | VARCHAR | copia del código de categoría, para armar `sku` sin join extra |

### alm_movimiento
| Campo | Tipo | Restricción |
|---|---|---|
| idmovimiento | INT | PK |
| idsku | INT | FK → alm_sku.idsku |
| tipo | INT | 1 = entrada, 2 = ajuste |
| cantidad | INT | ver regla de negocio según tipo |
| fecha | DATETIME | |
| motivo | VARCHAR | texto libre (ej. "ingreso nuevo stock", "corrección conteo") |
| a_remplazar | INT | nullable — solo aplica cuando tipo = ajuste |

### cliente
| Campo | Tipo | Restricción |
|---|---|---|
| idcliente | INT | PK |
| num_doc | VARCHAR | |
| nombre | VARCHAR | |
| apellido | VARCHAR | |
| direccion | VARCHAR | |
| id_ubigeo | INT | FK → ubigeo.id_ubigeo |

### ubigeo
| Campo | Tipo | Restricción |
|---|---|---|
| id_ubigeo | INT | PK |
| id_dtto | INT | FK → distrito.id_dtto |
| id_prov | INT | FK → provincia.id_prov |
| id_dpto | INT | FK → departamento.id_dpto |

### distrito
| Campo | Tipo | Restricción |
|---|---|---|
| id_dtto | INT | PK |
| descripcion | VARCHAR | |

### provincia
| Campo | Tipo | Restricción |
|---|---|---|
| id_prov | INT | PK |
| descripcion | VARCHAR | |

### departamento
| Campo | Tipo | Restricción |
|---|---|---|
| id_dpto | INT | PK |
| descripcion | VARCHAR | |

### empresa
| Campo | Tipo | Restricción |
|---|---|---|
| id_empresa | INT | PK |
| ruc | VARCHAR | |
| razon_social | VARCHAR | |

### venta
| Campo | Tipo | Restricción |
|---|---|---|
| id_venta | INT | PK |
| id_cliente | INT | FK → cliente.idcliente |
| id_empresa | INT | FK → empresa.id_empresa |
| total | DECIMAL | |

### vt_detalle
| Campo | Tipo | Restricción |
|---|---|---|
| iddetalleventa | INT | PK |
| id_venta | INT | FK → venta.id_venta |
| idsku | INT | FK → alm_sku.idsku |
| precio_unit | DECIMAL | |
| precio_unit_igv | DECIMAL | |
| cantidad | INT | resta de alm_sku.stock_actual al registrarse |
| total_detalle | DECIMAL | subtotal de la línea (cantidad × precio_unit) |

## Relaciones (resumen)
- alm_categoria 1—N alm_modelos
- alm_modelos 1—N alm_sku
- alm_talla 1—N alm_sku
- alm_tela 1—N alm_sku
- alm_estampados 1—N alm_sku (opcional)
- alm_sku 1—N alm_movimiento
- alm_sku 1—N vt_detalle
- venta 1—N vt_detalle
- cliente 1—N venta
- empresa 1—N venta
- ubigeo 1—N cliente
- distrito 1—N ubigeo
- provincia 1—N ubigeo
- departamento 1—N ubigeo

## Pendiente para fases futuras (no implementar todavía)
- Tabla `canal_venta` cuando se agreguen canales además de TikTok.
- Módulo de producción (consumo de tela por modelo, órdenes de producción).

## Tarea para Cursor
Generar las entidades/modelos de base de datos (migraciones + ORM, según el
stack del proyecto) a partir de las tablas, tipos, PKs y FKs descritos
arriba, respetando las reglas de negocio de `alm_sku.stock_actual` y
`alm_movimiento.tipo` documentadas en este README.
