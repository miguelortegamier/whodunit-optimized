// Spanish translations, keyed by the exact English text. Keep entries grouped by page.
// Every English text shown to users needs an entry here: `npm test` checks it.
const I18N_ES = {
  // ===== shared =====
  'Living room': 'Salón', 'Kitchen': 'Cocina', 'Bedroom': 'Dormitorio', 'Bathroom': 'Baño', 'Garden': 'Jardín',
  'in the living room': 'en el salón', 'in the kitchen': 'en la cocina', 'in the bedroom': 'en el dormitorio', 'in the bathroom': 'en el baño', 'in the garden': 'en el jardín',
  'Chair': 'Silla', 'Rug': 'Alfombra', 'Bed': 'Cama', 'Table': 'Mesa', 'Plant': 'Planta', 'Bookshelf': 'Estantería',
  'Row {i}, column {j}, {room}': 'Fila {i}, columna {j}, {room}',

  // ===== index.html: header =====
  'Whodunit, Optimized · Every clue is a constraint': 'Whodunit, Optimized · Cada pista es una restricción',
  'Sections': 'Secciones',
  'The case': 'El caso', 'How a computer thinks': 'Cómo piensa un ordenador', 'Why not by hand?': '¿Por qué no a mano?', 'At work': 'En la empresa', 'Under the hood': 'Las tripas',
  'Present': 'Presentar', 'Exit': 'Salir',
  'Full screen, larger text; arrow keys move between sections': 'Pantalla completa y letra más grande; las flechas pasan de una sección a otra',

  // ===== index.html: act 1 =====
  'Every clue is a constraint.': 'Cada pista es una restricción.',
  'Solve murder mysteries with Operations Research.': 'Resuelve misterios de asesinato con Investigación Operativa.',
  'Case file #001 · Villa Ortega': 'Expediente n.º 001 · Villa Ortega',
  'A murder. Six suspects. Five clues.': 'Un asesinato. Seis sospechosos. Cinco pistas.',
  "Victor was found dead in his villa. Everyone was standing somewhere in the house at the time. Work out where, and you'll know who did it.":
    'Victor apareció muerto en su villa. En ese momento, todos estaban en algún lugar de la casa. Averigua dónde y sabrás quién lo hizo.',
  'The clues': 'Las pistas', 'House rules': 'Reglas de la casa',
  'Floor plan': 'Plano de la casa', 'Pick a person, then tap a square': 'Elige a una persona y toca una casilla',
  'Pick a person, then tap a square to place them. Tap again to remove.': 'Elige a una persona y toca una casilla para colocarla. Tócala otra vez para quitarla.',
  'Nobody can stand there: that square is furniture.': 'Ahí no puede estar nadie: esa casilla es un mueble.',
  'Start over': 'Empezar de nuevo', 'Show me how a computer does it': 'Enséñame cómo lo hace un ordenador',
  '(no)': '(no)', '(victim)': '(víctima)',
  'Exactly one person in every row and every column.': 'Exactamente una persona en cada fila y en cada columna.',
  'Nobody can stand on a table, plant or bookshelf (the hatched squares). Chairs, rugs and beds are fine.': 'Nadie puede estar sobre una mesa, una planta o una estantería (las casillas rayadas). Sillas, alfombras y camas sí se pueden ocupar.',
  '“Beside” means the square next to it, up, down, left or right, in the same room.': '«Junto a» significa la casilla de al lado, arriba, abajo, a la izquierda o a la derecha, en la misma habitación.',
  'The murderer is the only person who was alone in a room with Victor.': 'El asesino es la única persona que estaba a solas con Victor en una habitación.',
  'Anna was standing on a rug.': 'Anna estaba de pie sobre una alfombra.',
  'Bruno was beside a table.': 'Bruno estaba junto a una mesa.',
  'Clara was in the bathroom.': 'Clara estaba en el baño.',
  'Diego was lying on a bed.': 'Diego estaba tumbado en una cama.',
  'Elena was next to a plant.': 'Elena estaba junto a una planta.',
  'Case solved in <b>{time}</b>. It was <b>{who}</b>, alone with Victor {where}. Now see how a computer does it in milliseconds ↓':
    'Caso resuelto en <b>{time}</b>. Fue <b>{who}</b>, a solas con Victor {where}. Mira ahora cómo lo hace un ordenador en milisegundos ↓',

  // ===== index.html: act 2 =====
  'Act 2': 'Acto 2', 'How a computer cracks the case': 'Cómo resuelve el caso un ordenador',
  "It doesn't guess and it doesn't get tired. It turns every clue into a rule that rules out possibilities, then lets a solver search what's left.":
    'No adivina y no se cansa. Convierte cada pista en una regla que descarta posibilidades y deja que un solver busque entre lo que queda.',
  'Floor plan showing where each suspect could still be': 'Plano que muestra dónde podría estar todavía cada sospechoso',
  'Show the maths': 'Ver las matemáticas', 'Back': 'Atrás', 'Next clue': 'Siguiente pista', 'Solve it': 'Resolverlo', 'Start again': 'Volver a empezar',
  'Step {i} of {n}': 'Paso {i} de {n}', 'r{i}c{j}': 'f{i}c{j}',
  'Start: anyone could be almost anywhere': 'Inicio: cualquiera podría estar casi en cualquier sitio',
  'Each suspect could stand on any of the {n} free squares. The computer gives each person a yes/no switch for every square: x = 1 means “this person stands here”.':
    'Cada sospechoso podría estar en cualquiera de las {n} casillas libres. El ordenador da a cada persona un interruptor de sí/no para cada casilla: x = 1 significa «esta persona está aquí».',
  'x[person, square] ∈ {0, 1}\nfor every person: Σ over squares x[person, square] = 1': 'x[persona, casilla] ∈ {0, 1}\npara cada persona: Σ sobre las casillas x[persona, casilla] = 1',
  'Clue {k}: {text}': 'Pista {k}: {text}',
  'Only 1 square fits, so every other switch for {p} is turned off.': 'Solo encaja 1 casilla, así que se apagan todos los demás interruptores de {p}.',
  'Only {m} squares fit, so every other switch for {p} is turned off.': 'Solo encajan {m} casillas, así que se apagan todos los demás interruptores de {p}.',
  'Add the house rules and search': 'Añadir las reglas de la casa y buscar',
  'One person per row and per column, and the victim shares a room with exactly one person. The solver combines all the rules and searches what’s left. Only one arrangement survives.':
    'Una persona por fila y por columna, y la víctima comparte habitación con exactamente una persona. El solver combina todas las reglas y busca entre lo que queda. Solo sobrevive una colocación.',
  "for every row:     Σ x[·, square in row] = 1\nfor every column:  Σ x[·, square in column] = 1\nVictor's room holds exactly one other person":
    'para cada fila:     Σ x[·, casilla de la fila] = 1\npara cada columna:  Σ x[·, casilla de la columna] = 1\nla habitación de Victor tiene exactamente otra persona',
  'Possible arrangements: <b>1</b>. It was <b>{who}</b>.': 'Colocaciones posibles: <b>1</b>. Fue <b>{who}</b>.',
  'Possible placements still open: <b>{n}</b>': 'Colocaciones que siguen abiertas: <b>{n}</b>',

  // ===== index.html: act 3 =====
  'Act 3': 'Acto 3', 'Why not just do it by hand?': '¿Por qué no hacerlo a mano?',
  'Six suspects is a nice puzzle. Real problems have hundreds of people, machines or trucks, and the number of possibilities explodes.':
    'Seis sospechosos son un buen pasatiempo. Los problemas reales tienen cientos de personas, máquinas o camiones, y el número de posibilidades se dispara.',
  'Size of the house:': 'Tamaño de la casa:',
  'Ways to place everyone, one per row and one per column:': 'Formas de colocar a todos, uno por fila y uno por columna:',
  'checking a billion arrangements per second, one by one': 'revisando mil millones de colocaciones por segundo, una a una',
  'for an optimization solver, in the tests behind this demo: it never looks at most of them': 'para un solver de optimización, en las pruebas de esta demo: la mayoría ni siquiera las mira',
  'Proof, not luck': 'Demostración, no suerte',
  'The solver also proves there is no other answer, or that no answer exists at all.': 'El solver también demuestra que no hay otra respuesta, o que no existe ninguna.',
  'Less than a second': 'Menos de un segundo', '1 minute': '1 minuto', '{n} minutes': '{n} minutos', '{n} days': '{n} días', '{n} years': '{n} años',
  '{n} × the age of the universe': '{n} × la edad del universo',
  'A few milliseconds': 'Unos milisegundos', 'About 0.1 s': 'Unos 0,1 s', 'Under half a second': 'Menos de medio segundo', 'Under a second': 'Menos de un segundo',

  // ===== index.html: act 4 =====
  'Act 4': 'Acto 4', 'Now swap the suspects for your staff': 'Ahora cambia a los sospechosos por tu plantilla',
  "Behind the puzzle there's a very ordinary business problem: put the right person in the right place at the right time, without breaking any rules.":
    'Detrás del puzzle hay un problema de empresa muy corriente: poner a la persona adecuada en el sitio adecuado en el momento adecuado, sin saltarse ninguna regla.',
  'Suspects': 'Sospechosos', 'Employees': 'Empleados', 'Squares of the house': 'Casillas de la casa', 'Shifts in the week': 'Turnos de la semana',
  'One per row and column': 'Uno por fila y columna', 'Every shift covered, one shift a day each': 'Todos los turnos cubiertos, un turno al día por persona',
  'Clues': 'Pistas', 'Requests and labour rules': 'Peticiones y normas laborales', 'Who did it?': '¿Quién fue?', 'Who works when?': '¿Quién trabaja cuándo?',
  'Morning': 'Mañana', 'Afternoon': 'Tarde', 'Night': 'Noche', 'Day off': 'Libre',
  'Mon': 'Lun', 'Tue': 'Mar', 'Wed': 'Mié', 'Thu': 'Jue', 'Fri': 'Vie', 'Sat': 'Sáb', 'Sun': 'Dom',
  'off?': '¿libre?', 'day off requested': 'pide el día libre',
  'Tap a square to ask for that day off. Needed every day: 2 mornings, 2 afternoons, 1 night.': 'Toca una casilla para pedir ese día libre. Cada día hacen falta 2 mañanas, 2 tardes y 1 noche.',
  '<b>Rest after nights.</b> Nobody works a morning straight after a night.': '<b>Descanso tras la noche.</b> Nadie trabaja de mañana justo después de una noche.',
  '<b>At most 2 nights</b> per person each week.': '<b>Como mucho 2 noches</b> por persona y semana.',
  '<b>At most 5 working days</b> per person.': '<b>Como mucho 5 días de trabajo</b> por persona.',
  'Build the roster': 'Generar el cuadrante', 'Clear requests': 'Borrar peticiones', 'Solving…': 'Resolviendo…',
  '<b>No roster can satisfy these rules.</b> The model proves it in {ms} ms.': '<b>Ningún cuadrante cumple estas reglas.</b> El modelo lo demuestra en {ms} ms.',
  'With 5 working days each, 6 people cover 30 shifts, but the week needs 35. Untick that rule, or hire someone.': 'Con 5 días de trabajo cada una, 6 personas cubren 30 turnos, pero la semana necesita 35. Desmarca esa regla o contrata a alguien.',
  '<b>{ok} of {all} day-off requests granted</b>, every shift covered and every rule respected. Solved in {ms} ms, out of about 10<sup>25</sup> possible rosters.':
    '<b>{ok} de {all} peticiones de día libre concedidas</b>, todos los turnos cubiertos y todas las reglas respetadas. Resuelto en {ms} ms, entre unos 10<sup>25</sup> cuadrantes posibles.',
  'The model also proves that granting more is impossible: look at the red squares.': 'Además, el modelo demuestra que no se pueden conceder más: mira las casillas rojas.',
  'The solver could not be downloaded (is the network blocking cdn.jsdelivr.net?).': 'No se pudo descargar el solver (¿la red bloquea cdn.jsdelivr.net?).',

  // ===== index.html: closing and footer =====
  'Case closed': 'Caso cerrado', 'This is Operations Research': 'Esto es Investigación Operativa',
  'Describe your decisions, your rules and what you care about. A mathematical model and a solver find the best plan, prove it, and redo it in seconds when something changes.':
    'Describe tus decisiones, tus reglas y lo que te importa. Un modelo matemático y un solver encuentran el mejor plan, lo demuestran y lo rehacen en segundos cuando algo cambia.',
  'Look under the hood': 'Ver las tripas', 'Share this case': 'Compartir este caso', 'Link copied': 'Enlace copiado',
  'Six suspects, five clues. Can you beat the algorithm?': 'Seis sospechosos, cinco pistas. ¿Puedes ganar al algoritmo?',
  'Scheduling': 'Planificación de horarios', 'Shifts, crews, classes, surgeries, maintenance windows.': 'Turnos, tripulaciones, clases, quirófanos, ventanas de mantenimiento.',
  'Logistics': 'Logística', 'Routes, loads, warehouses, deliveries.': 'Rutas, cargas, almacenes, entregas.',
  'Production': 'Producción', 'What to make, when, and on which machine.': 'Qué fabricar, cuándo y en qué máquina.',
  'Planning': 'Planificación', 'Budgets, portfolios, capacity, inventory.': 'Presupuestos, carteras, capacidad, inventario.',
  '<b style="color:#f2f1ec">About the puzzle.</b> The game on this page is inspired by <a href="https://murdoku.com/" target="_blank" rel="noopener">Murdoku</a>, the “sudoku meets murder mystery” puzzles created by Manuel Garand. Murdoku™ is a trademark of Digivoid Studios Inc. This site is an independent, non-commercial educational demonstration of optimization techniques; it is not affiliated with, sponsored or endorsed by Manuel Garand or Digivoid Studios Inc. The case, characters, floor plan and roster on this page are original. To play the real puzzles and get the books, visit <a href="https://murdoku.com/" target="_blank" rel="noopener">murdoku.com</a>.':
    '<b style="color:#f2f1ec">Sobre el puzzle.</b> El juego de esta página está inspirado en <a href="https://murdoku.com/" target="_blank" rel="noopener">Murdoku</a>, los puzzles que mezclan sudoku y misterio creados por Manuel Garand. Murdoku™ es una marca de Digivoid Studios Inc. Este sitio es una demostración educativa, independiente y sin ánimo de lucro, de técnicas de optimización; no está vinculado a Manuel Garand ni a Digivoid Studios Inc., ni patrocinado ni avalado por ellos. El caso, los personajes, el plano y el cuadrante de esta página son originales. Para jugar a los puzzles auténticos y conseguir los libros, visita <a href="https://murdoku.com/" target="_blank" rel="noopener">murdoku.com</a>.',
  'Provided as is, for teaching and demonstration. Made by Miguel Ortega Mier (Universidad Politécnica de Madrid). Solver: <a href="https://highs.dev/" target="_blank" rel="noopener">HiGHS</a>, open source.':
    'Se ofrece tal cual, con fines docentes y de demostración. Hecho por Miguel Ortega Mier (Universidad Politécnica de Madrid). Solver: <a href="https://highs.dev/" target="_blank" rel="noopener">HiGHS</a>, de código abierto.',

  // ===== lab.html =====
  'Under the hood · Whodunit, Optimized': 'Las tripas · Whodunit, Optimized',
  '← Back to the story': '← Volver a la historia',
  'Draw any case, write its clues, and see the integer program that solves it.': 'Dibuja cualquier caso, escribe sus pistas y mira el programa entero que lo resuelve.',
  '1 · Board': '1 · Tablero', '2 · Clues': '2 · Pistas', '3 · Solve': '3 · Resolver', 'Board': 'Tablero',
  'Crime scene': 'Escena del crimen',
  'Pick a brush and paint on the grid: rooms first, then furniture. Hatched squares cannot be occupied.': 'Elige un pincel y pinta sobre la cuadrícula: primero las habitaciones, después los muebles. Las casillas rayadas no se pueden ocupar.',
  'Size': 'Tamaño', 'Brush': 'Pincel', 'Rooms': 'Habitaciones', 'Objects': 'Objetos', '+ Add': '+ Añadir',
  'With the object brush, tap a square to place the chosen object; tap again to remove it.': 'Con el pincel de objetos, toca una casilla para colocar el objeto elegido; tócala otra vez para quitarlo.',
  'People': 'Personas', 'Match grid size': 'Ajustar al tamaño', 'As many as rows. Mark the victim.': 'Tantas como filas. Marca a la víctima.',
  'File': 'Archivo', 'Load example': 'Cargar ejemplo', 'Empty board': 'Tablero vacío', 'Copy JSON': 'Copiar JSON',
  'Edit the JSON by hand': 'Editar el JSON a mano', 'Apply JSON': 'Aplicar JSON',
  'Write them as they appear in the puzzle, one per line, in any language. Built-in rules, or an AI model if you prefer, translate them into constraints you can review before solving.':
    'Escríbelas como aparecen en el puzzle, una por línea, en cualquier idioma. Unas reglas integradas, o un modelo de IA si lo prefieres, las traducen a restricciones que puedes revisar antes de resolver.',
  'Anna was standing on a rug.\nBruno was exactly one row north of Clara.': 'Anna estaba sobre una alfombra.\nBruno estaba exactamente una fila al norte de Clara.',
  'Interpreter': 'Intérprete', 'Rules (no AI, no key)': 'Reglas (sin IA, sin clave)', 'Claude (inside claude.ai)': 'Claude (dentro de claude.ai)',
  'Pollinations (AI, no key needed)': 'Pollinations (IA, sin clave)', 'Groq (AI, free key)': 'Groq (IA, clave gratuita)', 'Anthropic (AI, paid key)': 'Anthropic (IA, clave de pago)',
  'Rules first, AI only for what they miss': 'Primero las reglas, la IA solo para lo que no entiendan',
  'Model': 'Modelo', 'API key': 'Clave de la API', 'API key ({hint})': 'Clave de la API ({hint})', 'Forget key': 'Olvidar clave',
  'optional key (sk_… or pk_…)': 'clave opcional (sk_… o pk_…)', 'gsk_…': 'gsk_…', 'sk-ant-…': 'sk-ant-…',
  'Interpret clues': 'Interpretar pistas', 'Constraints': 'Restricciones',
  'Rows are numbered from the top (north) down; columns from the left (west). “Beside” means an orthogonally adjacent square in the same room.':
    'Las filas se numeran de arriba (norte) abajo y las columnas de izquierda (oeste) a derecha. «Junto a» significa una casilla contigua en horizontal o vertical dentro de la misma habitación.',
  'Edit constraints as JSON': 'Editar las restricciones en JSON', 'Apply': 'Aplicar',
  'Types: <code>room</code>, <code>row</code>, <code>col</code>, <code>on</code>, <code>beside</code> (person p), <code>sameRoom</code>, <code>adjacent</code>, <code>rowLess</code>, <code>colLess</code> (p and q; accept <code>"neg": true</code>), <code>rowDiff</code>/<code>colDiff</code> (p, q, d = row(p) − row(q)), <code>alone</code> (p), <code>aloneWith</code> (p, q), <code>roomCount</code> (room, count), <code>company</code> (p, count, <code>suspects: true</code> if they are suspects, so not the victim). <code>room</code> and <code>obj</code> accept a list for “X or Y” (with <code>neg</code>: “neither X nor Y”); <code>room</code>, <code>row</code>, <code>col</code>, <code>on</code> and <code>beside</code> accept <code>"only": true</code> (nobody else is there).':
    'Tipos: <code>room</code>, <code>row</code>, <code>col</code>, <code>on</code>, <code>beside</code> (persona p), <code>sameRoom</code>, <code>adjacent</code>, <code>rowLess</code>, <code>colLess</code> (p y q; admiten <code>"neg": true</code>), <code>rowDiff</code>/<code>colDiff</code> (p, q, d = fila(p) − fila(q)), <code>alone</code> (p), <code>aloneWith</code> (p, q), <code>roomCount</code> (room, count), <code>company</code> (p, count, <code>suspects: true</code> si son sospechosos y, por tanto, no la víctima). <code>room</code> y <code>obj</code> admiten una lista para «X o Y» (con <code>neg</code>: «ni X ni Y»); <code>room</code>, <code>row</code>, <code>col</code>, <code>on</code> y <code>beside</code> admiten <code>"only": true</code> (nadie más está ahí).',
  'Solve': 'Resolver',
  'Binary variables x<sub>p,i,j</sub> = 1 if person p stands on square (i, j). Rules: one square per person, one person per row and per column, blocked squares empty, and exactly one other person in the victim’s room.':
    'Variables binarias x<sub>p,i,j</sub> = 1 si la persona p ocupa la casilla (i, j). Reglas: una casilla por persona, una persona por fila y por columna, casillas bloqueadas vacías y exactamente otra persona en la habitación de la víctima.',
  'Engine': 'Motor', 'Integer program · HiGHS': 'Programa entero · HiGHS', 'Constraint search': 'Búsqueda con restricciones', 'Check uniqueness': 'Comprobar unicidad',
  'Show the integer program (LP format)': 'Ver el programa entero (formato LP)', 'Copy model': 'Copiar modelo',
  'Inspired by <a href="https://murdoku.com/" target="_blank" rel="noopener">Murdoku</a> by Manuel Garand. Murdoku™ is a trademark of Digivoid Studios Inc. This is an independent, non-commercial educational demo, not affiliated with or endorsed by them. Provided as is.':
    'Inspirado en <a href="https://murdoku.com/" target="_blank" rel="noopener">Murdoku</a>, de Manuel Garand. Murdoku™ es una marca de Digivoid Studios Inc. Esta es una demo educativa independiente y sin ánimo de lucro, sin vínculo con ellos ni aval suyo. Se ofrece tal cual.',
  'Row {i}, column {j}': 'Fila {i}, columna {j}', 'row {i}, col {j}': 'fila {i}, col. {j}',
  '<b>{who}</b> was alone with {victim}: the murderer.': '<b>{who}</b> estaba a solas con {victim}: es el asesino.',
  'Paint {x}': 'Pintar {x}', 'Room name': 'Nombre de la habitación', 'Colour': 'Color', 'Delete': 'Eliminar', 'Place {x}': 'Colocar {x}',
  'Object name': 'Nombre del objeto', 'Icon': 'Icono', 'walkable': 'se pisa', 'Name': 'Nombre', 'victim': 'víctima',
  'chair': 'silla', 'rug': 'alfombra', 'bed': 'cama', 'table': 'mesa', 'plant': 'planta', 'shelf': 'estantería', 'TV': 'tele', 'car': 'coche', 'puddle': 'charco', 'generic': 'genérico',
  'There are {a} people and {b} rows: they must match.': 'Hay {a} personas y {b} filas: tienen que coincidir.',
  'Room': 'Habitación', 'Object': 'Objeto', 'Person': 'Persona', 'Room {n}': 'Habitación {n}', 'Object {n}': 'Objeto {n}', 'Person {n}': 'Persona {n}',
  'missing fields: n, rooms, cellRoom, people…': 'faltan campos: n, rooms, cellRoom, people…',
  'Applied.': 'Aplicado.', 'Invalid JSON: {why}': 'JSON no válido: {why}', 'Could not read the file: {why}': 'No se pudo leer el archivo: {why}',
  'Copied': 'Copiado', 'Could not copy': 'No se pudo copiar', 'Delete clue': 'Eliminar pista',
  'No constraints yet. Write the clues above and press “Interpret clues”.': 'Todavía no hay restricciones. Escribe las pistas arriba y pulsa «Interpretar pistas».',
  'it must be a list': 'tiene que ser una lista',
  'Built-in rules for the usual clue patterns, in English or Spanish: on / beside an object, in a room, row or column, north / south / east / west of someone, next to, same or different room, alone, alone with, with another suspect, the only one on / in…, one room or another, nobody in a room. Instant, offline and free. Anything it does not understand is listed so you can rephrase it, write it as JSON, or let an AI handle it.':
    'Reglas integradas para las pistas habituales, en inglés o en español: sobre o junto a un objeto; en una habitación, fila o columna; al norte, sur, este u oeste de alguien; al lado de alguien; en la misma o distinta habitación; solo; a solas con; con otro sospechoso; el único sobre / en…; en una habitación u otra; nadie en una habitación. Instantáneo, sin conexión y gratis. Lo que no entienda aparece en una lista para que lo reformules, lo escribas en JSON o se lo pases a una IA.',
  'Uses Claude directly, because this page is open inside claude.ai. No key needed.': 'Usa Claude directamente, porque esta página está abierta dentro de claude.ai. No hace falta clave.',
  'Free and open source. Works without a key at a low rate (about one request every few seconds, shared per network), so a whole class on one wifi may hit the limit. A key from <a href="https://enter.pollinations.ai" target="_blank" rel="noopener">enter.pollinations.ai</a> raises it.':
    'Gratuito y de código abierto. Funciona sin clave a un ritmo bajo (aproximadamente una petición cada pocos segundos, compartida por red), así que una clase entera con la misma wifi puede agotar el límite. Una clave de <a href="https://enter.pollinations.ai" target="_blank" rel="noopener">enter.pollinations.ai</a> lo amplía.',
  'Free key, no card, at <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>. Fast and reliable, with per-minute and per-day limits.':
    'Clave gratuita, sin tarjeta, en <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a>. Rápido y fiable, con límites por minuto y por día.',
  'Paid key at <a href="https://console.anthropic.com/" target="_blank" rel="noopener">console.anthropic.com</a>.': 'Clave de pago en <a href="https://console.anthropic.com/" target="_blank" rel="noopener">console.anthropic.com</a>.',
  'Keys are stored only in this browser and sent straight to the provider; avoid shared computers.': 'Las claves se guardan solo en este navegador y se envían directamente al proveedor; evita los ordenadores compartidos.',
  'the reply contained no JSON': 'la respuesta no contenía JSON',
  'could not reach the provider (network or browser blocking?)': 'no se pudo contactar con el proveedor (¿la red o el navegador lo bloquean?)',
  'the provider’s rate limit was reached; wait a minute or use another interpreter': 'se ha alcanzado el límite de uso del proveedor; espera un minuto o usa otro intérprete',
  'HTTP error {n}': 'error HTTP {n}', 'Claude is not available here: choose another interpreter': 'Claude no está disponible aquí: elige otro intérprete',
  'enter the API key in the box below': 'escribe la clave de la API en el recuadro de abajo', 'Asking the AI…': 'Preguntando a la IA…',
  'AI: {why}.': 'IA: {why}.', 'no permission to ask Claude': 'sin permiso para consultar a Claude', 'too many requests, wait a moment': 'demasiadas peticiones, espera un momento',
  'Your constraints were not changed.': 'Tus restricciones no han cambiado.',
  '{n} constraints ({k} from the AI).': '{n} restricciones ({k} de la IA).', '{n} constraints.': '{n} restricciones.',
  'Not understood: {list}': 'Sin entender: {list}',
  '1 sentence only restates the house rules (already included).': '1 frase solo repite las reglas de la casa (ya incluidas).',
  '{k} sentences only restate the house rules (already included).': '{k} frases solo repiten las reglas de la casa (ya incluidas).', 'Review them, then go to Solve.': 'Revísalas y pasa a Resolver.',
  'could not load {src}': 'no se pudo cargar {src}', 'Loading HiGHS…': 'Cargando HiGHS…',
  'Could not load HiGHS ({why}). Try the constraint search engine.': 'No se pudo cargar HiGHS ({why}). Prueba el motor de búsqueda con restricciones.',
  '{nv} binary variables · {nc} constraints': '{nv} variables binarias · {nc} restricciones',
  'status': 'estado', 'time': 'tiempo', 'time · {n} nodes': 'tiempo · {n} nodos', 'murderer': 'asesino', 'unique solution': 'solución única', 'Yes': 'Sí', 'No': 'No',
  'Optimal': 'Óptimo', 'Infeasible': 'Infactible', 'Search limit': 'Límite de búsqueda',
  'No arrangement satisfies every clue. Check the scene (too many blocked squares? rooms painted right?) and how the clues were translated.':
    'Ninguna colocación cumple todas las pistas. Revisa la escena (¿demasiadas casillas bloqueadas?, ¿habitaciones bien pintadas?) y cómo se han traducido las pistas.',
  'Adding the cut Σ x<sub>p,c*(p)</sub> ≤ {k}, which excludes this solution, makes the model infeasible: the solution is unique.':
    'Al añadir el corte Σ x<sub>p,c*(p)</sub> ≤ {k}, que excluye esta solución, el modelo se vuelve infactible: la solución es única.',
  'Exhaustive search finds no other solution: it is unique.': 'La búsqueda exhaustiva no encuentra otra solución: es única.',
  'There is at least one other solution: clues are missing or one was mistranslated.': 'Hay al menos otra solución: faltan pistas o alguna se ha traducido mal.',
  'Show the first': 'Ver la primera', 'Show the other': 'Ver la otra',
  'The search hit its node limit before confirming uniqueness; use the integer program.': 'La búsqueda llegó a su límite de nodos antes de confirmar la unicidad; usa el programa entero.',
  'Position': 'Posición',
  // lab.html: my cases
  'My cases': 'Mis casos', 'Case name': 'Nombre del caso', 'Save': 'Guardar', 'Save changes': 'Guardar cambios', 'Overwrite': 'Sobrescribir',
  'Saved ✓': 'Guardado ✓', 'Unsaved changes': 'Cambios sin guardar', 'Open': 'Abrir', 'Download': 'Descargar', 'Undo': 'Deshacer',
  'Download {x}': 'Descargar {x}', 'Delete {x}': 'Eliminar {x}', 'case': 'caso',
  '{n}×{n} · {k} clues · {when}': '{n}×{n} · {k} pistas · {when}',
  'No saved cases yet. Give this one a name and press “Save”.': 'Todavía no hay casos guardados. Ponle un nombre a este y pulsa «Guardar».',
  'Give the case a name first.': 'Primero ponle un nombre al caso.',
  'Could not save: this browser is not allowing storage (private window or full?). Use “Download” instead.': 'No se pudo guardar: este navegador no permite almacenar datos (¿ventana privada o espacio lleno?). Usa «Descargar».',
  'Saved “{x}”.': 'Guardado «{x}».', 'Opened “{x}”.': 'Abierto «{x}».', 'Deleted “{x}”.': 'Eliminado «{x}».', 'Restored “{x}”.': 'Recuperado «{x}».',
  'Could not open “{x}”: {why}': 'No se pudo abrir «{x}»: {why}',
  'There is nothing to back up yet.': 'Todavía no hay nada que copiar.',
  '{k} cases added to “My cases”.': '{k} casos añadidos a «Mis casos».',
  'Download all (backup)': 'Descargar todos (copia de seguridad)', 'Download (.json)': 'Descargar (.json)',
  'Saved in this browser only. Download a file to keep a copy or to move your cases to another computer; upload it below to get them back.':
    'Se guardan solo en este navegador. Descarga un archivo para tener una copia o para llevar tus casos a otro ordenador; súbelo abajo para recuperarlos.',
  'Upload a case or a backup (.json)': 'Subir un caso o una copia de seguridad (.json)',
  // lab.html: the model in LaTeX (latex.js)
  'Show the model in LaTeX (symbolic)': 'Ver el modelo en LaTeX (simbólico)', 'Copy LaTeX': 'Copiar LaTeX', 'Download .tex': 'Descargar .tex',
  'The same model written with sets and sums, ready for a class handout.': 'El mismo modelo escrito con conjuntos y sumatorios, listo para unos apuntes de clase.',
  'The formula viewer could not be loaded, so the LaTeX source is shown.': 'No se pudo cargar el visor de fórmulas, así que se muestra el código LaTeX.',
  'Sets and data': 'Conjuntos y datos', 'Variables': 'Variables', 'Auxiliary expressions (not variables)': 'Expresiones auxiliares (no son variables)',
  'Objective': 'Función objetivo', 'Uniqueness check': 'Comprobación de unicidad', 'No clues yet.': 'Todavía no hay pistas.',
  'People (the victim is v) and walkable squares; blocked squares have no variable': 'Personas (la víctima es v) y casillas pisables; las casillas bloqueadas no tienen variable',
  'Squares c = (i, j): row i from the top, column j from the left': 'Casillas c = (i, j): fila i desde arriba, columna j desde la izquierda',
  'Rooms, and the squares of each room': 'Habitaciones y casillas de cada habitación',
  'Neighbours of a square: up, down, left or right, in the same room': 'Vecinas de una casilla: arriba, abajo, izquierda o derecha, en la misma habitación',
  '1 if person p stands on square c': '1 si la persona p está en la casilla c',
  'Person p is in room r': 'La persona p está en la habitación r', 'Row and column of person p': 'Fila y columna de la persona p',
  'row': 'fila', 'col': 'col', 'that can be stood on': 'pisable',
  'There is nothing to optimise: any arrangement that meets every rule is a solution': 'No hay nada que optimizar: cualquier colocación que cumpla todas las reglas es una solución',
  'Each person stands on exactly one square': 'Cada persona está en exactamente una casilla',
  'Exactly one person in every row and every column': 'Exactamente una persona en cada fila y en cada columna',
  'The victim’s room holds exactly one other person, the murderer (N works as a big M)': 'En la habitación de la víctima hay exactamente otra persona, el asesino (N hace de M grande)',
  'With a solution c*(p) found, add this cut and solve again: if the model becomes infeasible, the solution is unique': 'Con una solución c*(p) ya encontrada, se añade este corte y se resuelve de nuevo: si el modelo se vuelve infactible, la solución es única',
  'Integer programming model of the case': 'Modelo de programación lineal entera del caso',
  'Data: floor plan': 'Datos: plano', 'Each square shows its room; a dagger marks a square that cannot be occupied.': 'Cada casilla muestra su habitación; la cruz marca las casillas que no se pueden ocupar.',
  'Data: squares of each clue set': 'Datos: casillas de cada conjunto de las pistas',
  // lab.html: how this site works (architecture) and solver links
  'How this site works': 'Cómo funciona esta web',
  'Everything happens in your browser: there is no server of ours and no database. These are the pieces and where each one runs.':
    'Todo ocurre en tu navegador: no hay un servidor nuestro ni base de datos. Estas son las piezas y dónde se ejecuta cada una.',
  'How this site works: the clues are interpreted, turned into constraints and solved inside your browser': 'Cómo funciona esta web: las pistas se interpretan, se convierten en restricciones y se resuelven dentro de tu navegador',
  'Your browser': 'Tu navegador', 'everything runs here, on your computer': 'todo se ejecuta aquí, en tu ordenador',
  'AI provider (optional)': 'Proveedor de IA (opcional)', 'only if you choose it': 'solo si lo eliges',
  'GitHub Pages': 'GitHub Pages', 'serves the page files': 'sirve los archivos',
  'jsDelivr CDN': 'CDN jsDelivr', 'HiGHS (WASM) and KaTeX': 'HiGHS (WASM) y KaTeX',
  'Board editor': 'Editor del tablero', 'rooms and furniture': 'habitaciones y muebles',
  'Clue text': 'Texto de las pistas', 'any language': 'en cualquier idioma',
  'rules or AI': 'reglas o IA',
  'Structured clues': 'Pistas estructuradas', 'JSON, editable': 'JSON, editable',
  'Model builder': 'Generador del modelo', 'sets → constraints': 'conjuntos → restricciones',
  'HiGHS': 'HiGHS', 'integer program (WASM)': 'programa entero (WASM)',
  'backtracking in core.js': 'vuelta atrás en core.js',
  'Solution': 'Solución', '+ uniqueness cut': '+ corte de unicidad',
  'Results': 'Resultados', 'board, LP and LaTeX': 'tablero, LP y LaTeX',
  'Browser storage': 'Almacenamiento del navegador', 'my cases, language and API keys (localStorage)': 'mis casos, idioma y claves de API (localStorage)',
  'Your files': 'Tus archivos', 'case .json and model .tex, downloaded or uploaded': 'casos .json y modelo .tex, descargados o subidos',
  'outside services (only downloads, or the AI you choose)': 'servicios externos (solo descargas, o la IA que elijas)',
  'interpreting the clues': 'interpretación de las pistas', 'model and solvers': 'modelo y solvers', 'your data': 'tus datos',
  '<b>Loading the page.</b> GitHub Pages serves plain HTML, CSS and JavaScript files. Nothing is installed and nothing runs on a server.':
    '<b>Cargar la página.</b> GitHub Pages sirve archivos HTML, CSS y JavaScript sin más. No se instala nada y nada se ejecuta en un servidor.',
  '<b>From clues to constraints.</b> The rule-based interpreter (<code>parser.js</code>) runs on your computer. Only if you choose an AI interpreter are the clue sentences, with the names of the people, rooms and furniture, sent to that provider, which answers with the structured clues.':
    '<b>De las pistas a las restricciones.</b> El intérprete de reglas (<code>parser.js</code>) se ejecuta en tu ordenador. Solo si eliges un intérprete con IA se envían a ese proveedor las frases de las pistas, con los nombres de las personas, las habitaciones y los muebles, y él responde con las pistas estructuradas.',
  '<b>Building the model.</b> <code>core.js</code> turns each structured clue into a set of squares and linear constraints and writes the integer program in LP format; <code>latex.js</code> writes the same model in symbolic LaTeX.':
    '<b>Construir el modelo.</b> <code>core.js</code> convierte cada pista estructurada en un conjunto de casillas y en restricciones lineales, y escribe el programa entero en formato LP; <code>latex.js</code> escribe el mismo modelo en LaTeX simbólico.',
  '<b>Solving.</b> HiGHS, an open-source solver for integer programs compiled to WebAssembly, is downloaded once from jsDelivr and runs inside your browser: the model never leaves your computer. The other engine is a constraint search with backtracking, written in <code>core.js</code>. Uniqueness is checked by adding a cut that excludes the solution found and solving again.':
    '<b>Resolver.</b> HiGHS, un solver de código abierto para programas enteros compilado a WebAssembly, se descarga una vez desde jsDelivr y se ejecuta dentro de tu navegador: el modelo nunca sale de tu ordenador. El otro motor es una búsqueda con restricciones y vuelta atrás, escrita en <code>core.js</code>. La unicidad se comprueba añadiendo un corte que excluye la solución encontrada y resolviendo de nuevo.',
  '<b>Saving.</b> Your cases, the language and any API keys stay in this browser (localStorage). To keep them or move them to another computer, download them as files.':
    '<b>Guardar.</b> Tus casos, el idioma y las claves de API se quedan en este navegador (localStorage). Para conservarlos o llevarlos a otro ordenador, descárgalos como archivos.',
  'Solvers: <a href="https://highs.dev/" target="_blank" rel="noopener">HiGHS</a> for the integer program, run in the browser through <a href="https://github.com/lovasoa/highs-js" target="_blank" rel="noopener">highs-js</a> (WebAssembly); the constraint search is our own code, <a href="https://github.com/miguelortegamier/whodunit-optimized/blob/main/core.js" target="_blank" rel="noopener">core.js</a>. Formulas: <a href="https://katex.org/" target="_blank" rel="noopener">KaTeX</a>. Source code: <a href="https://github.com/miguelortegamier/whodunit-optimized" target="_blank" rel="noopener">github.com/miguelortegamier/whodunit-optimized</a>.':
    'Solvers: <a href="https://highs.dev/" target="_blank" rel="noopener">HiGHS</a> para el programa entero, ejecutado en el navegador mediante <a href="https://github.com/lovasoa/highs-js" target="_blank" rel="noopener">highs-js</a> (WebAssembly); la búsqueda con restricciones es código propio, <a href="https://github.com/miguelortegamier/whodunit-optimized/blob/main/core.js" target="_blank" rel="noopener">core.js</a>. Fórmulas: <a href="https://katex.org/" target="_blank" rel="noopener">KaTeX</a>. Código fuente: <a href="https://github.com/miguelortegamier/whodunit-optimized" target="_blank" rel="noopener">github.com/miguelortegamier/whodunit-optimized</a>.',
  // core.js validation messages
  'There are {N} people but the grid is {n}×{n}: they must match (one per row and column).': 'Hay {N} personas pero la cuadrícula es de {n}×{n}: tienen que coincidir (una por fila y columna).',
  'Mark who the victim is.': 'Marca quién es la víctima.', 'Unknown person: “{name}”': 'Persona desconocida: «{name}»', 'Unknown room: “{name}”': 'Habitación desconocida: «{name}»',
  'Unknown object: “{name}”': 'Objeto desconocido: «{name}»', 'Clue {i}: row {k} out of range': 'Pista {i}: la fila {k} está fuera de rango', 'Clue {i}: column {k} out of range': 'Pista {i}: la columna {k} está fuera de rango',
};
if (typeof module !== 'undefined') module.exports = I18N_ES;
