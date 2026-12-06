import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db.js';
import { dinero, num } from '../util.js';

const vacio = { nombre: '', tipo: 'material', cantidad: '', minimo: '', unidad: 'unidad', costo: '', precio: '' };

export default function Inventario() {
  const [f, setF] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [buscar, setBuscar] = useState('');
  const items = useLiveQuery(() => db.inventario.orderBy('nombre').toArray(), []) || [];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    if (!f.nombre.trim()) return;
    const datos = { ...f, nombre: f.nombre.trim(), cantidad: num(f.cantidad), minimo: num(f.minimo), costo: num(f.costo), precio: num(f.precio) };
    if (editando) await db.inventario.update(editando, datos);
    else await db.inventario.add(datos);
    setF(vacio); setEditando(null);
  };

  const editar = (it) => {
    setEditando(it.id);
    setF({ ...it, cantidad: String(it.cantidad), minimo: String(it.minimo), costo: String(it.costo), precio: String(it.precio) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ajustar = (it, d) => db.inventario.update(it.id, { cantidad: Math.max(0, it.cantidad + d) });

  const visibles = items.filter((i) => i.nombre.toLowerCase().includes(buscar.toLowerCase()));
  const valor = items.reduce((a, i) => a + i.cantidad * i.costo, 0);
  const bajos = items.filter((i) => i.minimo > 0 && i.cantidad <= i.minimo).length;

  return (
    <section>
      <div className="resumen">
        <div className="tarjeta"><small>Artículos</small><strong>{items.length}</strong></div>
        <div className="tarjeta"><small>Valor en stock</small><strong>{dinero(valor)}</strong></div>
        <div className="tarjeta"><small>Stock bajo</small><strong className={bajos ? 'mal' : ''}>{bajos}</strong></div>
      </div>

      <form className="form" onSubmit={guardar}>
        <input placeholder="Nombre (ej. Hilo, Vela soya, Taza)" value={f.nombre} onChange={set('nombre')} />
        <div className="fila">
          <select value={f.tipo} onChange={set('tipo')}>
            <option value="material">Material</option>
            <option value="producto">Producto terminado</option>
          </select>
          <input placeholder="Unidad (m, kg, pieza)" value={f.unidad} onChange={set('unidad')} />
        </div>
        <div className="fila">
          <input inputMode="decimal" placeholder="Cantidad" value={f.cantidad} onChange={set('cantidad')} />
          <input inputMode="decimal" placeholder="Avisar si queda" value={f.minimo} onChange={set('minimo')} />
        </div>
        <div className="fila">
          <input inputMode="decimal" placeholder="Costo unitario" value={f.costo} onChange={set('costo')} />
          <input inputMode="decimal" placeholder="Precio de venta" value={f.precio} onChange={set('precio')} />
        </div>
        <button className="primario">{editando ? 'Guardar cambios' : 'Agregar al inventario'}</button>
        {editando && <button type="button" onClick={() => { setEditando(null); setF(vacio); }}>Cancelar</button>}
      </form>

      <input className="buscador" placeholder="Buscar…" value={buscar} onChange={(e) => setBuscar(e.target.value)} />

      <ul className="lista">
        {visibles.length === 0 && <li className="vacio">No hay artículos.</li>}
        {visibles.map((i) => {
          const bajo = i.minimo > 0 && i.cantidad <= i.minimo;
          return (
            <li key={i.id}>
              <div onClick={() => editar(i)} className="clic">
                <b>{i.nombre}</b> <small>{i.tipo === 'material' ? 'Material' : 'Producto'}</small>
                {bajo && <span className="etiqueta">Stock bajo</span>}
                <div><small>Costo {dinero(i.costo)} · Venta {dinero(i.precio)}</small></div>
              </div>
              <div className="derecha">
                <button onClick={() => ajustar(i, -1)}>−</button>
                <span className="cant">{i.cantidad} {i.unidad}</span>
                <button onClick={() => ajustar(i, 1)}>+</button>
                <button className="borrar" onClick={() => db.inventario.delete(i.id)} aria-label="Eliminar">✕</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
