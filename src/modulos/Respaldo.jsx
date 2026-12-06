import React, { useRef, useState } from 'react';
import { exportarTodo, importarTodo } from '../db.js';
import { hoy } from '../util.js';

export default function Respaldo() {
  const [msg, setMsg] = useState('');
  const input = useRef();

  const exportar = async () => {
    const blob = new Blob([await exportarTodo()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mi-taller-respaldo-${hoy()}.json`;
    a.click();
    setMsg('Respaldo descargado.');
  };

  const importar = async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    if (!window.confirm('Esto reemplazará todos los datos actuales. ¿Continuar?')) return;
    try {
      await importarTodo(await archivo.text());
      setMsg('Datos restaurados correctamente.');
    } catch {
      setMsg('El archivo no es un respaldo válido de Mi Taller.');
    }
    e.target.value = '';
  };

  return (
    <section>
      <div className="tarjeta grande">
        <h2>Copia de seguridad</h2>
        <p>Tus datos se guardan solo en este dispositivo. Descarga un respaldo de vez en cuando, y úsalo para pasar tus datos del celular a la computadora (o al revés).</p>
        <button className="primario" onClick={exportar}>Descargar respaldo</button>
        <button onClick={() => input.current.click()}>Restaurar desde archivo</button>
        <input ref={input} type="file" accept="application/json" hidden onChange={importar} />
        {msg && <p className="aviso">{msg}</p>}
      </div>
    </section>
  );
}
