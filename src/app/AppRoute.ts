// src/app/App.ts
import type { ReactNode } from 'react';

export interface AppRoute {
  path: string;
  element: ReactNode;
}
