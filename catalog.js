// ===== Furniture catalog: icon, English name, whether a person can stand on it, and words for the clue interpreter =====
// Names are English (the page translates them with t); synonyms are lower case, without accents, in English and Spanish.
// Plurals (+s, +es) are added by the interpreter. Avoid words that are also room names (e.g. Spanish “cocina”).
const Catalog = (() => {
  const ICONS = {
    chair: '<path d="M7 3v9h10V3M6 12h12v3H6zM7 15v6M17 15v6"/>',
    armchair: '<path d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 11h4v5h10v-5h4v7H3zM5 18v2M19 18v2"/>',
    sofa: '<path d="M4 10V7h16v3M2 10h4v4h12v-4h4v6H2zM4 16v3M20 16v3"/>',
    bench: '<path d="M3 10h18M4 14h16M6 10v8M18 10v8"/>',
    stool: '<path d="M6 8h12M8 8l-2 12M16 8l2 12M7 14h10"/>',
    rug: '<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M7 8h10v8H7zM2 7h2M2 12h2M2 17h2M20 7h2M20 12h2M20 17h2"/>',
    mat: '<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M6 11h12M6 13h12"/>',
    bed: '<path d="M3 19V7M3 14h18v5M21 14v-2a2 2 0 0 0-2-2h-8v4M6 13a2 2 0 1 0 0-.1"/>',
    hammock: '<path d="M3 5v14M21 5v14M3 8c4 7 14 7 18 0"/>',
    bathtub: '<path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
    shower: '<path d="M6 21V7a3 3 0 0 1 6 0M9 10h7M10 14v1M13 14v1M16 14v1M11 17v1M14 17v1"/>',
    table: '<path d="M3 9h18M5 9v11M19 9v11M3 9l2-3h14l2 3"/>',
    desk: '<path d="M3 8h18M4 8v12M20 8v12M14 8v6h6"/>',
    counter: '<path d="M3 9h18v11H3zM3 13h18M8 13v7M16 13v7"/>',
    shelf: '<rect x="5" y="3" width="14" height="18"/><path d="M5 9h14M5 15h14M8 6v3M11 12v3M9 18v3"/>',
    wardrobe: '<path d="M5 3h14v18H5zM12 3v18M10 11v2M14 11v2"/>',
    dresser: '<path d="M4 6h16v13H4zM4 10.5h16M4 15h16M11 8h2M11 12.5h2M11 17h2"/>',
    plant: '<path d="M8 14h8l-1 7H9zM12 14V8M12 8c-3 0-5-2-5-5 3 0 5 2 5 5M12 11c1-3 4-4 6-3-1 3-4 4-6 3"/>',
    tree: '<path d="M12 21v-6M12 15a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM9 21h6"/>',
    bush: '<path d="M4 18a4 4 0 0 1 2-7 5 5 0 0 1 9-2 4 4 0 0 1 4 9zM3 20h18"/>',
    sink: '<path d="M3 11h18a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM12 11V5a2 2 0 0 1 4 0M10 17v4h4v-4"/>',
    toilet: '<path d="M7 3h6v7H7zM5 10h12a5 5 0 0 1-5 5H9l1 6H6l1-6"/>',
    stove: '<path d="M4 4h16v16H4zM4 9h16M8 6.5h.01M12 6.5h.01M16 6.5h.01M9 13h6v4H9z"/>',
    fridge: '<path d="M6 3h12v18H6zM6 10h12M9 6v2M9 13v3"/>',
    piano: '<path d="M3 6h18v12H3zM3 11h18M7 11v7M11 11v7M15 11v7M9 11v4M13 11v4M17 11v4"/>',
    fireplace: '<path d="M3 5h18v3H3zM5 8v13M19 8v13M5 21h14M12 19c-2 0-3-1.5-3-3 0-2 3-3 3-5 1 1.5 3 3 3 5 0 1.5-1 3-3 3z"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="1"/><path d="M8 21h8M12 17v4"/>',
    statue: '<path d="M12 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM8 21h8M10 21l1-7h2l1 7M9 9h6l-1 5h-4z"/>',
    column: '<path d="M6 4h12M6 20h12M8 4v16M12 4v16M16 4v16"/>',
    lamp: '<path d="M9 3h6l3 7H6zM12 10v9M8 21h8"/>',
    car: '<path d="M3 16v-4l2-5h14l2 5v4zM3 16v3h3v-3M18 16v3h3v-3"/><circle cx="7" cy="13" r="1"/><circle cx="17" cy="13" r="1"/>',
    box: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
    water: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'
  };
  // [icon, English name, can be stood on, synonyms]
  const ITEMS = [
    ['chair', 'Chair', true, 'chair seat silla asiento'],
    ['armchair', 'Armchair', true, 'armchair sillon butaca'],
    ['sofa', 'Sofa', true, 'sofa couch settee'],
    ['bench', 'Bench', true, 'bench banco'],
    ['stool', 'Stool', true, 'stool taburete'],
    ['rug', 'Rug', true, 'rug carpet alfombra'],
    ['mat', 'Mat', true, 'mat doormat felpudo esterilla'],
    ['bed', 'Bed', true, 'bed cama'],
    ['hammock', 'Hammock', true, 'hammock hamaca'],
    ['bathtub', 'Bathtub', true, 'bathtub bath tub banera'],
    ['shower', 'Shower', true, 'shower ducha'],
    ['table', 'Table', false, 'table mesa'],
    ['desk', 'Desk', false, 'desk escritorio pupitre'],
    ['counter', 'Counter', false, 'counter worktop encimera mostrador barra'],
    ['shelf', 'Bookshelf', false, 'bookshelf bookcase shelf shelves estanteria libreria estante'],
    ['wardrobe', 'Wardrobe', false, 'wardrobe closet cupboard armario ropero'],
    ['dresser', 'Dresser', false, 'dresser drawers comoda cajonera'],
    ['plant', 'Plant', false, 'plant pot flower flowers planta maceta flor flores'],
    ['tree', 'Tree', false, 'tree arbol'],
    ['bush', 'Bush', false, 'bush hedge shrub arbusto seto'],
    ['sink', 'Sink', false, 'sink basin washbasin lavabo fregadero pila'],
    ['toilet', 'Toilet', false, 'toilet loo wc vater inodoro retrete'],
    ['stove', 'Stove', false, 'stove oven cooker hob horno fogones'],
    ['fridge', 'Fridge', false, 'fridge refrigerator nevera frigorifico'],
    ['piano', 'Piano', false, 'piano'],
    ['fireplace', 'Fireplace', false, 'fireplace hearth chimenea hogar'],
    ['tv', 'TV', false, 'tv television telly tele televisor'],
    ['statue', 'Statue', false, 'statue sculpture estatua escultura'],
    ['column', 'Column', false, 'column pillar columna pilar'],
    ['lamp', 'Lamp', false, 'lamp lampara'],
    ['car', 'Car', false, 'car coche auto automovil'],
    ['box', 'Box', false, 'box crate chest caja baul'],
    ['water', 'Pond', false, 'pond puddle fountain water estanque charco fuente agua']
  ].map(([icon, name, occ, syn]) => ({ icon, name, occ, syn: syn.split(' ') }));
  const byIcon = Object.fromEntries(ITEMS.map(x => [x.icon, x]));
  // words for an object of the board: its own name plus the synonyms of its icon
  const synonyms = icon => (byIcon[icon] ? byIcon[icon].syn : []);
  return { ICONS, ITEMS, byIcon, synonyms };
})();
if (typeof module !== 'undefined') module.exports = Catalog;
