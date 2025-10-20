// src/modules/private/home/routes.tsx
import type { AppRoute } from '../../../app/AppRoute';
import Home from './index';

export default [
  { path: '/', element: <Home/> },  
] as AppRoute[];