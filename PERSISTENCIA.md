# Arquitectura de Persistencia y Sincronización — ExpenseTracker (Sprint 3)

Este documento describe la estrategia de almacenamiento local, sincronización en la nube y comportamiento sin conexión (*offline-first*) implementada en las dos aplicaciones del proyecto:

* **Aplicación Web (PWA):** `expense-tracker-pwa` (React + Vite)
* **Aplicación Móvil:** `ExpenseTracker` (React Native + Expo)

---

## 1. Arquitectura General en Dos Capas

Para desacoplar la interfaz de usuario de los motores de almacenamiento, todas las operaciones de lectura y escritura se centralizan en **`ExpensesContext`** (`ExpensesProvider`). Ninguna pantalla (`HomeScreen`, `ExpensesScreen`, `ExpenseDetailScreen`, `NewExpenseModal`, `SettingsScreen`) accede directamente a `localStorage`, `AsyncStorage` ni `firebase/firestore`.

La persistencia se divide en dos capas independientes según la naturaleza de cada dato:

| Capa | Datos almacenados | PWA (`expense-tracker-pwa`) | React Native (`ExpenseTracker`) | Alcance |
| :--- | :--- | :--- | :--- | :--- |
| **Capa 1: Preferencias locales** | Ajustes de usuario (`notifications`, `darkMode`) | `localStorage` (clave `@expensetracker/settings`) | `AsyncStorage` (clave `@expensetracker/settings`) | Por dispositivo (no se sincroniza en la nube) |
| **Capa 2: Datos de negocio** | Movimientos / Gastos (colección `expenses`) | Cloud Firestore + `persistentLocalCache` (**IndexedDB**) | Cloud Firestore + caché en memoria (**RAM**) | Multidispositivo en tiempo real |

---

## 2. Modelo de Datos Unificado

Ambas aplicaciones comparten el mismo esquema de datos y la misma colección `expenses` en Cloud Firestore:

### Colección `expenses` (Firestore)
```json
{
  "title": "Supermercado",
  "amount": 25000,
  "category": "Alimentación",
  "notes": "Compra semanal",
  "createdAt": "Timestamp (serverTimestamp)"
}
```
* **`id`**: generado automáticamente por Firestore al ejecutar `addDoc()`.
* **`amount`**: almacenado siempre como tipo numérico (`Number`).
* **`createdAt`**: generado en el servidor mediante `serverTimestamp()` y ordenado de forma descendente (`orderBy('createdAt', 'desc')`).

### Preferencias locales (`@expensetracker/settings`)
```json
{
  "notifications": true,
  "darkMode": false
}
```

---

## 3. Decisiones Técnicas Clave

### A. Sincronización en tiempo real (`onSnapshot`) y Optimistic UI
* **Suscripción reactiva:** `ExpensesProvider` mantiene un listener activo con `onSnapshot()` sobre la colección `expenses`. Cuando se crea o elimina un gasto en el teléfono, el cambio se refleja automáticamente en la PWA sin recargar la página, y viceversa.
* **Escrituras no bloqueantes:** Las funciones `addExpense()` y `removeExpense()` ejecutan `addDoc()` y `deleteDoc()` sin bloquear el cierre de los formularios con `await`. Sin conexión a internet, la promesa de `addDoc()` queda pendiente hasta que el servidor confirma la escritura; al no esperarla en la UI, el modal se cierra al instante y `onSnapshot()` renderiza el movimiento inmediatamente desde la caché local (**Optimistic UI**).
* **Estimación de marcas de tiempo:** Mientras una escritura está pendiente de sincronización, `serverTimestamp()` aún no tiene valor del servidor. Los documentos se leen con `docSnap.data({ serverTimestamps: 'estimate' })` para evitar valores `null` en la fecha al mostrar movimientos creados sin conexión.

