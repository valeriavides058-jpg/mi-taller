import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, cicloAbierto } from '../db.js';
import { dinero, hoy, fechaCorta } from '../util.js';

async function resumenCiclo(id) {
  const movs = await db.movimientos.where('cicloId').equals(id).toArray();
  const ingresos = movs.filter((m) => m.tipo === 'ingreso').reduce((a, m) => a + m.monto, 0);
  const gastos = movs.filter((m) => m.tipo === 'gasto').reduce((a, m) => a + m.monto, 0);
  return { ingresos, gastos, utilidad: ingresos - gastos, movimientos: movs.length };
}

export default function Ciclos() {
  const [nombre, setNombre] = useState('');
  const [inicio, setInicio] = useState(hoy());
  const [abierto, setAbierto] = useState(null);
  const ciclos = useLiveQuery(() => db.ciclos.orderBy('inicio').reverse().toArray(), []) || [];
  const actual = useLiveQuery(() => cicloAbierto(), []);
  const vivo = useLiveQuery(async () => (actual ? resumenCiclo(actual.id) : null), [actual]);
  const detalle = useLiveQuery(async () => (abierto ? db.movimientos.where('cicloId').equals(abierto).toArray() : []), [abierto]) || [];

  const abrirCiclo = async (e) => {
    e.preventDefault();
    if (actual || !nombre.trim()) return;
    await db.ciclos.add({ nombre: nombre.trim(), inicio, fin: null, estado: 'abierto', resumen: null });
    setNombre('');
  };

  const cerrarCiclo = async () => {
    if (!actual) return;
    if (!window.confirm(`¿Cerrar el ciclo «${actual.nombre}»? Se guardará su resumen.`)) return;
    const resumen = await resumenCiclo(actual.id);
    await db.ciclos.update(actual.id, { estado: 'cerrado', fin: hoy(), resumen });
  };

  return (
    <section>
      {actual ? (
        <div className="tarjeta grande">
          <small>Ciclo abierto desde {fechaCorta(actual.inicio)}</small>
          <h2>{actual.nombre}</h2>
          {vivo && (
            <div className="resumen">
              <div><small>Ingresos</small><strong className="ok">{dinero(vivo.ingresos)}</strong></div>
              <div><small>Gastos</small><strong className="mal">{dinero(vivo.gastos)}</strong></div>
              <div><small>Utilidad</small><strong>{dinero(vivo.utilidad)}</strong></div>
            </div>
          )}
          <button className="primario" onClick={cerrarCiclo}>Cerrar ciclo</button>
        </div>
      ) : (
        <form className="form" onSubmit={abrirCiclo}>
          <h2>Abrir nuevo ciclo contable</h2>
          <input placeholder="Nombre (ej. Diciembre 2026, Feria navideña)" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          <input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
          <button className="primario">Abrir ciclo</button>
        </form>
      )}

      <h2>Registro de ciclos</h2>
      <ul className="lista">
        {ciclos.length === 0 && <li className="vacio">Aún no hay ciclos.</li>}
        {ciclos.map((c) => (
          <li key={c.id} className="columna">
            <div className="clic fila-entre" onClick={() => setAbierto(abierto === c.id ? null : c.id)}>
              <div>
                <b>{c.nombre}</b> <small>{c.estado === 'abierto' ? 'Abierto' : 'Cerrado'}</small>
                <div><small>{fechaCorta(c.inicio)}{c.fin && ` → ${fechaCorta(c.fin)}`}</small></div>
              </div>
              {c.resumen && <span className={c.resumen.utilidad >= 0 ? 'ok' : 'mal'}>{dinero(c.resumen.utilidad)}</span>}
            </div>
            {abierto === c.id && (
              <div className="detalle">
                {c.resumen && (
                  <p>Ingresos {dinero(c.resumen.ingresos)} · Gastos {dinero(c.resumen.gastos)} · {c.resumen.movimientos} movimientos</p>
                )}
                {detalle.map((m) => (
                  <div key={m.id} className="fila-entre">
                    <small>{fechaCorta(m.fecha)} · {m.categoria} {m.descripcion && `· ${m.descripcion}`}</small>
                    <small className={m.tipo === 'ingreso' ? 'ok' : 'mal'}>{m.tipo === 'ingreso' ? '+' : '−'}{dinero(m.monto)}</small>
                  </div>
                ))}
                {detalle.length === 0 && <small>Sin movimientos.</small>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
