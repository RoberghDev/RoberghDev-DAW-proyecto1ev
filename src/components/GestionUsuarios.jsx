import React, { useEffect, useState } from 'react';
import { aviso } from '../store/ui.js';
import { fechaCorta, referenciaCorta } from '../incidencias.js';
import { ROLES_USUARIO, textoRol } from '../usuarios.js';
import { cambiarRolUsuario, verTodosLosUsuarios } from '../../services/api.js';

// VISTA DE GESTIÓN DE USUARIOS (SOLO ADMIN): TABLA CON TODOS LOS USUARIOS
// Lo único que se puede cambiar es el rol (desplegable). El resto es de solo lectura
// Props:
// - sesion: { token, id, rol } de quien ha iniciado sesión
export default function GestionUsuarios({ sesion }) {
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    // ID DEL USUARIO QUE SE ESTÁ GUARDANDO (PARA DESACTIVAR SU FILA MIENTRAS TANTO)
    const [guardando, setGuardando] = useState(null);
    // FILTROS: TEXTO DE BÚSQUEDA Y ROL ('' = TODOS)
    const [busqueda, setBusqueda] = useState('');
    const [filtroRol, setFiltroRol] = useState('');

    useEffect(() => {
        let activo = true;
        verTodosLosUsuarios(sesion.token)
            .then((datos) => { if (activo) setUsuarios(datos); })
            .catch((errorCarga) => { if (activo) setError(errorCarga.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, [sesion.token]);

    // GUARDA EL NUEVO ROL Y, SI SALE BIEN, SUSTITUYE ESA FILA POR LA QUE DEVUELVE EL BACKEND
    // Si falla (o se cancela), el estado no se toca y el desplegable vuelve solo a su valor anterior
    async function cambiarRol(usuario, rol) {
        if (rol === usuario.rol) return;
        // DAR O QUITAR PERMISOS DE ADMINISTRADOR ES DELICADO: SE PIDE CONFIRMACIÓN
        if ((rol === 'ADMIN' || usuario.rol === 'ADMIN')
            && !window.confirm(`¿Cambiar a ${usuario.nombreUsuario} de «${textoRol(usuario.rol)}» a «${textoRol(rol)}»?`)) return;

        setGuardando(usuario._id);
        try {
            const actualizado = await cambiarRolUsuario(sesion.token, usuario._id, rol);
            setUsuarios((anteriores) => anteriores.map((otro) => otro._id === actualizado._id ? actualizado : otro));
            aviso(`${usuario.nombreUsuario} ahora es ${textoRol(rol).toLowerCase()}`);
        } catch (errorGuardado) {
            aviso(errorGuardado.message);
        } finally {
            setGuardando(null);
        }
    }

    const texto = busqueda.trim().toLowerCase();
    const visibles = usuarios
        .filter((usuario) => !filtroRol || usuario.rol === filtroRol)
        .filter((usuario) => !texto
            || usuario.nombreUsuario?.toLowerCase().includes(texto)
            || usuario.email?.toLowerCase().includes(texto)
            || String(usuario._id).toLowerCase().includes(texto.replace('#', '')))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // CUÁNTOS HAY DE CADA ROL, PARA EL RESUMEN DE ARRIBA
    const cuenta = (valor) => usuarios.filter((usuario) => usuario.rol === valor).length;

    let contenido;
    if (cargando) contenido = <p className="inc-aviso">Cargando usuarios…</p>;
    else if (error) contenido = <p className="inc-aviso inc-error" role="alert">{error}</p>;
    else if (visibles.length === 0) contenido = <p className="inc-aviso">{usuarios.length === 0 ? 'No hay usuarios registrados' : 'Ningún usuario coincide con el filtro'}</p>;
    else contenido = (
        <div className="inc-tabla-wrap">
            <table className="inc-tabla">
                <thead>
                    <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Nombre</th>
                        <th scope="col">Correo</th>
                        <th scope="col">Teléfono</th>
                        <th scope="col">Alta</th>
                        <th scope="col">Rol</th>
                    </tr>
                </thead>
                <tbody>
                    {visibles.map((usuario) => (
                        <FilaUsuario
                            key={usuario._id}
                            usuario={usuario}
                            esYo={String(usuario._id) === String(sesion.id)}
                            ocupada={guardando === usuario._id}
                            alCambiarRol={(rol) => cambiarRol(usuario, rol)}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="inc-box">
            <h2>Usuarios</h2>
            {!cargando && !error && usuarios.length > 0 && (
                <p>{`${usuarios.length} en total · ${cuenta('ADMIN')} administradores · ${cuenta('MOD')} moderadores · ${cuenta('USER')} usuarios.`}</p>
            )}

            {!cargando && !error && usuarios.length > 0 && (
                <div className="usr-filtros">
                    <div className="field">
                        <label htmlFor="usrBuscar">Buscar</label>
                        <input className="input" id="usrBuscar" type="search" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Nombre, correo o ID" autoComplete="off" />
                    </div>
                    <div className="field">
                        <label htmlFor="usrFiltroRol">Rol</label>
                        <select className="select" id="usrFiltroRol" value={filtroRol} onChange={(evento) => setFiltroRol(evento.target.value)}>
                            <option value="">Todos</option>
                            {ROLES_USUARIO.map((rol) => <option key={rol.valor} value={rol.valor}>{rol.texto}</option>)}
                        </select>
                    </div>
                </div>
            )}

            {contenido}
        </div>
    );
}

// UNA FILA DE LA TABLA. Solo pinta y avisa: no llama a la API ni guarda estado
function FilaUsuario({ usuario, esYo, ocupada, alCambiarRol }) {
    return (
        <tr aria-busy={ocupada}>
            <td className="inc-ref" title={usuario._id}>{referenciaCorta(usuario._id)}</td>
            <td>{usuario.nombreUsuario}{esYo && <> <span className="inc-tu">(tú)</span></>}</td>
            <td>{usuario.email}</td>
            <td>{usuario.numTlf || '—'}</td>
            <td>{fechaCorta(usuario.createdAt)}</td>
            <td>
                {/* UN ADMIN NO PUEDE CAMBIARSE SU PROPIO ROL: ASÍ NO SE QUEDA SIN ACCESO A ESTE PANEL */}
                <label className="sr-only" htmlFor={`rol-${usuario._id}`}>Rol de {usuario.nombreUsuario}</label>
                <select
                    className="select inc-select"
                    id={`rol-${usuario._id}`}
                    data-rol={usuario.rol}
                    value={usuario.rol}
                    disabled={ocupada || esYo}
                    title={esYo ? 'No puedes cambiar tu propio rol' : undefined}
                    onChange={(evento) => alCambiarRol(evento.target.value)}
                >
                    {ROLES_USUARIO.map((rol) => <option key={rol.valor} value={rol.valor}>{rol.texto}</option>)}
                </select>
            </td>
        </tr>
    );
}
