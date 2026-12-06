import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db.js';
import { dinero, num, hoy, fechaCorta } from '../util.js';

// Calculadora normal + calculadora de precio para productos artesanales
function Basica() {
  const [pantalla, setPantalla] = useState('0');
  const [previo, setPrevio] = useState(null);
  const [op, setOp] = useState(null);
  const [nuevo, setNuevo] = useState(true);

  const digito = (d) => {
    if (nuevo) { setPantalla(d === '.' ? '0.' : d); setNuevo(false); }
    else if (d === '.' && pantalla.includes('.')) return;
    else setPantalla(pantalla === '0' && d !== '.' ? d : pantalla + d);
  };
  const calcular = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? 0 : a / b }[o]);
  const operar = (o) => {
    const actual = parseFloat(pantalla);
    if (op && !nuevo) {
      const r = calcular(previo, actual, op);
      setPantalla(String(+r.toFixed(8))); setPrevio(r);
    } else setPrevio(actual);
    setOp(o); setNuevo(true);
  };
  const igual = () => {
    if (!op) return;
    const r = calcular(previo, parseFloat(pantalla), op);
    setPantalla(String(+r.toFixed(8))); setOp(null); setPrevio(null); setNuevo(true);
  };
  const limpiar = () => { setPantalla('0'); setPrevio(null); setOp(null); setNuevo(true); };
  const porcentaje = () => setPantalla(String(parseFloat(pantalla) / 100));
  const signo = () => setPantalla(String(-parseFloat(pantalla)));

  const teclas = [
    ['C', limpiar, 'sec'], ['±', signo, 'sec'], ['%', porcentaje, 'sec'], ['÷', () => operar('÷'), 'op'],
    ['7', () => digito('7')], ['8', () => digito('8')], ['9', () => digito('9')], ['×', () => operar('×'), 'op'],
    ['4', () => digito('4')], ['5', () => digito('5')], ['6', () => digito('6')], ['−', () => operar('−'), 'op'],
    ['1', () => digito('1')], ['2', () => digito('2')], ['3', () => digito('3')], ['+', () => operar('+'), 'op'],
    ['0', () => digito('0'), 'cero'], ['.', () => digito('.')], ['=', igual, 'op'],
  ];

  return (
    <div className="calc">
      <div className="pantalla">{pantalla}</div>
      <div className="teclas">
        {teclas.map(([t, fn, cls]) => (
          <button key={t} className={cls || ''} onClick={fn}>{t}</button>
        ))}
      </div>
    </div>
  );
}

function Precio() {
  const [f, setF] = useState({ producto: '', materiales: '', horas: '', pagoHora: '', otros: '', margen: '30', cantidad: '1' });
  const historial = useLiveQuery(() => db.calculos.orderBy('id').reverse().limit(10).toArray(), []) || [];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const costo = num(f.materiales) + num(f.horas) * num(f.pagoHora) + num(f.otros);
  const precio = costo * (1 + num(f.margen) / 100);
  const ganancia = precio - costo;
  const cant = Math.max(1, num(f.cantidad));

  const guardar = async () => {
    if (costo <= 0) return;
    await db.calculos.add({ fecha: hoy(), producto: f.producto || 'Sin nombre', costo, precio, margen: num(f.margen) });
  };

  return (
    <div>
      <div className="form">
        <input placeholder="Nombre del producto" value={f.producto} onChange={set('producto')} />
        <div className="fila">
          <input inputMode="decimal" placeholder="Materiales" value={f.materiales} onChange={set('materiales')} />
          <input inputMode="decimal" placeholder="Otros costos" value={f.otros} onChange={set('otros')} />
        </div>
        <div className="fila">
          <input inputMode="decimal" placeholder="Horas de trabajo" value={f.horas} onChange={set('horas')} />
          <input inputMode="decimal" placeholder="Pago por hora" value={f.pagoHora} onChange={set('pagoHora')} />
        </div>
        <div className="fila">
          <input inputMode="decimal" placeholder="% de ganancia" value={f.margen} onChange={set('margen')} />
          <input inputMode="numeric" placeholder="Cantidad" value={f.cantidad} onChange={set('cantidad')} />
        </div>
      </div>

      <div className="resumen">
        <div className="tarjeta"><small>Costo</small><strong>{dinero(costo)}</strong></div>
        <div className="tarjeta"><small>Precio sugerido</small><strong className="ok">{dinero(precio)}</strong></div>
        <div className="tarjeta"><small>Ganancia</small><strong>{dinero(ganancia)}</strong></div>
      </div>
      {cant > 1 && <p className="aviso">Por {cant} unidades: costo {dinero(costo * cant)} · venta {dinero(precio * cant)}</p>}
      <button className="primario" onClick={guardar}>Guardar cálculo</button>

      <ul className="lista">
        {historial.map((h) => (
          <li key={h.id}>
            <div><b>{h.producto}</b> <small>{fechaCorta(h.fecha)}</small></div>
            <div className="derecha">
              <span>{dinero(h.precio)}</span>
              <button className="borrar" onClick={() => db.calculos.delete(h.id)} aria-label="Eliminar">✕</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Calculadora() {
  const [modo, setModo] = useState('basica');
  return (
    <section>
      <div className="filtros">
        <button className={modo === 'basica' ? 'activo' : ''} onClick={() => setModo('basica')}>Básica</button>
        <button className={modo === 'precio' ? 'activo' : ''} onClick={() => setModo('precio')}>Precio de producto</button>
      </div>
      {modo === 'basica' ? <Basica /> : <Precio />}
    </section>
  );
}
