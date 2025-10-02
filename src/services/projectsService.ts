import { api } from './api';
import type { Project } from '../types';

export const projectsService = {
    async getProjects(userId: string): Promise<Project[]> {
        const response = await api.get(`/projects?ownerId=${userId}`);
        return response.data;
    },

    async getProject(id: string): Promise<Project> {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    },

    async createProject(projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
        // Validation
        if (!projectData.name.trim()) {
            throw new Error('Tên dự án không được để trống');
        }

        if (!projectData.description.trim()) {
            throw new Error('Mô tả dự án không được để trống');
        }

        if (projectData.name.length < 3 || projectData.name.length > 100) {
            throw new Error('Tên dự án phải có độ dài từ 3-100 ký tự');
        }

        if (projectData.description.length < 10 || projectData.description.length > 500) {
            throw new Error('Mô tả dự án phải có độ dài từ 10-500 ký tự');
        }

        // Check duplicate name for same owner
        const existingProjectsResponse = await api.get(`/projects?ownerId=${projectData.ownerId}`);
        const existingProjects = existingProjectsResponse.data;

        const duplicateProject = existingProjects.find(
            (p: Project) => p.name.toLowerCase() === projectData.name.toLowerCase()
        );

        if (duplicateProject) {
            throw new Error('Tên dự án đã tồn tại');
        }

        const newProject = {
            ...projectData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const response = await api.post('/projects', newProject);
        return response.data;
    },

    async updateProject(id: string, projectData: Partial<Project>): Promise<Project> {
        if (projectData.name) {
            if (!projectData.name.trim()) {
                throw new Error('Tên dự án không được để trống');
            }

            if (projectData.name.length < 3 || projectData.name.length > 100) {
                throw new Error('Tên dự án phải có độ dài từ 3-100 ký tự');
            }

            // Get current project to check owner
            const currentProjectResponse = await api.get(`/projects/${id}`);
            const currentProject = currentProjectResponse.data;

            // Check duplicate name for same owner
            const existingProjectsResponse = await api.get(`/projects?ownerId=${currentProject.ownerId}`);
            const existingProjects = existingProjectsResponse.data;

            const duplicateProject = existingProjects.find(
                (p: Project) => p.name.toLowerCase() === projectData.name!.toLowerCase() && p.id !== id
            );

            if (duplicateProject) {
                throw new Error('Tên dự án đã tồn tại');
            }
        }

        if (projectData.description) {
            if (!projectData.description.trim()) {
                throw new Error('Mô tả dự án không được để trống');
            }

            if (projectData.description.length < 10 || projectData.description.length > 500) {
                throw new Error('Mô tả dự án phải có độ dài từ 10-500 ký tự');
            }
        }

        const updatedData = {
            ...projectData,
            updatedAt: new Date().toISOString()
        };

        const response = await api.patch(`/projects/${id}`, updatedData);
        return response.data;
    },

    async deleteProject(id: string): Promise<void> {
        await api.delete(`/projects/${id}`);

        // Also delete related tasks and members
        const tasksResponse = await api.get(`/tasks?projectId=${id}`);
        const tasks = tasksResponse.data;

        const membersResponse = await api.get(`/members?projectId=${id}`);
        const members = membersResponse.data;

        // Delete all related tasks
        await Promise.all(tasks.map((task: any) => api.delete(`/tasks/${task.id}`)));

        // Delete all related members
        await Promise.all(members.map((member: any) => api.delete(`/members/${member.id}`)));
    }
};