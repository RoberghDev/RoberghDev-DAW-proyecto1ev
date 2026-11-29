// DATOS COMUNES DE LA GESTIÓN DE USUARIOS (SOLO ADMIN)

// ROLES POSIBLES: "valor" ES EL QUE GUARDA EL BACKEND (enum del modelo) Y "texto" EL QUE SE ENSEÑA
export const ROLES_USUARIO = [
    { valor: 'USER', texto: 'Usuario' },
    { valor: 'MOD', texto: 'Moderador' },
    { valor: 'ADMIN', texto: 'Administrador' }
];

export function textoRol(valor) {
    return ROLES_USUARIO.find((rol) => rol.valor === valor)?.texto || valor;
}
