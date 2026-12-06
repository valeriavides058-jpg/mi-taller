import Dexie from 'dexie';

// Base de datos local (IndexedDB). Los datos se guardan en el dispositivo.
export const db = new Dexie('MiTallerDB');

db.version(1).stores({
  movimientos: '++id, tipo, fecha, cicloId, categoria',
  tareas: '++id, hecha, fecha, prioridad',
  inventario: '++id, nombre, tipo',
  ciclos: '++id, estado, inicio',
  calculos: '++id, fecha',
});

// Devuelve el ciclo abierto (si existe)
export async function cicloAbierto() {
  return db.ciclos.where('estado').equals('abierto').first();
}

// Copia de seguridad: exportar / importar todo en un archivo JSON
export async function exportarTodo() {
  const datos = {};
  for (const t of db.tables) datos[t.name] = await t.toArray();
  return JSON.stringify({ app: 'mi-taller', version: 1, datos }, null, 2);
}

export async function importarTodo(texto) {
  const obj = JSON.parse(texto);
  if (obj.app !== 'mi-taller') throw new Error('Archivo no válido');
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      await t.clear();
      if (obj.datos[t.name]) await t.bulkAdd(obj.datos[t.name]);
    }
  });
}
