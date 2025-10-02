import { useNavigate, useLocation, useParams } from 'react-router-dom';

// Custom hooks for navigation
export const useAppNavigation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const params = useParams();

    const goToProjects = () => navigate('/projects');
    const goToProject = (id: string) => navigate(`/projects/${id}`);
    const goToPersonalTasks = () => navigate('/personal-tasks');
    const goToProfile = () => navigate('/profile');
    const goToLogin = () => navigate('/login');
    const goToRegister = () => navigate('/register');
    const goBack = () => navigate(-1);

    return {
        navigate,
        location,
        params,
        goToProjects,
        goToProject,
        goToPersonalTasks,
        goToProfile,
        goToLogin,
        goToRegister,
        goBack,
    };
};

// Route constants
export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    PROJECTS: '/projects',
    PROJECT_DETAIL: '/projects/:id',
    PERSONAL_TASKS: '/personal-tasks',
    PROFILE: '/profile',
} as const;

// Helper để tạo dynamic routes
export const createProjectRoute = (id: string) => `/projects/${id}`;

// Check if current route matches
export const useRouteMatch = (pattern: string) => {
    const location = useLocation();
    return location.pathname === pattern;
};