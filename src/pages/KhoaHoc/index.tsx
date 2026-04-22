import React, { Component } from 'react';
import { connect, Dispatch } from 'umi';
import {
  Table, Button, Input, Select, Tag, Space, Popconfirm,
  Tooltip, Row, Col, Card, Typography, Badge, message,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  SearchOutlined, BookOutlined, FilterOutlined, TeamOutlined,
} from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import {
  KhoaHocItem, KhoaHocModelState,
  GIANG_VIEN_LIST, TRANG_THAI_MAP,
} from '@/models/khoaHoc';
import KhoaHocModal from './components/KhoaHocModal';
import styles from './index.less';

const { Title } = Typography;
const { Option } = Select;

interface PageState {
  searchText: string;
  filterGiangVien: string | undefined;
  filterTrangThai: string | undefined;
}

interface KhoaHocPageProps {
  dispatch: Dispatch;
  khoaHoc: KhoaHocModelState;
}

@connect(({ khoaHoc }: { khoaHoc: KhoaHocModelState }) => ({ khoaHoc }))
class KhoaHocPage extends Component<KhoaHocPageProps, PageState> {
  state: PageState = {
    searchText: '',
    filterGiangVien: undefined,
    filterTrangThai: undefined,
  };

  componentDidMount() {
    const { dispatch } = this.props;
    dispatch({ type: 'khoaHoc/fetchAll' });
  }

  handleAdd = () => {
    const { dispatch } = this.props;
    dispatch({ type: 'khoaHoc/setModal', payload: { visible: true, record: null } });
  };

  handleEdit = (record: KhoaHocItem) => {
    const { dispatch } = this.props;
    dispatch({ type: 'khoaHoc/setModal', payload: { visible: true, record } });
  };

  handleDelete = (record: KhoaHocItem) => {
    if (record.soLuongHocVien > 0) {
      message.error(
        `Không thể xóa "${record.tenKhoaHoc}" vì đã có ${record.soLuongHocVien} học viên!`,
      );
      return;
    }
    const { dispatch } = this.props;
    dispatch({ type: 'khoaHoc/deleteKhoaHoc', payload: record.id });
    message.success('Xóa khóa học thành công!');
  };

  getFilteredData = (): KhoaHocItem[] => {
    const { khoaHoc: { danhSach } } = this.props;
    const { searchText, filterGiangVien, filterTrangThai } = this.state;

    return danhSach.filter(item => {
      const matchSearch =
        !searchText ||
        item.tenKhoaHoc.toLowerCase().includes(searchText.toLowerCase());
      const matchGV = !filterGiangVien || item.giangVien === filterGiangVien;
      const matchTT = !filterTrangThai || item.trangThai === filterTrangThai;
      return matchSearch && matchGV && matchTT;
    });
  };

