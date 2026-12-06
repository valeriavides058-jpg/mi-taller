import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, cicloAbierto } from '../db.js';
import { dinero, hoy, fechaCorta, num } from '../util.js';

const categorias = ['Materiales', 'Herramientas', 'Empaque', 'Envíos', 'Publicidad', 'Servicios', 'Ventas', 'Otro'];

export default function Gastos() {
  const [form, setForm] = useState({ tipo: 'gasto', monto: '', categoria: 'Materiales', descripcion: '', fecha: hoy() });
  const movs = useLiveQuery(() => db.movimientos.orderBy('fecha').reverse().toArray(), []);
  const ciclo = useLiveQuery(() => cicloAbierto(), []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    const monto = num(form.monto);
    if (monto <= 0) return;
    await db.movimientos.add({ ...form, monto, cicloId: ciclo ? ciclo.id : null });
    setForm({ ...form, monto: '', descripcion: '' });
  };

  const lista = movs || [];
  const ingresos = lista.filter((m) => m.tipo === 'ingreso').reduce((a, m) => a + m.monto, 0);
  const gastos = lista.filter((m) => m.tipo === 'gasto').reduce((a, m) => a + m.monto, 0);

  return (
    <section>
      <div className="resumen">
        <div className="tarjeta"><small>Ingresos</small><strong className="ok">{dinero(ingresos)}</strong></div>
        <div className="tarjeta"><small>Gastos</small><strong className="mal">{dinero(gastos)}</strong></div>
        <div className="tarjeta"><small>Balance</small><strong>{dinero(ingresos - gastos)}</strong></div>
      </div>

      {!ciclo && <p className="aviso">No hay un ciclo contable abierto. Abre uno en la sección «Ciclos» para agrupar tus movimientos.</p>}
      {ciclo && <p className="aviso">Ciclo actual: <b>{ciclo.nombre}</b></p>}

      <form className="form" onSubmit={guardar}>
        <div className="fila">
          <select value={form.tipo} onChange={set('tipo')}>
            <option value="gasto">Gasto</option>
            <option value="ingreso">Ingreso</option>
          </select>
          <input type="date" value={form.fecha} onChange={set('fecha')} />
        </div>
        <div className="fila">
          <input inputMode="decimal" placeholder="Monto" value={form.monto} onChange={set('monto')} />
          <select value={form.categoria} onChange={set('categoria')}>
            {categorias.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <input placeholder="Descripción (opcional)" value={form.descripcion} onChange={set('descripcion')} />
        <button className="primario">Guardar movimiento</button>
      </form>

      <ul className="lista">
        {lista.length === 0 && <li className="vacio">Aún no hay movimientos.</li>}
        {lista.map((m) => (
          <li key={m.id}>
            <div>
              <b>{m.categoria}</b> <small>{fechaCorta(m.fecha)}</small>
              <div><small>{m.descripcion}</small></div>
            </div>
            <div className="derecha">
              <span className={m.tipo === 'ingreso' ? 'ok' : 'mal'}>
                {m.tipo === 'ingreso' ? '+' : '−'}{dinero(m.monto)}
              </span>
              <button className="borrar" onClick={() => db.movimientos.delete(m.id)} aria-label="Eliminar">✕</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
