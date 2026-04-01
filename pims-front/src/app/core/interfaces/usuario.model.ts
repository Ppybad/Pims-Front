export interface UsuarioForm {
  id?: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string;
  genero: string;
  celular: string;
  telefono: string;
  correoElectronico: string;
  usuario: string;
  puesto: string;
  contrasena?: string;
  habilitado: boolean;
  ruta: string;
}

export interface UsuarioListadoItem {
  idUsuario: number | string;
  nombreCompleto: string;
  usuario: string;
  puesto: string;
  habilitado: boolean;
}

export interface UsuarioBusquedaRequest {
  nombre?: string;
  apaterno?: string;
  amaterno?: string;
  puesto?: string;
  start?: string;
  limit?: string;
}

export interface UsuarioBackendDTO {
  id?: number | string;
  nombre?: string;
  apaterno?: string;
  amaterno?: string;
  paterno?: string;
  materno?: string;
  nacimiento?: string;
  fecha_nac?: string;
  genero?: string;
  sexo?: string;
  celular?: string;
  telefono?: string;
  telefono2?: string;
  tel_cel?: string;
  correo?: string;
  email?: string;
  usuario?: string;
  username?: string;
  puesto?: string;
  password?: string;
  activo?: string | boolean;
  habilitado?: string | boolean;
  ruta?: string;
  calle?: string;
  no_ext?: string;
  no_int?: string;
  estado?: string;
  del_mun?: string;
  colonia?: string;
  codpost?: string;
  pnt_atn?: string;
  pnt_cnt?: string;
  [key: string]: any;
}

