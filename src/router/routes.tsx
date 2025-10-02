import type { RouteObject } from 'react-router-dom';
import { Suspense } from 'react';
import { Spin } from 'antd';
import { ProtectedRoute, AuthRoute } from './guards';
import {
    Login,
    Register,
    Projects,
    ProjectDetail,
    PersonalTasks,
    UserProfile,
    Layout
} from './lazyComponents';

// Loading component for Suspense
const PageLoading = () => (
    <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
    }}>
        <Spin size="large" />
    </div>
);

// Wrapper component cho Suspense
const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <Suspense fallback={<PageLoading />}>
        {children}
    </Suspense>
);

// Protected Layout wrapper
const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ProtectedRoute>
        <SuspenseWrapper>
            <Layout>
                {children}
            </Layout>
        </SuspenseWrapper>
    </ProtectedRoute>
);

// Route definitions using React Router v6 style
export const routes: RouteObject[] = [
    // Redirect root to projects
    {
        path: '/',
        element: <ProtectedRoute><div /></ProtectedRoute>,
        loader: () => {
            throw new Response('', { status: 302, headers: { Location: '/projects' } });
        },
    },

    // Auth routes
    {
        path: '/login',
        element: (
            <AuthRoute>
                <SuspenseWrapper>
                    <Login />
                </SuspenseWrapper>
            </AuthRoute>
        ),
    },
    {
        path: '/register',
        element: (
            <AuthRoute>
                <SuspenseWrapper>
                    <Register />
                </SuspenseWrapper>
            </AuthRoute>
        ),
    },

    // Protected routes
    {
        path: '/projects',
        element: (
            <ProtectedLayout>
                <Projects />
            </ProtectedLayout>
        ),
    },
    {
        path: '/projects/:id',
        element: (
            <ProtectedLayout>
                <ProjectDetail />
            </ProtectedLayout>
        ),
    },
    {
        path: '/personal-tasks',
        element: (
            <ProtectedLayout>
                <PersonalTasks />
            </ProtectedLayout>
        ),
    },
    {
        path: '/profile',
        element: (
            <ProtectedLayout>
                <UserProfile />
            </ProtectedLayout>
        ),
    },

    // 404 fallback
    {
        path: '*',
        element: (
            <SuspenseWrapper>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '100vh',
                    flexDirection: 'column'
                }}>
                    <h1>404 - Trang không tồn tại</h1>
                    <p>Trang bạn đang tìm kiếm không tồn tại.</p>
                </div>
            </SuspenseWrapper>
        ),
    },
];