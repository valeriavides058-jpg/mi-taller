import React, { useState } from 'react';
import Gastos from './modulos/Gastos.jsx';
import Tareas from './modulos/Tareas.jsx';
import Calculadora from './modulos/Calculadora.jsx';
import Inventario from './modulos/Inventario.jsx';
import Ciclos from './modulos/Ciclos.jsx';
import Respaldo from './modulos/Respaldo.jsx';

const secciones = [
  { id: 'gastos', nombre: 'Gastos', icono: '💰', C: Gastos },
  { id: 'tareas', nombre: 'Tareas', icono: '✅', C: Tareas },
  { id: 'calc', nombre: 'Calculadora', icono: '🧮', C: Calculadora },
  { id: 'inv', nombre: 'Inventario', icono: '📦', C: Inventario },
  { id: 'ciclos', nombre: 'Ciclos', icono: '📒', C: Ciclos },
  { id: 'respaldo', nombre: 'Respaldo', icono: '💾', C: Respaldo },
];

export default function App() {
  const [actual, setActual] = useState('gastos');
  const { C, nombre } = secciones.find((s) => s.id === actual);

  return (
    <div className="app">
      <header className="barra">
        <h1>Mi Taller</h1>
        <span>{nombre}</span>
      </header>

      <nav className="menu">
        {secciones.map((s) => (
          <button
            key={s.id}
            className={s.id === actual ? 'activo' : ''}
            onClick={() => setActual(s.id)}
          >
            <span className="icono">{s.icono}</span>
            <span>{s.nombre}</span>
          </button>
        ))}
      </nav>

      <main className="contenido">
        <C />
      </main>
    </div>
  );
}
