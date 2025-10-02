export interface User {
    id: string;
    name: string;
    email: string;
    password?: string;
    avatar?: string;
    bio?: string;
    phone?: string;
    address?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Project {
    id: string;
    name: string;
    description: string;
    ownerId: string;
    createdAt: string;
    updatedAt: string;
}

export interface Task {
    id: string;
    name: string;
    description?: string;
    projectId: string;
    assigneeId: string;
    status: TaskStatusType;
    priority: TaskPriorityType;
    startDate: string;
    deadline: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProjectMember {
    id: string;
    projectId: string;
    userId: string;
    role: MemberRoleType;
    email: string;
}

export const TaskStatus = {
    TODO: 'To do',
    IN_PROGRESS: 'In Progress',
    PENDING: 'Pending',
    DONE: 'Done'
} as const;

export const TaskPriority = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
} as const;

export const MemberRole = {
    PROJECT_OWNER: 'Project owner',
    FRONTEND_DEVELOPER: 'Frontend developer',
    BACKEND_DEVELOPER: 'Backend developer',
    FULLSTACK_DEVELOPER: 'Fullstack developer',
    DESIGNER: 'Designer',
    TESTER: 'Tester'
} as const;

export type TaskStatusType = typeof TaskStatus[keyof typeof TaskStatus];
export type TaskPriorityType = typeof TaskPriority[keyof typeof TaskPriority];
export type MemberRoleType = typeof MemberRole[keyof typeof MemberRole];

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

export interface ProjectsState {
    projects: Project[];
    currentProject: Project | null;
    loading: boolean;
    error: string | null;
}

export interface TasksState {
    tasks: Task[];
    loading: boolean;
    error: string | null;
}

export interface MembersState {
    members: ProjectMember[];
    loading: boolean;
    error: string | null;
}