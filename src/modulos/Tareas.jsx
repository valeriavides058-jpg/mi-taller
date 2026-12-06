import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db.js';
import { fechaCorta } from '../util.js';

export default function Tareas() {
  const [texto, setTexto] = useState('');
  const [fecha, setFecha] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [filtro, setFiltro] = useState('pendientes');
  const tareas = useLiveQuery(() => db.tareas.toArray(), []) || [];

  const agregar = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    await db.tareas.add({ texto: texto.trim(), fecha, prioridad, hecha: 0 });
    setTexto('');
    setFecha('');
  };

  const orden = { alta: 0, media: 1, baja: 2 };
  const visibles = tareas
    .filter((t) => (filtro === 'pendientes' ? !t.hecha : filtro === 'hechas' ? t.hecha : true))
    .sort((a, b) => a.hecha - b.hecha || orden[a.prioridad] - orden[b.prioridad] || (a.fecha || '9').localeCompare(b.fecha || '9'));

  return (
    <section>
      <form className="form" onSubmit={agregar}>
        <input placeholder="Nueva tarea (ej. Pedido de Ana)" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <div className="fila">
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
            <option value="alta">Prioridad alta</option>
            <option value="media">Prioridad media</option>
            <option value="baja">Prioridad baja</option>
          </select>
        </div>
        <button className="primario">Agregar tarea</button>
      </form>

      <div className="filtros">
        {['pendientes', 'hechas', 'todas'].map((f) => (
          <button key={f} className={filtro === f ? 'activo' : ''} onClick={() => setFiltro(f)}>{f}</button>
        ))}
      </div>

      <ul className="lista">
        {visibles.length === 0 && <li className="vacio">No hay tareas aquí.</li>}
        {visibles.map((t) => (
          <li key={t.id} className={t.hecha ? 'hecha' : ''}>
            <label className="check">
              <input type="checkbox" checked={!!t.hecha} onChange={() => db.tareas.update(t.id, { hecha: t.hecha ? 0 : 1 })} />
              <span>
                {t.texto}
                <small> {t.fecha && `· ${fechaCorta(t.fecha)}`} · {t.prioridad}</small>
              </span>
            </label>
            <button className="borrar" onClick={() => db.tareas.delete(t.id)} aria-label="Eliminar">✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
