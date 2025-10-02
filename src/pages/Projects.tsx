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
    Typography
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import {
    fetchProjectsAsync,
    createProjectAsync,
    updateProjectAsync,
    deleteProjectAsync,
    clearError
} from '../store/projectsSlice';
import type { Project } from '../types';

const { Title } = Typography;
const { TextArea } = Input;

interface ProjectModalProps {
    visible: boolean;
    project?: Project;
    onCancel: () => void;
    onOk: (values: any) => void;
    loading: boolean;
}

const ProjectModal: React.FC<ProjectModalProps> = ({
    visible,
    project,
    onCancel,
    onOk,
    loading
}) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible) {
            if (project) {
                form.setFieldsValue(project);
            } else {
                form.resetFields();
            }
        }
    }, [visible, project, form]);

    const handleOk = () => {
        form.validateFields().then(values => {
            onOk(values);
        });
    };

    return (
        <Modal
            title={project ? 'Sửa dự án' : 'Thêm/sửa dự án'}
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
                    label="Tên dự án"
                    name="name"
                    rules={[
                        { required: true, message: 'Tên dự án không được để trống' },
                        { min: 3, max: 100, message: 'Tên dự án phải có độ dài từ 3-100 ký tự' }
                    ]}
                >
                    <Input placeholder="Xây dựng website thương mại điện tử" />
                </Form.Item>
                <Form.Item
                    label="Mô tả dự án"
                    name="description"
                    rules={[
                        { required: true, message: 'Mô tả dự án không được để trống' },
                        { min: 10, max: 500, message: 'Mô tả dự án phải có độ dài từ 10-500 ký tự' }
                    ]}
                >
                    <TextArea rows={4} placeholder="Dự án nhằm phát triển..." />
                </Form.Item>
            </Form>
        </Modal>
    );
};

const Projects: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { projects, loading, error } = useAppSelector(state => state.projects);
    const user = useAppSelector(state => state.auth.user);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | undefined>();
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [deletingProject, setDeletingProject] = useState<Project | undefined>();
    const [searchText, setSearchText] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchProjectsAsync(user.id));
        }
    }, [dispatch, user?.id]);

    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    const handleAddProject = () => {
        setEditingProject(undefined);
        setModalVisible(true);
    };

    const handleEditProject = (project: Project) => {
        setEditingProject(project);
        setModalVisible(true);
    };

    const handleDeleteProject = (project: Project) => {
        setDeletingProject(project);
        setDeleteModalVisible(true);
    };

    const handleModalOk = async (values: any) => {
        try {
            if (editingProject) {
                await dispatch(updateProjectAsync({ id: editingProject.id, projectData: values })).unwrap();
            } else {
                await dispatch(createProjectAsync({ ...values, ownerId: user!.id })).unwrap();
            }
            setModalVisible(false);
        } catch (err) {
            // Error is handled by the slice
        }
    };

    const handleConfirmDelete = async () => {
        if (deletingProject) {
            try {
                await dispatch(deleteProjectAsync(deletingProject.id)).unwrap();
                setDeleteModalVisible(false);
                setDeletingProject(undefined);
            } catch (err) {
                // Error is handled by the slice
            }
        }
    };

    const handleViewProject = (project: Project) => {
        navigate(`/projects/${project.id}`);
    };

    // Filter projects based on search text
    const filteredProjects = projects.filter(project =>
        project.name.toLowerCase().includes(searchText.toLowerCase()) ||
        project.description.toLowerCase().includes(searchText.toLowerCase())
    );

    // Paginate filtered projects
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedProjects = filteredProjects.slice(startIndex, startIndex + pageSize);

    const columns: ColumnsType<Project> = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 80,
        },
        {
            title: 'Tên Dự Án',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: 'Hành Động',
            key: 'actions',
            width: 200,
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewProject(record)}
                    >
                        Chi tiết
                    </Button>
                    <Button
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditProject(record)}
                    >
                        Sửa
                    </Button>
                    <Button
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteProject(record)}
                    >
                        Xóa
                    </Button>
                </Space>
            ),
        },
    ];

    const paginationConfig: TablePaginationConfig = {
        current: currentPage,
        pageSize: pageSize,
        total: filteredProjects.length,
        onChange: (page) => setCurrentPage(page),
        showSizeChanger: false,
        showQuickJumper: false,
        showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} mục`,
    };

    return (
        <div>
            <Card>
                <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                    <Col>
                        <Title level={3} style={{ margin: 0 }}>Quản Lý Dự Án Nhóm</Title>
                    </Col>
                    <Col>
                        <Space>
                            <Input
                                placeholder="Tìm kiếm dự án"
                                prefix={<SearchOutlined />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: 250 }}
                            />
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={handleAddProject}
                            >
                                + Thêm Dự Án
                            </Button>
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
                    <Title level={4}>Danh Sách Dự Án</Title>
                </div>

                <Table
                    columns={columns}
                    dataSource={paginatedProjects}
                    rowKey="id"
                    loading={loading}
                    pagination={paginationConfig}
                />
            </Card>

            <ProjectModal
                visible={modalVisible}
                project={editingProject}
                loading={loading}
                onCancel={() => setModalVisible(false)}
                onOk={handleModalOk}
            />

            <Modal
                title="Xác nhận xoá"
                open={deleteModalVisible}
                onOk={handleConfirmDelete}
                onCancel={() => setDeleteModalVisible(false)}
                okText="Xoá"
                cancelText="Hủy"
                okButtonProps={{ danger: true }}
                confirmLoading={loading}
            >
                <p>Bạn chắc chắn muốn xoá dự án này?</p>
            </Modal>
        </div>
    );
};

export default Projects;