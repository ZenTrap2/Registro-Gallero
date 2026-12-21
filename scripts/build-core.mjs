import {execFileSync} from 'node:child_process';
const run = (cmd,...args) => execFileSync(cmd,args,{stdio:'inherit'});
run('cargo','build','--locked','--manifest-path','core-rs/Cargo.toml','--target','wasm32-unknown-unknown','--release');
run('wasm-bindgen','--target','web','--out-dir','src/generated','core-rs/target/wasm32-unknown-unknown/release/registro.wasm');
