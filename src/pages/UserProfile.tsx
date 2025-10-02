import React, { useState, useRef } from 'react';
import {
    Card,
    Avatar,
    Button,
    Form,
    Input,
    message,
    Space,
    Row,
    Col,
    Typography,
    Spin
} from 'antd';
import {
    UserOutlined,
    EditOutlined,
    CameraOutlined,
    SaveOutlined,
    CloseOutlined,
    PhoneOutlined,
    MailOutlined,
    HomeOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { updateProfile } from '../store/authSlice';
import { cloudinaryService } from '../services';

const { Text, Title } = Typography;
const { TextArea } = Input;

const UserProfile: React.FC = () => {
    const dispatch = useAppDispatch();
    const { user, loading } = useAppSelector(state => state.auth);
    const [isEditing, setIsEditing] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [form] = Form.useForm();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleEdit = () => {
        setIsEditing(true);
        form.setFieldsValue({
            name: user?.name,
            bio: user?.bio,
            phone: user?.phone,
            address: user?.address,
        });
    };

    const handleCancel = () => {
        setIsEditing(false);
        form.resetFields();
    };

    const handleSave = async (values: any) => {
        if (!user) return;

        try {
            await dispatch(updateProfile({
                userId: user.id,
                profileData: values
            })).unwrap();

            message.success('Cập nhật thông tin thành công!');
            setIsEditing(false);
        } catch (error: any) {
            message.error(error.message || 'Cập nhật thông tin thất bại!');
        }
    };

    const handleAvatarUpload = async (file: File) => {
        if (!user) return;

        // Validate file type
        const isImage = file.type.startsWith('image/');
        if (!isImage) {
            message.error('Chỉ có thể upload file ảnh!');
            return;
        }

        // Validate file size (max 5MB)
        const isValidSize = file.size / 1024 / 1024 < 5;
        if (!isValidSize) {
            message.error('Kích thước ảnh phải nhỏ hơn 5MB!');
            return;
        }

        setUploading(true);
        try {
            // Use real Cloudinary upload
            const avatarUrl = await cloudinaryService.uploadImage(file);

            await dispatch(updateProfile({
                userId: user.id,
                profileData: { avatar: avatarUrl }
            })).unwrap();

            message.success('Cập nhật avatar thành công!');
        } catch (error: any) {
            message.error(error.message || 'Upload avatar thất bại!');
        } finally {
            setUploading(false);
        }
    };

    const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            handleAvatarUpload(file);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    if (!user) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Text>Không tìm thấy thông tin người dùng</Text>
            </div>
        );
    }

    return (
        <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
            <Card>
                <Row gutter={[24, 24]}>
                    {/* Avatar Section */}
                    <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                            <Avatar
                                size={120}
                                src={user.avatar}
                                icon={<UserOutlined />}
                                style={{ marginBottom: '16px' }}
                            />
                            <Button
                                type="primary"
                                shape="circle"
                                icon={<CameraOutlined />}
                                onClick={triggerFileInput}
                                loading={uploading}
                                style={{
                                    position: 'absolute',
                                    bottom: '16px',
                                    right: '-10px',
                                    border: '2px solid white'
                                }}
                            />
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={handleFileInputChange}
                            />
                        </div>
                        <Title level={4} style={{ margin: '8px 0' }}>
                            {user.name}
                        </Title>
                        <Text type="secondary">{user.email}</Text>
                    </Col>

                    {/* Information Section */}
                    <Col xs={24} md={16}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <Title level={3} style={{ margin: 0 }}>
                                Thông tin cá nhân
                            </Title>
                            {!isEditing && (
                                <Button
                                    type="primary"
                                    icon={<EditOutlined />}
                                    onClick={handleEdit}
                                >
                                    Chỉnh sửa
                                </Button>
                            )}
                        </div>

                        {!isEditing ? (
                            // View Mode
                            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                                <div>
                                    <Space>
                                        <UserOutlined style={{ color: '#1890ff' }} />
                                        <Text strong>Họ và tên:</Text>
                                    </Space>
                                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                                        <Text>{user.name}</Text>
                                    </div>
                                </div>

                                <div>
                                    <Space>
                                        <MailOutlined style={{ color: '#1890ff' }} />
                                        <Text strong>Email:</Text>
                                    </Space>
                                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                                        <Text>{user.email}</Text>
                                    </div>
                                </div>

                                <div>
                                    <Space>
                                        <PhoneOutlined style={{ color: '#1890ff' }} />
                                        <Text strong>Số điện thoại:</Text>
                                    </Space>
                                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                                        <Text>{user.phone || 'Chưa cập nhật'}</Text>
                                    </div>
                                </div>

                                <div>
                                    <Space>
                                        <HomeOutlined style={{ color: '#1890ff' }} />
                                        <Text strong>Địa chỉ:</Text>
                                    </Space>
                                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                                        <Text>{user.address || 'Chưa cập nhật'}</Text>
                                    </div>
                                </div>

                                <div>
                                    <Space>
                                        <InfoCircleOutlined style={{ color: '#1890ff' }} />
                                        <Text strong>Giới thiệu:</Text>
                                    </Space>
                                    <div style={{ marginLeft: '24px', marginTop: '4px' }}>
                                        <Text>{user.bio || 'Chưa có giới thiệu'}</Text>
                                    </div>
                                </div>
                            </Space>
                        ) : (
                            // Edit Mode
                            <Form
                                form={form}
                                layout="vertical"
                                onFinish={handleSave}
                            >
                                <Form.Item
                                    label="Họ và tên"
                                    name="name"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập họ và tên!' },
                                        { min: 2, message: 'Họ và tên phải có ít nhất 2 ký tự!' },
                                        { max: 50, message: 'Họ và tên không được vượt quá 50 ký tự!' }
                                    ]}
                                >
                                    <Input prefix={<UserOutlined />} placeholder="Nhập họ và tên" />
                                </Form.Item>

                                <Form.Item
                                    label="Số điện thoại"
                                    name="phone"
                                    rules={[
                                        { pattern: /^[0-9+\-\s()]+$/, message: 'Số điện thoại không đúng định dạng!' }
                                    ]}
                                >
                                    <Input prefix={<PhoneOutlined />} placeholder="Nhập số điện thoại" />
                                </Form.Item>

                                <Form.Item
                                    label="Địa chỉ"
                                    name="address"
                                >
                                    <Input prefix={<HomeOutlined />} placeholder="Nhập địa chỉ" />
                                </Form.Item>

                                <Form.Item
                                    label="Giới thiệu"
                                    name="bio"
                                >
                                    <TextArea
                                        rows={4}
                                        placeholder="Viết một vài dòng giới thiệu về bản thân..."
                                        maxLength={500}
                                        showCount
                                    />
                                </Form.Item>

                                <Form.Item>
                                    <Space>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            icon={<SaveOutlined />}
                                            loading={loading}
                                        >
                                            Lưu thay đổi
                                        </Button>
                                        <Button
                                            icon={<CloseOutlined />}
                                            onClick={handleCancel}
                                        >
                                            Hủy bỏ
                                        </Button>
                                    </Space>
                                </Form.Item>
                            </Form>
                        )}
                    </Col>
                </Row>
            </Card>

            {uploading && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <Card style={{ textAlign: 'center' }}>
                        <Spin size="large" />
                        <div style={{ marginTop: '16px' }}>
                            <Text>Đang upload avatar...</Text>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default UserProfile;