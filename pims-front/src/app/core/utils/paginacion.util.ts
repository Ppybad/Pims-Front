export function calcularPaginasVisibles(paginaActual: number, totalPaginas: number): (number | string)[] {
  const paginas: (number | string)[] = [];
  if (totalPaginas <= 7) {
    for (let i = 1; i <= totalPaginas; i++) {
      paginas.push(i);
    }
    return paginas;
  }
  if (paginaActual <= 4) {
    for (let i = 1; i <= 5; i++) {
      paginas.push(i);
    }
    paginas.push('...');
    paginas.push(totalPaginas);
    return paginas;
  }
  if (paginaActual >= totalPaginas - 3) {
    paginas.push(1);
    paginas.push('...');
    for (let i = totalPaginas - 4; i <= totalPaginas; i++) {
      paginas.push(i);
    }
    return paginas;
  }
  paginas.push(1);
  paginas.push('...');
  for (let i = paginaActual - 1; i <= paginaActual + 1; i++) {
    paginas.push(i);
  }
  paginas.push('...');
  paginas.push(totalPaginas);
  return paginas;
}

