export type MovimientoTablaItem = {
  numero: number;
  idmovimiento: number;
  idsku: number;
  sku: string;
  idusuario: number;
  usuario: string;
  tipo: number;
  tipo_nombre: string;
  cantidad: number;
  fecha: Date;
  motivo: string;
  a_remplazar: number | null;
};
