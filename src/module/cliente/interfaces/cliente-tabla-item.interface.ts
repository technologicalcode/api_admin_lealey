export type ClienteTablaItem = {
  numero: number;
  idcliente: number;
  num_doc: string;
  nombre: string;
  apellido: string;
  nombre_completo: string;
  direccion: string;
  id_ubigeo: number;
  departamento: string;
  provincia: string;
  distrito: string;
  activo: boolean;
};

export type ClienteDetalle = Omit<ClienteTablaItem, 'numero'>;
