const mapErrorType = (status) => {
  if (status === 400) {
    return {
      type: "Solicitud inválida",
      meaning: "Los datos enviados no cumplen con las validaciones."
    };
  }

  if (status === 401) {
    return {
      type: "No autorizado",
      meaning: "Las credenciales no son correctas o la sesión no es válida."
    };
  }

  if (status === 404) {
    return {
      type: "No encontrado",
      meaning: "El recurso solicitado no existe o ya fue eliminado."
    };
  }

  if (status === 409) {
    return {
      type: "Conflicto",
      meaning: "El recurso ya existe o entra en conflicto con otro dato."
    };
  }

  if (status >= 500) {
    return {
      type: "Error interno del servidor",
      meaning: "Ocurrió un fallo inesperado en el servidor. Intenta nuevamente."
    };
  }

  return {
    type: "Error inesperado",
    meaning: "No se pudo completar la operación por una condición no prevista."
  };
};

export const formatApiError = (status, backendMessage, fallbackDetail) => {
  const { type } = mapErrorType(status);
  const detail = backendMessage || fallbackDetail || "Sin detalle adicional.";

  if (status === 409) {
    return `Error 409: ${detail}`;
  }

  return `Error ${status} (${type}): ${detail}`;
};

export const formatNetworkError = (fallbackDetail) => {
  const detail = fallbackDetail || "No se pudo establecer conexión con el servidor.";
  return `Error de red: ${detail}`;
};

export const formatLocalValidationError = (message) => `Error 400: ${message}`;
