import '@fontsource-variable/noto-serif-display/wdth.css';
import '@fontsource-variable/instrument-sans/wght.css';
import 'lenis/dist/lenis.css';
import './styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
