export type ResultadoPaginado<T> = {
  items: T[];
  paginacion: {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
  };
};

export function crearResultadoPaginado<T>(
  items: T[],
  total: number,
  pagina: number,
  limite: number,
): ResultadoPaginado<T> {
  return {
    items,
    paginacion: {
      pagina,
      limite,
      total,
      totalPaginas: Math.ceil(total / limite),
    },
  };
}
