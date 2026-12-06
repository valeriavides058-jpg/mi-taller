# Mi Taller

Aplicación para emprendedores y crafters: control de gastos e ingresos, lista de tareas, calculadora (básica y de precio de productos), inventario y registro de ciclos contables. Todo en español. Los datos se guardan en el propio dispositivo (IndexedDB con Dexie).

Colores: `#E9E2D3` (crema) y `#0F172A` (azul noche).

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior
- Visual Studio Code
- Android Studio (solo para la versión de celular)

## Abrir en Visual Studio Code

1. Abre el archivo `mi-taller.code-workspace` con VS Code (Archivo → Abrir área de trabajo desde archivo).
2. Abre la terminal (Ctrl + ñ) y ejecuta:

```bash
npm install
npm run dev
```

3. Abre la dirección que aparece (ej. `http://localhost:5173`).
   Para verla en tu celular, conéctalo a la misma red WiFi y abre la dirección "Network" que muestra la terminal.

## Pasar a Android Studio

```bash
npm install
npm run android:agregar   # solo la primera vez
npm run android           # compila, sincroniza y abre Android Studio
```

Desde Android Studio puedes ejecutarla en un celular o emulador, o generar el APK/AAB en *Build → Generate Signed Bundle / APK*.

## Estructura

```
src/
  db.js              Base de datos (tablas y respaldo)
  App.jsx            Navegación
  styles.css         Estilos
  modulos/
    Gastos.jsx       Ingresos y gastos
    Tareas.jsx       Lista de tareas
    Calculadora.jsx  Calculadora y precio de productos
    Inventario.jsx   Materiales y productos terminados
    Ciclos.jsx       Ciclos contables (abrir/cerrar con resumen)
    Respaldo.jsx     Exportar/importar datos
```

## Notas

- Los datos viven en cada dispositivo. Usa la pestaña **Respaldo** para pasarlos entre celular y computadora.
- La moneda está configurada como lempiras (HNL) en `src/util.js`; cámbiala ahí si otros usuarios usan otra.
