import React from 'react';
import { Layout as AntLayout, Menu, Avatar, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { UserOutlined, LogoutOutlined, ProjectOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { logout } from '../store/authSlice';
import { useAppNavigation, ROUTES } from '../router/navigation';

const { Header, Content, Footer } = AntLayout;

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { navigate, location, goToProfile, goToProjects, goToPersonalTasks } = useAppNavigation();
    const dispatch = useAppDispatch();
    const user = useAppSelector(state => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
        navigate(ROUTES.LOGIN);
    };

    const userMenuItems: MenuProps['items'] = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'Thông tin cá nhân',
            onClick: goToProfile,
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Đăng xuất',
            onClick: handleLogout,
        },
    ];

    const navItems: MenuProps['items'] = [
        {
            key: ROUTES.PROJECTS,
            icon: <ProjectOutlined />,
            label: 'Quản Lý Dự Án',
            onClick: goToProjects,
        },
        {
            key: ROUTES.PERSONAL_TASKS,
            icon: <CheckSquareOutlined />,
            label: 'Nhiệm Vụ Cá Nhân',
            onClick: goToPersonalTasks,
        },
    ];

    const currentPath = location.pathname.includes('/projects/') ? ROUTES.PROJECTS : location.pathname;

    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <Header style={{
                background: '#001529',
                padding: '0 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <h2 style={{ color: 'white', margin: '0 20px 0 0' }}>Quản Lý Dự Án</h2>
                    <Menu
                        theme="dark"
                        mode="horizontal"
                        selectedKeys={[currentPath]}
                        items={navItems}
                        style={{ background: 'transparent', border: 'none' }}
                    />
                </div>
                <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
                    <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Avatar
                            src={user?.avatar}
                            icon={<UserOutlined />}
                        />
                        <span style={{ color: 'white' }}>{user?.name}</span>
                    </div>
                </Dropdown>
            </Header>
            <Content style={{ padding: '20px' }}>
                {children}
            </Content>
            <Footer style={{ textAlign: 'center', background: '#f0f2f5' }}>
                © 2025 Team management. All rights reserved.
            </Footer>
        </AntLayout>
    );
};

export default Layout;