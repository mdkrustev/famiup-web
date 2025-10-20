// src/modules/private/dashboard/routes.tsx
import type { AppRoute } from '../../../app/AppRoute';
import Index from './index';

export default [
  { path: '/', element: <Index/> },  
  { path: '/dashboard', element: <Index/> },  
] as AppRoute[];