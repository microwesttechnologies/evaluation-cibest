import { FirebaseError } from 'firebase/app';

const AUTH_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'Ese correo ya tiene una cuenta. Inicia sesión.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/operation-not-allowed':
    'El registro por correo no está activo en Firebase. Activa Email/Password en Authentication.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/user-not-found': 'No encontramos una cuenta con ese correo.',
  'auth/wrong-password': 'Correo o contraseña incorrectos.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  'auth/network-request-failed':
    'Sin conexión con Firebase. Revisa internet del emulador o del dispositivo.',
  'auth/invalid-api-key': 'La API key de Firebase no es válida.',
  'auth/configuration-not-found': 'Falta configurar Authentication en Firebase Console.',
  'auth/requires-recent-login': 'Por seguridad, vuelve a iniciar sesión e inténtalo de nuevo.',
};

export function mapAuthError(
  error: unknown,
  fallback = 'No se pudo completar la operación.'
): string {
  if (error instanceof FirebaseError) {
    return AUTH_MESSAGES[error.code] ?? `${fallback} (${error.code})`;
  }

  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code: string }).code);
    return AUTH_MESSAGES[code] ?? `${fallback} (${code})`;
  }

  return fallback;
}