  render() {
    const { khoaHoc: { danhSach, modalVisible, editRecord } } = this.props;
    const { searchText, filterGiangVien, filterTrangThai } = this.state;
    const filteredData = this.getFilteredData();

    const columns: ColumnsType<KhoaHocItem> = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id',
        width: 65,
        align: 'center',
        render: (id: number) => (
          <span style={{ color: '#8c8c8c', fontWeight: 600 }}>#{id}</span>
        ),
      },
      {
        title: 'Tên khóa học',
        dataIndex: 'tenKhoaHoc',
        key: 'tenKhoaHoc',
        ellipsis: true,
        render: (text: string) => (
          <Tooltip title={text}>
            <span style={{ fontWeight: 600, color: '#1d1d1f' }}>{text}</span>
          </Tooltip>
        ),
      },
      {
        title: 'Giảng viên',
        dataIndex: 'giangVien',
        key: 'giangVien',
        width: 185,
        render: (text: string) => (
          <span>
            <TeamOutlined style={{ marginRight: 6, color: '#722ed1' }} />
            {text}
          </span>
        ),
      },
      {
        title: 'Số lượng học viên',
        dataIndex: 'soLuongHocVien',
        key: 'soLuongHocVien',
        width: 165,
        align: 'center',
        sorter: (a: KhoaHocItem, b: KhoaHocItem) => a.soLuongHocVien - b.soLuongHocVien,
        render: (count: number) => (
          <Badge
            count={count}
            showZero
            style={{
              backgroundColor: count > 0 ? '#1890ff' : '#d9d9d9',
              fontWeight: 700,
              fontSize: 12,
            }}
            overflowCount={9999}
          />
        ),
      },
      {
        title: 'Trạng thái',
        dataIndex: 'trangThai',
        key: 'trangThai',
        width: 140,
        align: 'center',
        render: (val: string) => {
          const info = TRANG_THAI_MAP[val as keyof typeof TRANG_THAI_MAP] ?? {
            text: val,
            color: 'default',
          };
          return <Tag color={info.color}>{info.text}</Tag>;
        },
      },
      {
        title: 'Hành động',
        key: 'action',
        width: 120,
        align: 'center',
        render: (_: unknown, record: KhoaHocItem) => (
          <Space>
            <Tooltip title="Chỉnh sửa">
              <Button
                type="primary"
                ghost
                icon={<EditOutlined />}
                size="small"
                onClick={() => this.handleEdit(record)}
              />
            </Tooltip>
            <Tooltip
              title={
                record.soLuongHocVien > 0
                  ? 'Không thể xóa: đã có học viên'
                  : 'Xóa khóa học'
              }
            >
              <Popconfirm
                title={`Bạn có chắc muốn xóa "${record.tenKhoaHoc}"?`}
                onConfirm={() => this.handleDelete(record)}
                okText="Xóa"
                cancelText="Hủy"
                okButtonProps={{ danger: true }}
                disabled={record.soLuongHocVien > 0}
              >
                <Button
                  danger
                  ghost
                  icon={<DeleteOutlined />}
                  size="small"
                  disabled={record.soLuongHocVien > 0}
                />
              </Popconfirm>
            </Tooltip>
          </Space>
        ),
      },
    ];

    return (
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <Title level={3} style={{ margin: 0 }}>
              <BookOutlined style={{ marginRight: 10, color: '#1890ff' }} />
              Quản lý Khóa học Online
            </Title>
            <span style={{ color: '#8c8c8c', fontSize: 13 }}>
              Tổng số: <strong>{danhSach.length}</strong> khóa học
            </span>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={this.handleAdd}
            size="large"
          >
            Thêm khóa học
          </Button>
        </div>

        {/* Bộ lọc */}
        <Card className={styles.filterCard} bordered={false}>
          <Row gutter={[16, 12]} align="middle">
            <Col xs={24} sm={12} md={8}>
              <Input
                placeholder="Tìm kiếm theo tên khóa học..."
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                value={searchText}
                onChange={e => this.setState({ searchText: e.target.value })}
                allowClear
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder={
                  <>
                    <FilterOutlined /> Lọc theo giảng viên
                  </>
                }
                style={{ width: '100%' }}
                value={filterGiangVien}
                onChange={(v: string) => this.setState({ filterGiangVien: v })}
                allowClear
              >
                {GIANG_VIEN_LIST.map(gv => (
                  <Option key={gv} value={gv}>
                    {gv}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder={
                  <>
                    <FilterOutlined /> Lọc theo trạng thái
                  </>
                }
                style={{ width: '100%' }}
                value={filterTrangThai}
                onChange={(v: string) => this.setState({ filterTrangThai: v })}
                allowClear
              >
                {(Object.entries(TRANG_THAI_MAP) as [string, { text: string; color: string }][]).map(
                  ([key, val]) => (
                    <Option key={key} value={key}>
                      <Tag color={val.color} style={{ marginRight: 0 }}>
                        {val.text}
                      </Tag>
                    </Option>
                  ),
                )}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={4}>
              <span style={{ color: '#8c8c8c', fontSize: 13 }}>
                Hiển thị:{' '}
                <strong style={{ color: '#1890ff' }}>{filteredData.length}</strong> kết quả
              </span>
            </Col>
          </Row>
        </Card>

        {/* Bảng dữ liệu */}
        <Card className={styles.tableCard} bordered={false}>
          <Table<KhoaHocItem>
            dataSource={filteredData}
            columns={columns}
            rowKey="id"
            pagination={{
              pageSize: 8,
              showSizeChanger: true,
              showTotal: (total: number) => `Tổng ${total} khóa học`,
            }}
            scroll={{ x: 800 }}
            rowClassName={(record: KhoaHocItem) =>
              record.trangThai === 'DA_KET_THUC' ? styles.rowEnded : ''
            }
            locale={{ emptyText: 'Không có khóa học nào' }}
          />
        </Card>

        {/* Modal thêm / sửa */}
        {modalVisible && (
          <KhoaHocModal
            visible={modalVisible}
            editRecord={editRecord}
            danhSach={danhSach}
          />
        )}
      </div>
    );
  }
}

export default KhoaHocPage;
