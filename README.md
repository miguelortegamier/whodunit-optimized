# Murdoku solver

Aplicación web para **resolver puzzles Murdoku** (el «sudoku de asesinatos» de Manuel Garand) formulándolos como un modelo de **programación lineal entera (PLE)** o resolviéndolos por **programación con restricciones (CP)**.

**Demo:** https://miguelortegamier.github.io/murdoku-solver/

## Qué hace

1. **Tablero**: dibujas la escena en una cuadrícula N×N: habitaciones (pincel de colores) y objetos (sillas, camas, mesas, plantas…). Cada tipo de objeto indica si una persona puede ocupar su celda. También se puede subir o pegar el murdoku en JSON.
2. **Pistas**: se escriben en lenguaje natural y Claude las traduce a restricciones estructuradas, que se pueden revisar, borrar o editar en JSON.
3. **Modelo**: se genera automáticamente un modelo PLE en formato LP (visible y copiable).
4. **Resolución**: con HiGHS compilado a WebAssembly (en el navegador) o con una búsqueda CP con poda.
5. **Solución**: fichas sobre el tablero, asesino destacado y comprobación de **unicidad** mediante un corte que excluye la solución encontrada.

Todo se ejecuta en el navegador; no hay servidor. Admite tableros de 4×4 a 25×25: con N = 25 el modelo tiene unas 14.000 variables binarias y HiGHS lo resuelve en menos de un segundo. El motor CP, en cambio, puede quedarse sin presupuesto de búsqueda en tableros grandes con pocas pistas.

## Modelo PLE

Variables: `x_p_i_j ∈ {0,1}` = 1 si la persona *p* ocupa la celda (*i*, *j*). Solo se crean para celdas ocupables.

| Restricción | Formulación |
|---|---|
| Cada persona en una celda | Σ<sub>c</sub> x<sub>p,c</sub> = 1 ∀p |
| Una persona por fila / columna | Σ<sub>p</sub> Σ<sub>j</sub> x<sub>p,i,j</sub> = 1 ∀i ; Σ<sub>p</sub> Σ<sub>i</sub> x<sub>p,i,j</sub> = 1 ∀j |
| Regla del asesinato: en la habitación de la víctima hay exactamente otra persona | para cada habitación *r*: Σ<sub>q≠v</sub> y<sub>q,r</sub> = 1 si y<sub>v,r</sub> = 1 (dos desigualdades big‑M), con y<sub>p,r</sub> = Σ<sub>c∈r</sub> x<sub>p,c</sub> |
| Pistas unarias (habitación, fila, columna, sobre objeto, junto a objeto) | Σ<sub>c∈S</sub> x<sub>p,c</sub> = 1 (o = 0 si es negativa) |
| Misma habitación | y<sub>p,r</sub> = y<sub>q,r</sub> ∀r |
| Distancias en filas/columnas | Σ i·x<sub>p,c</sub> − Σ i·x<sub>q,c</sub> = d (o ≤ −1 para «al norte de») |
| Contiguo a otra persona | x<sub>p,c</sub> ≤ Σ<sub>c'∈N(c)</sub> x<sub>q,c'</sub> ∀c |
| Solo / a solas con | Σ<sub>otros</sub> y<sub>s,r</sub> ≤ N(1 − y<sub>p,r</sub>) |
| Unicidad (corte) | Σ<sub>p</sub> x<sub>p,c*(p)</sub> ≤ N − 1 y se vuelve a resolver |

El objetivo es nulo: es un problema de factibilidad.

«Junto a» significa una celda contigua (horizontal o vertical) **dentro de la misma habitación**. Las filas se numeran de arriba (norte) a abajo y las columnas de izquierda (oeste) a derecha.

## Formato JSON

```json
{
  "n": 6,
  "rooms": [{"name": "Salón", "color": "#f4c95d"}],
  "objectTypes": [{"name": "Silla", "occ": true, "icon": "chair"}],
  "cellRoom": [[0,0,0,1,1,1], "..."],
  "cellObj":  [[null,1,1,3,null,null], "..."],
  "people": [{"name": "Ana"}, "..."],
  "victim": 5,
  "clues": [{"t": "on", "p": "Ana", "obj": "Alfombra"}]
}
```

Tipos de pista (`t`): `room`, `row`, `col`, `on`, `beside` (persona `p`), `sameRoom`, `adjacent`, `rowLess`, `colLess` (`p`, `q`; admiten `"neg": true`), `rowDiff`, `colDiff` (`p`, `q`, `d` = fila(p) − fila(q)), `alone` (`p`), `aloneWith` (`p`, `q`), `roomCount` (`room`, `count`).

## Interpretación de pistas en lenguaje natural

- Abierta como artefacto en claude.ai, usa directamente a Claude.
- En GitHub Pages se elige proveedor y se pone una clave de API:
  - **Groq** (por defecto, gratuito y sin tarjeta): clave en [console.groq.com/keys](https://console.groq.com/keys); modelo por defecto `openai/gpt-oss-120b`, con modo JSON.
  - **Anthropic** (de pago): modelo por defecto `claude-sonnet-5-5`.

  La clave se guarda solo en el `localStorage` del navegador y se envía directamente al proveedor. El modelo se puede cambiar en el propio formulario. Sin clave, las restricciones se pueden escribir en JSON.

## Estructura

- `index.html`: la aplicación (interfaz, editor, intérprete de pistas, carga de HiGHS).
- `core.js`: núcleo independiente de la interfaz: validación, generador del modelo LP, solver CP, verificación y descripción de pistas.
- `tests/`: pruebas con Node (`npm install && npm test`).

HiGHS se carga desde `cdn.jsdelivr.net/npm/highs@1.16.0`.

## Desarrollo local

```bash
npm install
npm test
python3 -m http.server 8000   # y abrir http://localhost:8000
```
