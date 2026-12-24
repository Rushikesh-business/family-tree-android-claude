import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Trees from './Trees.tsx';
import './index.css';
import { isNative } from './native';

if (!isNative && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Trees />
  </StrictMode>
);
