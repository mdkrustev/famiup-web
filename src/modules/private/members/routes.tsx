// src/modules/private/members/routes.tsx
import type { AppRoute } from '../../../app/AppRoute';
import ListPage from './pages/list';
import CreatePage from './pages/create';
import ChatPage from './pages/chat'

export default [
  { path: '/members', element: <ListPage/> }, 
  { path: '/members/create', element: <CreatePage/> },
  { path: '/members/chat', element: <ChatPage/> },
] as AppRoute[];