import React from 'react';
import { registerRootComponent } from 'expo';
import { CrashBoundary, CrashScreen, errorText } from './src/CrashGuard';

// Якщо помилка трапилась ще під час завантаження модулів (до першого екрана),
// показуємо її на екрані замість вильоту.
let Root: React.ComponentType;
try {
  const App = require('./App').default as React.ComponentType;
  Root = () => React.createElement(CrashBoundary, null, React.createElement(App));
} catch (e) {
  const text = errorText(e);
  Root = () => React.createElement(CrashScreen, { error: text, where: 'завантаження застосунку' });
}

registerRootComponent(Root);
