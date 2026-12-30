const MESSAGES: Record<string, string> = {
  invalid_credentials: "El correo o la contraseña no son correctos.",
  email_not_confirmed: "Aún no has verificado tu correo.",
  email_exists: "Ya hay una cuenta con ese correo. Inicia sesión.",
  user_already_exists: "Ya hay una cuenta con ese correo. Inicia sesión.",
  email_address_invalid: "La dirección de correo no es válida.",
  email_address_not_authorized:
    "Ahora mismo no podemos enviar correos a esa dirección. Contacta con soporte.",
  weak_password: "La contraseña es demasiado débil. Prueba con otra más larga.",
  signup_disabled: "El registro está cerrado en este momento.",
  over_email_send_rate_limit:
    "Se han enviado demasiados correos. Espera un rato y vuelve a intentarlo.",
  over_request_rate_limit:
    "Demasiados intentos seguidos. Espera un momento y vuelve a intentarlo.",
};

/** Error de Supabase Auth en español; los que no conocemos, con uno general. */
export function authErrorMessage(code: string | undefined): string {
  return (
    (code && MESSAGES[code]) ||
    "No se ha podido completar. Vuelve a intentarlo en unos minutos."
  );
}
