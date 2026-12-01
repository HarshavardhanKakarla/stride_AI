// Ensure crypto.getRandomValues exists in Hermes before uuid/v4 modules initialize
if (typeof globalThis.crypto !== 'object' || globalThis.crypto === null) {
  globalThis.crypto = {};
}
if (typeof globalThis.crypto.getRandomValues !== 'function') {
  globalThis.crypto.getRandomValues = function getRandomValues(typedArray) {
    for (let i = 0; i < typedArray.length; i += 1) {
      typedArray[i] = Math.floor(Math.random() * 256);
    }
    return typedArray;
  };
}

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
