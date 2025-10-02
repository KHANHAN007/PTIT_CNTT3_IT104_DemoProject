import React, { useEffect, useState } from 'react';
import {
    Card,
    Table,
    Input,
    Modal,
    Space,
    Alert,
    Row,
    Col,
    Typography,
    Tag,
    Select,
    Collapse,
    Button
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
    fetchUserTasksAsync,
    updateTaskStatusAsync,
    clearError
} from '../store/tasksSlice';
import type { Task, TaskStatusType, TaskPriorityType } from '../types';
import { TaskStatus, TaskPriority } from '../types';

const { Title } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

interface StatusUpdateModalProps {
    visible: boolean;
    task?: Task;
    onCancel: () => void;
    onOk: (status: TaskStatusType) => void;
    loading: boolean;
}

const StatusUpdateModal: React.FC<StatusUpdateModalProps> = ({
    visible,
    task,
    onCancel,
    onOk,
    loading
}) => {
    const [selectedStatus, setSelectedStatus] = useState<TaskStatusType | undefined>();

    useEffect(() => {
        if (visible && task) {
            setSelectedStatus(task.status);
        }
    }, [visible, task]);

    const handleOk = () => {
        if (selectedStatus) {
            onOk(selectedStatus);
        }
    };

    const availableStatuses = [TaskStatus.IN_PROGRESS, TaskStatus.PENDING];

    return (
        <Modal
            title="Cập nhật trạng thái nhiệm vụ"
            open={visible}
            onCancel={onCancel}
            footer={[
                <Button key="cancel" onClick={onCancel}>
                    Hủy
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
                    Xác nhận
                </Button>,
            ]}
        >
            <p>Xác nhận cập nhật trạng thái nhiệm vụ</p>
            <Select
                value={selectedStatus}
                onChange={setSelectedStatus}
                style={{ width: '100%' }}
                placeholder="Chọn trạng thái mới"
            >
                {availableStatuses.map(status => (
                    <Option key={status} value={status}>{status}</Option>
                ))}
            </Select>
        </Modal>
    );
};

const PersonalTasks: React.FC = () => {
    const dispatch = useAppDispatch();
    const { tasks, loading, error } = useAppSelector(state => state.tasks);
    const user = useAppSelector(state => state.auth.user);

    const [statusModalVisible, setStatusModalVisible] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>();
    const [searchText, setSearchText] = useState('');
    const [sortBy, setSortBy] = useState<'deadline' | 'priority'>('deadline');
    const [collapsedPanels, setCollapsedPanels] = useState<string[]>(['project-1', 'project-2', 'project-3']);

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchUserTasksAsync(user.id));
        }
    }, [dispatch, user?.id]);

    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    const handleUpdateTaskStatus = (task: Task) => {
        setEditingTask(task);
        setStatusModalVisible(true);
    };

    const handleStatusModalOk = async (status: TaskStatusType) => {
        if (editingTask) {
            try {
                await dispatch(updateTaskStatusAsync({ id: editingTask.id, status })).unwrap();
                setStatusModalVisible(false);
            } catch (err) {
                // Error is handled by the slice
            }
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

    // Group tasks by project (mock project grouping)
    const tasksByProject = {
        'Xây dựng website thương mại điện tử': filteredTasks.filter(task =>
            ['1', '2', '3'].includes(task.id)
        ),
        'Phát triển ứng dụng di động': filteredTasks.filter(task =>
            task.id === '4'
        ),
        'Quản lý dữ liệu khách hàng': filteredTasks.filter(task =>
            !['1', '2', '3', '4'].includes(task.id)
        ),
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

    const columns: ColumnsType<Task> = [
        {
            title: 'Tên Nhiệm Vụ',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Độ ưu tiên',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority) => (
                <Tag color={getPriorityColor(priority)}>
                    {getPriorityText(priority)}
                </Tag>
            ),
        },
        {
            title: 'Ưu Tiên',
            dataIndex: 'priority',
            key: 'priority2',
            render: (priority) => getPriorityText(priority),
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
                        onClick={() => handleUpdateTaskStatus(record)}
                        disabled={record.status !== TaskStatus.IN_PROGRESS && record.status !== TaskStatus.PENDING}
                    >
                        Sửa
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Card>
                <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                    <Col>
                        <Title level={3} style={{ margin: 0 }}>Quản lý nhiệm vụ</Title>
                    </Col>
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

                {error && (
                    <Alert
                        message={error}
                        type="error"
                        showIcon
                        closable
                        onClose={() => dispatch(clearError())}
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
                    {Object.entries(tasksByProject).map(([projectName, projectTasks]) => (
                        <Panel
                            header={`▼ ${projectName} (${projectTasks.length})`}
                            key={`project-${projectName.split(' ')[0].toLowerCase()}`}
                        >
                            <Table
                                columns={columns}
                                dataSource={projectTasks}
                                rowKey="id"
                                loading={loading}
                                pagination={false}
                                size="small"
                            />
                        </Panel>
                    ))}
                </Collapse>
            </Card>

            <StatusUpdateModal
                visible={statusModalVisible}
                task={editingTask}
                loading={loading}
                onCancel={() => setStatusModalVisible(false)}
                onOk={handleStatusModalOk}
            />
        </div>
    );
};

export default PersonalTasks;