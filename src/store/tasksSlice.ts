import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { TasksState, Task } from '../types';
import { tasksService } from '../services';
import { fetchMembersByProjectAsync } from './membersSlice';

// Async thunks
export const fetchTasksByProjectAsync = createAsyncThunk(
    'tasks/fetchTasksByProject',
    async (projectId: string) => {
        return await tasksService.getTasks(projectId);
    }
);

export const fetchTasksByUserAsync = createAsyncThunk(
    'tasks/fetchTasksByUser',
    async (userId: string) => {
        return await tasksService.getUserTasks(userId);
    }
);

export const createTaskAsync = createAsyncThunk(
    'tasks/createTask',
    async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
        return await tasksService.createTask(taskData);
    }
);

export const updateTaskAsync = createAsyncThunk(
    'tasks/updateTask',
    async ({ id, taskData }: { id: string; taskData: Partial<Task> }) => {
        return await tasksService.updateTask(id, taskData);
    }
);

export const deleteTaskAsync = createAsyncThunk(
    'tasks/deleteTask',
    async (id: string) => {
        await tasksService.deleteTask(id);
        return id;
    }
);

// Alias for PersonalTasks component
export const fetchUserTasksAsync = fetchTasksByUserAsync;

export const updateTaskStatusAsync = createAsyncThunk(
    'tasks/updateTaskStatus',
    async ({ id, status }: { id: string; status: string }) => {
        return await tasksService.updateTaskStatus(id, status as any);
    }
);

const initialState: TasksState = {
    tasks: [],
    loading: false,
    error: null,
};

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch tasks by project
            .addCase(fetchTasksByProjectAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTasksByProjectAsync.fulfilled, (state, action: PayloadAction<Task[]>) => {
                state.loading = false;
                state.tasks = action.payload;
            })
            .addCase(fetchTasksByProjectAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi tải nhiệm vụ';
            })
            // Fetch tasks by user
            .addCase(fetchTasksByUserAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTasksByUserAsync.fulfilled, (state, action: PayloadAction<Task[]>) => {
                state.loading = false;
                state.tasks = action.payload;
            })
            .addCase(fetchTasksByUserAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi tải nhiệm vụ';
            })
            // Create task
            .addCase(createTaskAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createTaskAsync.fulfilled, (state, action: PayloadAction<Task>) => {
                state.loading = false;
                state.tasks.push(action.payload);
            })
            .addCase(createTaskAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi tạo nhiệm vụ';
            })
            // Update task
            .addCase(updateTaskAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateTaskAsync.fulfilled, (state, action: PayloadAction<Task>) => {
                state.loading = false;
                const index = state.tasks.findIndex(t => t.id === action.payload.id);
                if (index !== -1) {
                    state.tasks[index] = action.payload;
                }
            })
            .addCase(updateTaskAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi cập nhật nhiệm vụ';
            })
            // Delete task
            .addCase(deleteTaskAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteTaskAsync.fulfilled, (state, action: PayloadAction<string>) => {
                state.loading = false;
                state.tasks = state.tasks.filter(t => t.id !== action.payload);
            })
            .addCase(deleteTaskAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi xóa nhiệm vụ';
            })
            // Update task status
            .addCase(updateTaskStatusAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateTaskStatusAsync.fulfilled, (state, action: PayloadAction<Task>) => {
                state.loading = false;
                const index = state.tasks.findIndex(t => t.id === action.payload.id);
                if (index !== -1) {
                    state.tasks[index] = action.payload;
                }
            })
            .addCase(updateTaskStatusAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Lỗi khi cập nhật trạng thái nhiệm vụ';
            });
    },
});

export const { clearError } = tasksSlice.actions;
export default tasksSlice.reducer;

// Aliases for components
export const fetchTasksAsync = fetchTasksByProjectAsync;
export const fetchMembersAsync = fetchMembersByProjectAsync;