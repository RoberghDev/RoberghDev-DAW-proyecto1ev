import React from 'react';
import { Navigate } from 'react-router';
import { useStore } from '../store.jsx';
import { datosDeSesion } from '../sesion.js';
import GestionUsuarios from '../components/GestionUsuarios.jsx';

// PÁGINA DE GESTIÓN DE USUARIOS (/usuarios). SOLO PARA ADMIN
export const title = 'OKIDOKEI · Usuarios';
export const description = 'Administra los usuarios registrados y sus roles.';

export default function Usuarios() {
    const { user } = useStore();
    const sesion = datosDeSesion();

    // SIN SESIÓN: AL LOGIN
    if (!user || !sesion) return <Navigate to="/cuenta" replace state={{ desplazar: 'inicio' }} />;

    // CON SESIÓN PERO SIN SER ADMIN: SE AVISA EN VEZ DE PINTAR LA TABLA
    // (Recordatorio: esto solo decide qué se ve. Quien protege de verdad los datos es el backend.)
    const esAdmin = sesion.rol === 'ADMIN';

    return (
<main>
    <section className="page-hero">
        <div className="wrap">
            <nav className="crumbs" aria-label="Estás aquí"><a href="/">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">Usuarios</span></nav>
            <p className="eyebrow">Panel de administración</p>
            <h1 className="page-title">Usuarios</h1>
            <p className="page-sub">{esAdmin
                ? `Hola, ${user.nombre}. Consulta los usuarios registrados y cambia su rol: usuario, moderador o administrador.`
                : 'Esta sección solo está disponible para administradores.'}</p>
        </div>
        <svg className="page-mark" aria-hidden="true"><use href="#emblem" /></svg>
    </section>

    <section className="section-dark section">
        <div className="wrap">
            {esAdmin
                ? <GestionUsuarios sesion={sesion} />
                : <div className="inc-box"><h2>Acceso restringido</h2><p>No tienes permiso para administrar usuarios.</p></div>}
        </div>
    </section>
</main>
    );
}
