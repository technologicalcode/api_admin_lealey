export type SkuTablaItem = {
  numero: number;
  idsku: number;
  sku: string;
  idmodelo: number;
  modelo: string;
  idtalla: number;
  talla: string;
  idtela: number;
  tela: string;
  idestampado: number | null;
  estampado: string | null;
  idcategoria: number;
  categoria: string;
  stock_actual: number;
  stock_minimo: number;
  reponer: boolean;
  activo: boolean;
};
