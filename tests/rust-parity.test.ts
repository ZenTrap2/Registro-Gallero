import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyBird, filterBirds, type BirdFilters } from "../src/data";
import { ancestryCycle } from "../src/ancestry";
import { startRust, rustCycle } from "../src/rust-engine";

test("RG-002 | paridad de filtros y ciclos con WebAssembly real", async () => {
  const base = emptyBird("2026-01-01");
  const birds = Array.from({ length: 10000 }, (_, i) => ({
    ...base, id: String(i), name: "Águila " + i, code: "RG-" + i,
    farmId: i % 2 ? "f" : "", weightKg: i % 3 ? "2.5" : "",
    pl: i % 4 ? String(i % 3) : "", breed: "B" + i % 5,
    birth: "2024-06-11", purpose: "C" + i % 7,
    father: i ? String(i - 1) : "", ancestry: {m: {name:"María"}},
    customValues: {zona:"Corral norte"}
  }));
  const db = { birds, events: [], farms: [{id:"f", name:"Orquídea", location:"", notes:"", contact:""}] };
  const blank: BirdFilters = {search:"", breed:"", status:"", farmId:"", month:"", year:"", purpose:"", minWeight:"", maxWeight:""};
  const cases = [
    {search:"AGUILA 98"}, {search:"maria"}, {search:"orquidea"}, {search:"Norte"},
    {search:"RG-1234"}, {pl:"unknown"}, {pl:"0"}, {farmId:"unassigned"},
    {farmId:"f", breed:"B2", pl:"2"}, {month:"06", year:"2024", purpose:"C1"},
    {minWeight:"2.5",maxWeight:"2.5"}, {maxWeight:"2"}, {status:"En tratamiento"}
  ];
  const run = () => cases.map(f => filterBirds(db,{...blank,...f}).map(b => b.id));
  const cyclic = [...birds];
  cyclic[0] = {...birds[0], ancestry:{m:{name:"test", birdId:"9999"}}} as typeof birds[number];
  const expected = run();
  expect(ancestryCycle(birds)).toBe(false);
  expect(ancestryCycle(cyclic)).toBe(true);
  expect(await startRust(readFileSync("src/generated/registro_bg.wasm"))).toBe(true);
  expect(run()).toEqual(expected);
  expect(rustCycle(birds)).toBe(false);
  expect(rustCycle(cyclic)).toBe(true);
  expect(filterBirds({...db,birds:[]},{...blank,search:"RG"})).toEqual([]);
}, 30000);
