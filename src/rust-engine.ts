import type { Bird, BirdFilters, Database } from "./data";
type Engine = typeof import("./generated/registro");
let engine: Engine | undefined;
let cache: { db: WeakRef<Database>; index: InstanceType<Engine["SearchIndex"]> } | undefined;

function fallback() {
  engine = undefined;
  if (typeof document !== "undefined") document.documentElement.dataset.engine = "typescript";
  cache = undefined;
  console.warn("Motor Rust no disponible. Se usará el motor local de la versión 1.");
}

export async function startRust(bytes?: BufferSource) {
  try {
    const module = await import("./generated/registro");
    await module.default(bytes ? { module_or_path: bytes } : undefined);
    engine = module;
    return true;
  } catch {
    fallback();
    return false;
  }
}

export function rustCycle(birds: Bird[]) {
  if (!engine) return;
  try {
    return engine.ancestry_cycle(JSON.stringify(birds.map(b => [
      b.id, [b.father, b.mother, ...Object.values(b.ancestry || {}).map(a => a.birdId)].filter(Boolean)
    ])));
  } catch { fallback(); }
}

export function rustFilter(db: Database, filters: BirdFilters, text: (b: Bird) => string) {
  if (!engine) return;
  try {
    if (cache?.db.deref() !== db) {
      cache?.index.free();
      cache = undefined;
      const rows = db.birds.map(b => ({
        search: text(b), breed: b.breed, status: b.status, farmId: b.farmId,
        pl: b.pl, purpose: b.purpose, birth: b.birth, weightKg: b.weightKg
      }));
      cache = { db: new WeakRef(db), index: new engine.SearchIndex(JSON.stringify(rows)) };
    }
    return Array.from(cache.index.find(JSON.stringify(filters)), i => db.birds[i]);
  } catch { fallback(); }
}