### B. Hidratación segura y tolerancia a fallos
* **En la PWA (`localStorage`):** Al ser una API síncrona, los ajustes se leen en el inicializador de estado `useState(readStoredSettings)` dentro de un bloque `try/catch`. Si el JSON almacenado estuviera corrupto o alterado manualmente, la app captura el error y arranca con `DEFAULT_SETTINGS` sin interrumpir el renderizado.
* **En React Native (`AsyncStorage`):** Al ser una API asíncrona, la lectura inicial ocurre dentro de un `useEffect` acompañado de una bandera de control (`isSettingsLoaded` / `isLoaded`). El efecto encargado de guardar cambios en `AsyncStorage` bloquea su ejecución (`if (!isSettingsLoaded) return;`) hasta que finaliza la hidratación inicial, evitando sobreescribir preferencias guardadas con el estado por defecto en el primer render. Mientras se completa la carga inicial, se muestra un `<ActivityIndicator />`.

---

## 4. Diferencias de Comportamiento Offline entre Plataformas

Aunque ambas aplicaciones utilizan el mismo SDK web de Firebase (`firebase/firestore`), el almacenamiento subyacente cambia según el entorno de ejecución:

1. **PWA (`initializeFirestore` con `persistentLocalCache({})`):**
   * Utiliza **IndexedDB** del navegador para persistir en disco tanto los documentos leídos como la cola de escrituras pendientes.
   * Si se registra un gasto sin conexión y se recarga la página (`F5`) o se cierra el navegador estando offline, el gasto **se conserva** y se sincroniza automáticamente con Firestore en cuanto vuelve la conectividad.

2. **React Native (`getFirestore(app)`):**
   * El entorno de React Native no dispone de IndexedDB nativo, por lo que Firestore opera con su **caché en memoria (RAM)**.
   * Mientras la aplicación permanece abierta o en segundo plano sin conexión, permite consultar los gastos cargados y registrar nuevos movimientos que se sincronizan al recuperar la red.

---

## 5. Matriz de Verificación Offline (User Story #6)

| Escenario de prueba | Plataforma | Acción realizada | Resultado técnico verificado |
| :--- | :--- | :--- | :--- |
| **1. Alta de movimiento sin conexión (*Optimistic UI*)** | PWA y RN | Deshabilitar la conectividad de red (modo *Offline* / modo avión) y registrar un nuevo gasto desde el formulario. | Ambas plataformas renderizan el gasto de forma inmediata en el listado local. El listener `onSnapshot` lee la escritura pendiente directamente desde la caché local (IndexedDB en PWA / RAM en RN) sin bloquear la interfaz. |
| **2. Reconexión y sincronización cruzada** | PWA y RN | Restablecer el acceso a internet luego de haber encolado operaciones de escritura en modo *offline*. | Al detectar red, el SDK de Firestore vacía la cola de escrituras pendientes (`hasPendingWrites`), persiste los documentos en la nube y dispara el evento de actualización en tiempo real hacia ambas aplicaciones de forma simultánea. |
| **3. Persistencia ante recarga o suspensión** | PWA y RN | Recargar la PWA (`F5`) o suspender/reabrir el proceso de la app manteniendo las condiciones de prueba. | Ambas aplicaciones conservan el gasto registrado en sus respectivas capas de almacenamiento local/caché antes de la sincronización definitiva con el servidor. |
| **4. Arranque en frío sin red (*Cold Start Offline*)** | PWA y RN | Iniciar ambas aplicaciones desde cero sin conectividad previa hacia los servidores de Firebase. | Ninguna de las dos plataformas permite visualizar el historial de gastos al arrancar completamente sin conexión, ya que la suscripción inicial `onSnapshot` requiere establecer conexión con Cloud Firestore para hidratar la colección. |

---

## 6. Seguridad y Variables de Entorno

Las credenciales de Firebase no están escritas en el código fuente (`src/services/firebase.js`). Cada repositorio lee sus claves desde variables de entorno externas:

* **PWA:** prefijo `VITE_FIREBASE_*` (configuradas en `.env` local y en las *Environment Variables* de Vercel para producción).
* **React Native:** prefijo `EXPO_PUBLIC_FIREBASE_*` (configuradas en `.env` local).

El archivo `.env` está excluido del control de versiones mediante `.gitignore`, mientras que `.env.example` se mantiene versionado con las claves vacías como plantilla para el equipo.