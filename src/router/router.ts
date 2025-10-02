// Router barrel exports
export { default as AppRouter } from './index';
export { ProtectedRoute, AuthRoute } from './guards';
export { useAppNavigation, ROUTES, createProjectRoute, useRouteMatch } from './navigation';
export { routes } from './routes';

// Re-export router utilities
export * from './lazyComponents';