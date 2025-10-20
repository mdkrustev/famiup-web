import { BrowserRouter, Routes, Route } from 'react-router-dom';
import type { AppRoute } from './AppRoute';

import MainLayout from '../shared/layouts/MainLayout';
import NotFoundPage from '../shared/pages/NotFoundPage';
import { useUser } from '../shared/hooks/useUser';

// Eager import на module routes


export default function App() {

    const { user } = useUser();

    const getRoutes = () => {
        const privatMode = import.meta.glob(`../modules/private/**/routes.tsx`, { eager: true });
        const publicMode = import.meta.glob(`../modules/public/**/routes.tsx`, { eager: true });
        const privateRoutes: AppRoute[] = Object.values(privatMode).flatMap((mod: any) => mod.default || []);
        const publicRoutes: AppRoute[] = Object.values(publicMode).flatMap((mod: any) => mod.default || []);
        return user ? privateRoutes : publicRoutes;
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    {getRoutes().map(({ path, element }, index) => (
                        <Route key={index} path={path} element={element} />
                    ))}
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
