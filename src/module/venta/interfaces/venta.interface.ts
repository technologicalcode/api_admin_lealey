export type DetalleVentaItem = {
  iddetalleventa: number;
  idsku: number;
  sku: string;
  cantidad: number;
  precio_unit: number;
  precio_unit_igv: number;
  total_detalle: number;
};

export type VentaTablaItem = {
  numero: number;
  id_venta: number;
  fecha: Date;
  id_cliente: number;
  cliente: string;
  id_empresa: number;
  empresa: string;
  idusuario: number;
  usuario: string;
  total: number;
  items: number;
};

export type VentaDetalle = {
  id_venta: number;
  fecha: Date;
  id_cliente: number;
  cliente: string;
  id_empresa: number;
  empresa: string;
  idusuario: number;
  usuario: string;
  total: number;
  detalles: DetalleVentaItem[];
};
