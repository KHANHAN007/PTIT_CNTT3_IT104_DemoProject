import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routes';

// Tạo router instance với cấu hình hiện đại
const router = createBrowserRouter(routes, {
    // Cấu hình future flags cho performance
    future: {
        v7_normalizeFormMethod: true,
    },
});

// Main router component
export const AppRouter: React.FC = () => {
    return <RouterProvider router={router} />;
};

export default AppRouter;