export type MenuRutaNode = {
  idmenu: number;
  titulo: string;
  path: string | null;
  icono: string | null;
  orden: number;
  codigo_vista: string | null;
  children: MenuRutaNode[];
};
