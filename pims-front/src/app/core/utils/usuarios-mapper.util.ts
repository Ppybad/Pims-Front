import { UsuarioBackendDTO, UsuarioForm, UsuarioListadoItem } from '../interfaces/usuario.model';

export function mapRespuestaUsuariosToListado(data: any): UsuarioListadoItem[] {
  if (data && Array.isArray(data.records)) {
    return data.records.map(mapItemToListado);
  }
  if (data && Array.isArray(data.usuarios)) {
    return data.usuarios.map(mapItemToListado);
  }
  if (Array.isArray(data)) {
    return data.map(mapItemToListado);
  }
  return [];
}

function mapItemToListado(usuario: any): UsuarioListadoItem {
  const nombreCompletoDirecto = (usuario.nombreCompleto || '').trim();
  const nombreCompuesto = `${usuario.nombre || ''} ${usuario.apaterno || usuario.paterno || ''} ${usuario.amaterno || usuario.materno || ''}`.trim();
  return {
    idUsuario: usuario.idUsuario ?? usuario.id ?? '',
    nombreCompleto: nombreCompletoDirecto || nombreCompuesto,
    usuario: usuario.usuario || usuario.username || '',
    puesto: usuario.puesto || usuario.rol || '',
    habilitado: usuario.habilitado === 'true' || usuario.habilitado === true || usuario.activo === 'true' || usuario.activo === true
  };
}

export function mapUsuarioBackendToForm(dto: UsuarioBackendDTO): UsuarioForm {
  const idValue = dto.id ?? dto['idUsuario'];
  const activoValue = dto.activo ?? dto.habilitado;
  let habilitado = true;
  if (typeof activoValue === 'string') {
    habilitado = activoValue === 'true' || activoValue === '1';
  } else if (typeof activoValue === 'boolean') {
    habilitado = activoValue;
  }
  return {
    id: typeof idValue === 'string' ? parseInt(idValue, 10) : idValue,
    nombres: dto.nombre || '',
    apellidoPaterno: dto.apaterno || dto.paterno || '',
    apellidoMaterno: dto.amaterno || dto.materno || '',
    fechaNacimiento: dto.fecha_nac || dto.nacimiento || '',
    genero: dto.sexo || dto.genero || '',
    celular: dto.celular || '',
    telefono: dto.telefono || dto.telefono2 || '',
    correoElectronico: dto.email || dto.correo || '',
    usuario: dto.username || dto.usuario || '',
    puesto: dto.puesto || '',
    contrasena: dto.password,
    habilitado,
    ruta: dto.ruta || ''
  };
}

export function mapUsuarioFormToBackend(form: UsuarioForm, id?: number): UsuarioBackendDTO {
  const idFinal = id ?? form.id;
  const activo = form.habilitado ? 'true' : 'false';
  return {
    id: idFinal,
    nombre: form.nombres,
    apaterno: form.apellidoPaterno,
    amaterno: form.apellidoMaterno,
    username: form.usuario,
    usuario: form.usuario,
    password: form.contrasena,
    fecha_nac: form.fechaNacimiento,
    sexo: form.genero,
    telefono: form.telefono || form.celular,
    tel_cel: form.celular || form.telefono,
    email: form.correoElectronico,
    puesto: form.puesto,
    ruta: form.ruta,
    activo,
    habilitado: activo
  };
}
