import React, { useEffect, useState } from 'react';
import {
    Card,
    Button,
    Table,
    Input,
    Modal,
    Form,
    Space,
    Alert,
    Row,
    Col,
    Typography,
    Avatar,
    Tag,
    DatePicker,
    Select,
    Collapse
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    UserAddOutlined,
    SearchOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
    fetchTasksAsync,
    fetchMembersAsync,
    createTaskAsync,
    updateTaskAsync,
    deleteTaskAsync,
    clearError as clearTasksError
} from '../store/tasksSlice';
import {
    addMemberAsync,
    updateMemberRoleAsync,
    removeMemberAsync,
    clearError as clearMembersError
} from '../store/membersSlice';
import { setCurrentProject } from '../store/projectsSlice';
import type { Task, ProjectMember, TaskStatusType, TaskPriorityType, MemberRoleType } from '../types';
import { TaskStatus, TaskPriority, MemberRole } from '../types';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;
const { Option } = Select;

interface TaskModalProps {
    visible: boolean;
    task?: Task;
    members: ProjectMember[];
    projectId: string;
    onCancel: () => void;
    onOk: (values: any) => void;
    loading: boolean;
}

const TaskModal: React.FC<TaskModalProps> = ({
    visible,
    task,
    members,
    projectId,
    onCancel,
    onOk,
    loading
}) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible) {
            if (task) {
                form.setFieldsValue({
                    ...task,
                    startDate: dayjs(task.startDate),
                    deadline: dayjs(task.deadline)
                });
            } else {
                form.resetFields();
            }
        }
    }, [visible, task, form]);

    const handleOk = () => {
        form.validateFields().then(values => {
            const formattedValues = {
                ...values,
                projectId,
                startDate: values.startDate.format('YYYY-MM-DD'),
                deadline: values.deadline.format('YYYY-MM-DD')
            };
            onOk(formattedValues);
        });
    };

    return (
        <Modal
            title={task ? 'Thêm/sửa nhiệm vụ' : 'Thêm/sửa nhiệm vụ'}
            open={visible}
            onCancel={onCancel}
            footer={[
                <Button key="cancel" onClick={onCancel}>
                    Hủy
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
                    Lưu
                </Button>,
            ]}
            width={600}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    label="Tên nhiệm vụ"
                    name="name"
                    rules={[
                        { required: true, message: 'Tên nhiệm vụ không được để trống' },
                        { min: 3, max: 100, message: 'Tên nhiệm vụ phải có độ dài từ 3-100 ký tự' }
                    ]}
                >
                    <Input placeholder="Soạn thảo đề cương dự án" />
                </Form.Item>

                <Form.Item
                    label="Người phụ trách"
                    name="assigneeId"
                    rules={[{ required: true, message: 'Vui lòng chọn người phụ trách' }]}
                >
                    <Select placeholder="Chọn người phụ trách">
                        {members.map(member => (
                            <Option key={member.userId} value={member.userId}>
                                {member.email}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Trạng thái"
                    name="status"
                    rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
                >
                    <Select placeholder="Chọn trạng thái nhiệm vụ">
                        <Option value={TaskStatus.TODO}>{TaskStatus.TODO}</Option>
                        <Option value={TaskStatus.IN_PROGRESS}>{TaskStatus.IN_PROGRESS}</Option>
                        <Option value={TaskStatus.PENDING}>{TaskStatus.PENDING}</Option>
                        <Option value={TaskStatus.DONE}>{TaskStatus.DONE}</Option>
                    </Select>
                </Form.Item>

                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            label="Ngày bắt đầu"
                            name="startDate"
                            rules={[{ required: true, message: 'Vui lòng chọn ngày bắt đầu' }]}
                        >
                            <DatePicker
                                style={{ width: '100%' }}
                                format="DD/MM/YYYY"
                                placeholder="mm/dd/yyyy"
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Hạn cuối"
                            name="deadline"
                            rules={[{ required: true, message: 'Vui lòng chọn hạn cuối' }]}
                        >
                            <DatePicker
                                style={{ width: '100%' }}
                                format="DD/MM/YYYY"
                                placeholder="mm/dd/yyyy"
                            />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item
                    label="Độ ưu tiên"
                    name="priority"
                    rules={[{ required: true, message: 'Vui lòng chọn độ ưu tiên' }]}
                >
                    <Select placeholder="Chọn độ ưu tiên">
                        <Option value={TaskPriority.LOW}>Thấp</Option>
                        <Option value={TaskPriority.MEDIUM}>Trung bình</Option>
                        <Option value={TaskPriority.HIGH}>Cao</Option>
                    </Select>
                </Form.Item>

                <Form.Item
                    label="Mô tả"
                    name="description"
                >
                    <TextArea rows={3} placeholder="Mô tả chi tiết nhiệm vụ..." />
                </Form.Item>
            </Form>
        </Modal>
    );
};

interface MemberModalProps {
    visible: boolean;
    onCancel: () => void;
    onOk: (values: any) => void;
    loading: boolean;
}

const AddMemberModal: React.FC<MemberModalProps> = ({
    visible,
    onCancel,
    onOk,
    loading
}) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible) {
            form.resetFields();
        }
    }, [visible, form]);

    const handleOk = () => {
        form.validateFields().then(values => {
            onOk(values);
        });
    };

    return (
        <Modal
            title="Thêm thành viên"
            open={visible}
            onCancel={onCancel}
            footer={[
                <Button key="cancel" onClick={onCancel}>
                    Hủy
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
                    Lưu
                </Button>,
            ]}
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                        { required: true, message: 'Email không được để trống' },
                        { type: 'email', message: 'Email không đúng định dạng' }
                    ]}
                >
                    <Input placeholder="nguyenquangan318@gmail.com" />
                </Form.Item>

                <Form.Item
                    label="Vai trò"
                    name="role"
                    rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
                >
                    <Select placeholder="Chọn vai trò">
                        <Option value={MemberRole.FRONTEND_DEVELOPER}>{MemberRole.FRONTEND_DEVELOPER}</Option>
                        <Option value={MemberRole.BACKEND_DEVELOPER}>{MemberRole.BACKEND_DEVELOPER}</Option>
                        <Option value={MemberRole.FULLSTACK_DEVELOPER}>{MemberRole.FULLSTACK_DEVELOPER}</Option>
                        <Option value={MemberRole.DESIGNER}>{MemberRole.DESIGNER}</Option>
                        <Option value={MemberRole.TESTER}>{MemberRole.TESTER}</Option>
                    </Select>
                </Form.Item>
            </Form>
        </Modal>
    );
};

const ProjectDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { projects } = useAppSelector(state => state.projects);
    const { tasks, loading: tasksLoading, error: tasksError } = useAppSelector(state => state.tasks);
    const { members, loading: membersLoading, error: membersError } = useAppSelector(state => state.members);

    const [taskModalVisible, setTaskModalVisible] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>();
    const [deleteTaskModalVisible, setDeleteTaskModalVisible] = useState(false);
    const [deletingTask, setDeletingTask] = useState<Task | undefined>();
    const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
    const [membersModalVisible, setMembersModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [sortBy, setSortBy] = useState<'deadline' | 'priority'>('deadline');
    const [collapsedPanels, setCollapsedPanels] = useState<string[]>(['todo', 'inprogress', 'pending', 'done']);

    const currentProject = projects.find(p => p.id === id);

    useEffect(() => {
        if (currentProject) {
            dispatch(setCurrentProject(currentProject));
            dispatch(fetchTasksAsync(currentProject.id));
            dispatch(fetchMembersAsync(currentProject.id));
        } else if (id) {
            // If project not found, redirect to projects page
            navigate('/projects');
        }
    }, [dispatch, currentProject, id, navigate]);

    useEffect(() => {
        return () => {
            dispatch(clearTasksError());
            dispatch(clearMembersError());
        };
    }, [dispatch]);

    const handleAddTask = () => {
        setEditingTask(undefined);
        setTaskModalVisible(true);
    };

    const handleEditTask = (task: Task) => {
        setEditingTask(task);
        setTaskModalVisible(true);
    };

    const handleDeleteTask = (task: Task) => {
        setDeletingTask(task);
        setDeleteTaskModalVisible(true);
    };

    const handleTaskModalOk = async (values: any) => {
        try {
            if (editingTask) {
                await dispatch(updateTaskAsync({ id: editingTask.id, taskData: values })).unwrap();
            } else {
                await dispatch(createTaskAsync(values)).unwrap();
            }
            setTaskModalVisible(false);
        } catch (err) {
            // Error is handled by the slice
        }
    };

    const handleConfirmDeleteTask = async () => {
        if (deletingTask) {
            try {
                await dispatch(deleteTaskAsync(deletingTask.id)).unwrap();
                setDeleteTaskModalVisible(false);
                setDeletingTask(undefined);
            } catch (err) {
                // Error is handled by the slice
            }
        }
    };

    const handleAddMember = async (values: any) => {
        try {
            await dispatch(addMemberAsync({
                ...values,
                projectId: id!,
                userId: Date.now().toString() // Mock user ID
            })).unwrap();
            setAddMemberModalVisible(false);
        } catch (err) {
            // Error is handled by the slice
        }
    };

    const handleUpdateMemberRole = async (memberId: string, role: MemberRoleType) => {
        try {
            await dispatch(updateMemberRoleAsync({ memberId, role })).unwrap();
        } catch (err) {
            // Error is handled by the slice
        }
    };

    const handleRemoveMember = async (memberId: string) => {
        try {
            await dispatch(removeMemberAsync(memberId)).unwrap();
        } catch (err) {
            // Error is handled by the slice
        }
    };

    // Filter and sort tasks
    const filteredTasks = tasks.filter(task =>
        task.name.toLowerCase().includes(searchText.toLowerCase())
    ).sort((a, b) => {
        if (sortBy === 'deadline') {
            return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        } else {
            const priorityOrder = { [TaskPriority.HIGH]: 3, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
    });

    // Group tasks by status
    const tasksByStatus = {
        [TaskStatus.TODO]: filteredTasks.filter(task => task.status === TaskStatus.TODO),
        [TaskStatus.IN_PROGRESS]: filteredTasks.filter(task => task.status === TaskStatus.IN_PROGRESS),
        [TaskStatus.PENDING]: filteredTasks.filter(task => task.status === TaskStatus.PENDING),
        [TaskStatus.DONE]: filteredTasks.filter(task => task.status === TaskStatus.DONE),
    };

    const getStatusColor = (status: TaskStatusType) => {
        switch (status) {
            case TaskStatus.TODO: return 'blue';
            case TaskStatus.IN_PROGRESS: return 'orange';
            case TaskStatus.PENDING: return 'red';
            case TaskStatus.DONE: return 'green';
            default: return 'default';
        }
    };

    const getPriorityColor = (priority: TaskPriorityType) => {
        switch (priority) {
            case TaskPriority.HIGH: return 'red';
            case TaskPriority.MEDIUM: return 'orange';
            case TaskPriority.LOW: return 'green';
            default: return 'default';
        }
    };

    const getPriorityText = (priority: TaskPriorityType) => {
        switch (priority) {
            case TaskPriority.HIGH: return 'Cao';
            case TaskPriority.MEDIUM: return 'Trung bình';
            case TaskPriority.LOW: return 'Thấp';
            default: return priority;
        }
    };

    const taskColumns: ColumnsType<Task> = [
        {
            title: 'Tên Nhiệm Vụ',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Người Phụ Trách',
            dataIndex: 'assigneeId',
            key: 'assigneeId',
            render: (assigneeId) => {
                const member = members.find(m => m.userId === assigneeId);
                return member ? member.email.split('@')[0] : 'Không xác định';
            },
        },
        {
            title: 'Ưu Tiên',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority) => (
                <Tag color={getPriorityColor(priority)}>
                    {getPriorityText(priority)}
                </Tag>
            ),
        },
        {
            title: 'Ngày Bắt Đầu',
            dataIndex: 'startDate',
            key: 'startDate',
            render: (date) => dayjs(date).format('DD-MM'),
        },
        {
            title: 'Hạn Chót',
            dataIndex: 'deadline',
            key: 'deadline',
            render: (date) => dayjs(date).format('DD-MM'),
        },
        {
            title: 'Tiến độ',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {status}
                </Tag>
            ),
        },
        {
            title: 'Hành động',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditTask(record)}
                    >
                        Sửa
                    </Button>
                    <Button
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteTask(record)}
                    >
                        Xóa
                    </Button>
                </Space>
            ),
        },
    ];

    const memberColumns: ColumnsType<ProjectMember> = [
        {
            title: 'Thành viên',
            dataIndex: 'email',
            key: 'email',
            render: (email, record) => (
                <Space>
                    <Avatar style={{ backgroundColor: record.role === MemberRole.PROJECT_OWNER ? '#52c41a' : '#1890ff' }}>
                        {email.charAt(0).toUpperCase()}
                    </Avatar>
                    <div>
                        <div>{email.split('@')[0]}</div>
                        <Text type="secondary" style={{ fontSize: '12px' }}>{email}</Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            render: (role, record) => (
                <Select
                    value={role}
                    style={{ width: '100%' }}
                    disabled={role === MemberRole.PROJECT_OWNER}
                    onChange={(value) => handleUpdateMemberRole(record.id, value)}
                >
                    <Option value={MemberRole.PROJECT_OWNER}>{MemberRole.PROJECT_OWNER}</Option>
                    <Option value={MemberRole.FRONTEND_DEVELOPER}>{MemberRole.FRONTEND_DEVELOPER}</Option>
                    <Option value={MemberRole.BACKEND_DEVELOPER}>{MemberRole.BACKEND_DEVELOPER}</Option>
                    <Option value={MemberRole.FULLSTACK_DEVELOPER}>{MemberRole.FULLSTACK_DEVELOPER}</Option>
                    <Option value={MemberRole.DESIGNER}>{MemberRole.DESIGNER}</Option>
                    <Option value={MemberRole.TESTER}>{MemberRole.TESTER}</Option>
                </Select>
            ),
        },
        {
            title: '',
            key: 'actions',
            width: 50,
            render: (_, record) => record.role !== MemberRole.PROJECT_OWNER && (
                <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemoveMember(record.id)}
                />
            ),
        },
    ];

    if (!currentProject) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            {/* Project Header */}
            <Card style={{ marginBottom: 20 }}>
                <Row>
                    <Col span={16}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                            <div style={{
                                width: 100,
                                height: 100,
                                background: '#f0f0f0',
                                borderRadius: 8,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Text style={{ fontSize: '12px', color: '#999' }}>Hình ảnh dự án</Text>
                            </div>
                            <div style={{ flex: 1 }}>
                                <Title level={3} style={{ margin: 0 }}>{currentProject.name}</Title>
                                <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                                    {currentProject.description}
                                </Text>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    style={{ marginTop: 12 }}
                                    onClick={handleAddTask}
                                >
                                    + Thêm nhiệm vụ
                                </Button>
                            </div>
                        </div>
                    </Col>
                    <Col span={8}>
                        <div style={{ textAlign: 'right' }}>
                            <Title level={4}>Thành viên</Title>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginBottom: 10 }}>
                                {members.slice(0, 2).map(member => (
                                    <div key={member.id} style={{ textAlign: 'center' }}>
                                        <Avatar
                                            style={{ backgroundColor: member.role === MemberRole.PROJECT_OWNER ? '#52c41a' : '#1890ff' }}
                                        >
                                            {member.email.charAt(0).toUpperCase()}
                                        </Avatar>
                                        <div style={{ fontSize: '10px', marginTop: 2 }}>
                                            {member.email.split('@')[0]}
                                        </div>
                                        <Text type="secondary" style={{ fontSize: '10px' }}>
                                            {member.role}
                                        </Text>
                                    </div>
                                ))}
                            </div>
                            <Button
                                icon={<UserAddOutlined />}
                                onClick={() => setAddMemberModalVisible(true)}
                                style={{ marginRight: 8 }}
                            >
                                + Thêm thành viên
                            </Button>
                        </div>
                    </Col>
                </Row>
            </Card>

            {/* Tasks Section */}
            <Card>
                <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                    <Col>
                        <Space>
                            <Select
                                value={sortBy}
                                onChange={setSortBy}
                                style={{ width: 200 }}
                                placeholder="Sắp xếp theo"
                            >
                                <Option value="deadline">Sắp xếp theo hạn chót</Option>
                                <Option value="priority">Sắp xếp theo độ ưu tiên</Option>
                            </Select>
                            <Input
                                placeholder="Tìm kiếm nhiệm vụ"
                                prefix={<SearchOutlined />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: 250 }}
                            />
                        </Space>
                    </Col>
                </Row>

                {(tasksError || membersError) && (
                    <Alert
                        message={tasksError || membersError}
                        type="error"
                        showIcon
                        closable
                        onClose={() => {
                            dispatch(clearTasksError());
                            dispatch(clearMembersError());
                        }}
                        style={{ marginBottom: 16 }}
                    />
                )}

                <div style={{ marginBottom: 16 }}>
                    <Title level={4}>Danh Sách Nhiệm Vụ</Title>
                </div>

                <Collapse
                    activeKey={collapsedPanels}
                    onChange={(keys) => setCollapsedPanels(keys as string[])}
                >
                    {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
                        <Panel
                            header={`▼ ${status} (${statusTasks.length})`}
                            key={status.toLowerCase().replace(' ', '')}
                        >
                            <Table
                                columns={taskColumns}
                                dataSource={statusTasks}
                                rowKey="id"
                                loading={tasksLoading}
                                pagination={false}
                                size="small"
                            />
                        </Panel>
                    ))}
                </Collapse>
            </Card>

            {/* Modals */}
            <TaskModal
                visible={taskModalVisible}
                task={editingTask}
                members={members}
                projectId={currentProject.id}
                loading={tasksLoading}
                onCancel={() => setTaskModalVisible(false)}
                onOk={handleTaskModalOk}
            />

            <Modal
                title="Xác nhận xoá"
                open={deleteTaskModalVisible}
                onOk={handleConfirmDeleteTask}
                onCancel={() => setDeleteTaskModalVisible(false)}
                okText="Xoá"
                cancelText="Hủy"
                okButtonProps={{ danger: true }}
                confirmLoading={tasksLoading}
            >
                <p>Xác nhận cập nhật trạng thái nhiệm vụ</p>
            </Modal>

            <AddMemberModal
                visible={addMemberModalVisible}
                loading={membersLoading}
                onCancel={() => setAddMemberModalVisible(false)}
                onOk={handleAddMember}
            />

            <Modal
                title="Danh sách thành viên"
                open={membersModalVisible}
                onCancel={() => setMembersModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setMembersModalVisible(false)}>
                        Đóng
                    </Button>,
                    <Button key="add" type="primary" onClick={() => {
                        setMembersModalVisible(false);
                        setAddMemberModalVisible(true);
                    }}>
                        Lưu
                    </Button>,
                ]}
                width={600}
            >
                <Table
                    columns={memberColumns}
                    dataSource={members}
                    rowKey="id"
                    loading={membersLoading}
                    pagination={false}
                />
            </Modal>
        </div>
    );
};

export default ProjectDetail;