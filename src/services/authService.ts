import { api } from './api';
import type { User } from '../types';

interface LoginRequest {
    email: string;
    password: string;
}

interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

interface UpdateProfileRequest {
    name?: string;
    bio?: string;
    phone?: string;
    address?: string;
    avatar?: string;
}

export const authService = {
    async login(credentials: LoginRequest): Promise<User> {
        // Get all users and find matching credentials
        const response = await api.get('/users');
        const users = response.data;

        const user = users.find((u: any) =>
            u.email === credentials.email && u.password === credentials.password
        );

        if (!user) {
            throw new Error('Email hoặc mật khẩu không chính xác');
        }

        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    },

    async register(userData: RegisterRequest): Promise<User> {
        // Validation
        if (!userData.name.trim()) {
            throw new Error('Họ và tên không được để trống');
        }

        if (!userData.email.trim()) {
            throw new Error('Email không được để trống');
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
            throw new Error('Email không đúng định dạng');
        }

        if (!userData.password) {
            throw new Error('Mật khẩu không được để trống');
        }

        if (userData.password.length < 8) {
            throw new Error('Mật khẩu phải có tối thiểu 8 ký tự');
        }

        if (!userData.confirmPassword) {
            throw new Error('Mật khẩu xác nhận không được để trống');
        }

        if (userData.password !== userData.confirmPassword) {
            throw new Error('Mật khẩu xác nhận không trùng khớp');
        }

        // Check if email exists
        const existingUsersResponse = await api.get('/users');
        const existingUsers = existingUsersResponse.data;

        if (existingUsers.some((user: any) => user.email === userData.email)) {
            throw new Error('Email đã tồn tại');
        }

        // Create new user
        const newUser = {
            name: userData.name,
            email: userData.email,
            password: userData.password,
            avatar: '',
            bio: '',
            phone: '',
            address: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const response = await api.post('/users', newUser);
        const { password, ...userWithoutPassword } = response.data;
        return userWithoutPassword;
    },

    async updateProfile(userId: string, profileData: UpdateProfileRequest): Promise<User> {
        // Validation
        if (profileData.name && !profileData.name.trim()) {
            throw new Error('Họ và tên không được để trống');
        }

        if (profileData.name && (profileData.name.length < 2 || profileData.name.length > 50)) {
            throw new Error('Họ và tên phải có độ dài từ 2-50 ký tự');
        }

        if (profileData.phone && profileData.phone.trim() && !/^[0-9+\-\s()]+$/.test(profileData.phone)) {
            throw new Error('Số điện thoại không đúng định dạng');
        }

        const updateData = {
            ...profileData,
            updatedAt: new Date().toISOString()
        };

        const response = await api.patch(`/users/${userId}`, updateData);
        const { password, ...userWithoutPassword } = response.data;
        return userWithoutPassword;
    },

    async getUserProfile(userId: string): Promise<User> {
        const response = await api.get(`/users/${userId}`);
        const { password, ...userWithoutPassword } = response.data;
        return userWithoutPassword;
    },

    async logout(): Promise<void> {
        // For now, just remove from localStorage
        // In a real app, you might want to invalidate the token on the server
        localStorage.removeItem('user');
    }
};