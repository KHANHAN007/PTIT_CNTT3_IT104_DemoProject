import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ProjectsState, Project } from '../types';
import { projectsService } from '../services';

// Async thunks
export const fetchProjectsAsync = createAsyncThunk(
    'projects/fetchProjects',
    async (userId: string) => {
        return await projectsService.getProjects(userId);
    }
);

export const createProjectAsync = createAsyncThunk(
    'projects/createProject',
    async (projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
        return await projectsService.createProject(projectData);
    }
);

export const updateProjectAsync = createAsyncThunk(
    'projects/updateProject',
    async ({ id, projectData }: { id: string; projectData: Partial<Project> }) => {
        return await projectsService.updateProject(id, projectData);
    }
);

export const deleteProjectAsync = createAsyncThunk(
    'projects/deleteProject',
    async (id: string) => {
        await projectsService.deleteProject(id);
        return id;
    }
);

const initialState: ProjectsState = {
    projects: [],
    currentProject: null,
    loading: false,
    error: null,
};

const projectsSlice = createSlice({
    name: 'projects',
    initialState,
    reducers: {
        setCurrentProject: (state, action: PayloadAction<Project | null>) => {
            state.currentProject = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch projects
            .addCase(fetchProjectsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProjectsAsync.fulfilled, (state, action: PayloadAction<Project[]>) => {
                state.loading = false;
                state.projects = action.payload;
            })
            .addCase(fetchProjectsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi tải dự án';
            })
            // Create project
            .addCase(createProjectAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createProjectAsync.fulfilled, (state, action: PayloadAction<Project>) => {
                state.loading = false;
                state.projects.push(action.payload);
            })
            .addCase(createProjectAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi tạo dự án';
            })
            // Update project
            .addCase(updateProjectAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProjectAsync.fulfilled, (state, action: PayloadAction<Project>) => {
                state.loading = false;
                const index = state.projects.findIndex(p => p.id === action.payload.id);
                if (index !== -1) {
                    state.projects[index] = action.payload;
                }
                if (state.currentProject?.id === action.payload.id) {
                    state.currentProject = action.payload;
                }
            })
            .addCase(updateProjectAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi cập nhật dự án';
            })
            // Delete project
            .addCase(deleteProjectAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteProjectAsync.fulfilled, (state, action: PayloadAction<string>) => {
                state.loading = false;
                state.projects = state.projects.filter(p => p.id !== action.payload);
                if (state.currentProject?.id === action.payload) {
                    state.currentProject = null;
                }
            })
            .addCase(deleteProjectAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi xóa dự án';
            });
    },
});

export const { setCurrentProject, clearError } = projectsSlice.actions;
export default projectsSlice.reducer;