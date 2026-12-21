import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { build } from "esbuild";
import assert from "node:assert/strict";

const base = "7ee877519a1b4bb0f0186f21afd43bbea9c2e79a";
const dir = mkdtempSync("./.compare-");
try {
  execFileSync("tar", ["-x", "-C", dir], {
    input: execFileSync("git", ["archive", base, "src"], {maxBuffer: 32e6})
  });
  async function load(source, name) {
    const outfile = dir + "/" + name + ".mjs";
    await build({stdin: {contents: source,resolveDir: process.cwd()}, bundle:true, outfile, format:"esm",platform:"node"});
    return import(new URL("../"+outfile, import.meta.url));
  }
  const old = await load('export * from "' + dir + '/src/data"', "old");
  const next = await load('export * from "./src/data";export * from "./src/rust-engine"', "next");
  assert(await next.startRust(readFileSync("src/generated/registro_bg.wasm")));
  const bird = old.emptyBird("2026-01-01");
  const db = {events:[],birds:Array.from({length:10000},(_,i)=>({
    ...bird,id:String(i),code:"RG-"+i,name:"Águila "+i,pl:String(i%4),weightKg:"2.4"
  }))};
  function measure(engine) {
    const times = [], ids = [];
    for(let i=0;i<=50;i++){
      const query = {search:"aguila "+(i%10)};
      const start = performance.now();
      const results = engine.filterBirds(db,query);
      times.push(performance.now()-start);
      ids.push(results.map(b=>b.id));
    }
    const first = times.shift();
    times.sort((a,b)=>a-b);
    console.log({first, median:times[25],p95:times[47]});
    return ids;
  }
  assert.deepEqual(measure(old),measure(next));
  assert.equal(next.rustCycle([]),false);
} finally { rmSync(dir,{recursive:true,force:true}); }
