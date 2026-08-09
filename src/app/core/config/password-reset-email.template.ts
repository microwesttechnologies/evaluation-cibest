/**
 * Plantilla sugerida para Firebase Console → Authentication → Templates → Restablecimiento de contraseña.
 * Idioma: Español.
 *
 * Remitente: Manager Task
 * Asunto: Restablece tu acceso a Manager Task
 *
 * Cuerpo (copiar tal cual):
 */
export const PASSWORD_RESET_EMAIL_TEMPLATE = `
Hola,

Recibimos una solicitud para restablecer la contraseña de tu cuenta en Manager Task asociada a %EMAIL%.

Para crear una nueva contraseña, abre este enlace seguro:
%LINK%

El enlace caduca por seguridad. Si no pediste este cambio, ignora este correo y tu cuenta seguirá igual.

Gracias por confiar en nosotros,
El equipo de Manager Task
`.trim();

export const PASSWORD_RESET_EMAIL_SUBJECT =
  'Restablece tu acceso a Manager Task';
