// Errores de dominio. Los lanzan los casos de uso; shared/http/mapear-error.js los traduce a HTTP.

export class ErrorDominio extends Error {
  constructor(tipo, mensaje) {
    super(mensaje);
    this.name = new.target.name;
    this.tipo = tipo;
  }
}

export class ErrorValidacion extends ErrorDominio {
  constructor(mensaje = 'Los datos enviados no son válidos.') {
    super('validacion', mensaje);
  }
}

export class ErrorNoAutenticado extends ErrorDominio {
  constructor(mensaje = 'Debes iniciar sesión.') {
    super('no_autenticado', mensaje);
  }
}

export class ErrorNoEncontrado extends ErrorDominio {
  constructor(mensaje = 'Recurso no encontrado.') {
    super('no_encontrado', mensaje);
  }
}

export class ErrorMetodoNoPermitido extends ErrorDominio {
  constructor(permitidos, mensaje = 'Método no permitido en esta ruta.') {
    super('metodo_no_permitido', mensaje);
    this.permitidos = permitidos;
  }
}

export class ErrorConflicto extends ErrorDominio {
  constructor(mensaje = 'El recurso ya existe.') {
    super('conflicto', mensaje);
  }
}

export class ErrorBloqueado extends ErrorDominio {
  constructor(mensaje = 'Demasiados intentos. Intenta más tarde.') {
    super('bloqueado', mensaje);
  }
}
