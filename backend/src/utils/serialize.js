/** Quita el hash de contraseña antes de enviar un usuario al cliente */
export function publicUser(user) {
  if (!user) return user;
  const { passwordHash, ...rest } = user;
  return rest;
}
