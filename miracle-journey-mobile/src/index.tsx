import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';

// Get the app element and render
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  // @ts-ignore - Temporary fix for React types compatibility
  root.render(<App />);
}
