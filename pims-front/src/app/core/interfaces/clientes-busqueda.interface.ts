export interface BusquedaClientesRequest {
  folio?: string;
  nombre?: string;
  apaterno?: string;
  amaterno?: string;
  hospital?: string;
  molecula?: string;
  start?: string;
  limit?: string;
}

export interface BusquedaClientesResponse {
  clientes: any[];
  total: number;
  pagina: number;
  totalPaginas: number;
}