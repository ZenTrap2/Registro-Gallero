import {startRust} from "./rust-engine";
import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import './style.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);

void startRust().then(ready => {
  document.documentElement.dataset.engine = ready ? "rust" : "typescript";
});
