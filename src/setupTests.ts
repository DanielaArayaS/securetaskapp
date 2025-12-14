// setupTests.ts
import '@testing-library/jest-dom'; // esto funciona con Vitest

// Mock para window.matchMedia, que algunas librerías de Ionic/React usan
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
