import React, { Component, createRef } from 'react';
import { connect, Dispatch } from 'umi';
import {
  Modal, Form, Input, Select, InputNumber, message, Row, Col,
} from 'antd';
import { FormInstance } from 'antd/es/form';
import {
  KhoaHocItem, KhoaHocModelState,
  TrangThaiEnum, GIANG_VIEN_LIST, TRANG_THAI_MAP,
} from '@/models/khoaHoc';

const { Option } = Select;
const { TextArea } = Input;

interface KhoaHocModalProps {
  dispatch: Dispatch;
  visible: boolean;
  editRecord: KhoaHocItem | null;
  danhSach: KhoaHocItem[];
}

type FormValues = Omit<KhoaHocItem, 'id'>;

@connect(({ khoaHoc }: { khoaHoc: KhoaHocModelState }) => ({ khoaHoc }))
class KhoaHocModal extends Component<KhoaHocModalProps> {
  formRef = createRef<FormInstance<FormValues>>();

  componentDidMount() {
    const { editRecord } = this.props;
    if (editRecord) {
      setTimeout(() => {
        this.formRef.current?.setFieldsValue(editRecord);
      }, 0);
    }
  }

  handleOk = () => {
    this.formRef.current
      ?.validateFields()
      .then((values: FormValues) => {
        const { dispatch, editRecord, danhSach } = this.props;

        // Kiểm tra tên không trùng
        const isDuplicate = danhSach.some(item => {
          const sameName =
            item.tenKhoaHoc.trim().toLowerCase() ===
            values.tenKhoaHoc.trim().toLowerCase();
          const isSelf = editRecord != null && item.id === editRecord.id;
          return sameName && !isSelf;
        });

        if (isDuplicate) {
          message.error('Tên khóa học đã tồn tại! Vui lòng nhập tên khác.');
          return;
        }

        if (editRecord) {
          dispatch({
            type: 'khoaHoc/updateKhoaHoc',
            payload: { ...values, id: editRecord.id },
          });
          message.success('Cập nhật khóa học thành công!');
        } else {
          dispatch({ type: 'khoaHoc/addKhoaHoc', payload: values });
          message.success('Thêm khóa học thành công!');
        }
      })
      .catch(() => {
        message.warning('Vui lòng kiểm tra lại thông tin!');
      });
  };

  handleCancel = () => {
    const { dispatch } = this.props;
    dispatch({ type: 'khoaHoc/setModal', payload: { visible: false, record: null } });
  };

  render() {
    const { visible, editRecord } = this.props;
    const isEdit = editRecord != null;

    return (
      <Modal
        title={
          <span style={{ fontSize: 16, fontWeight: 700 }}>
            {isEdit ? '✏️ Chỉnh sửa khóa học' : '➕ Thêm khóa học mới'}
          </span>
        }
        open={visible}
        onOk={this.handleOk}
        onCancel={this.handleCancel}
        okText={isEdit ? 'Cập nhật' : 'Thêm mới'}
        cancelText="Hủy"
        width={700}
        destroyOnClose
        okButtonProps={{ type: 'primary' }}
      >
        <Form<FormValues>
          ref={this.formRef}
          layout="vertical"
          style={{ marginTop: 12 }}
        >
          <Row gutter={16}>
            {/* Tên khóa học */}
            <Col span={24}>
              <Form.Item
                label="Tên khóa học"
                name="tenKhoaHoc"
                rules={[
                  { required: true, message: 'Vui lòng nhập tên khóa học!' },
                  { max: 100, message: 'Tên khóa học tối đa 100 ký tự!' },
                  { whitespace: true, message: 'Tên khóa học không được để trống!' },
                ]}
              >
                <Input
                  placeholder="Nhập tên khóa học (tối đa 100 ký tự)"
                  showCount
                  maxLength={100}
                />
              </Form.Item>
            </Col>

            {/* Giảng viên */}
            <Col xs={24} sm={12}>
              <Form.Item
                label="Giảng viên"
                name="giangVien"
                rules={[{ required: true, message: 'Vui lòng chọn giảng viên!' }]}
              >
                <Select placeholder="Chọn giảng viên" allowClear showSearch>
                  {GIANG_VIEN_LIST.map(gv => (
                    <Option key={gv} value={gv}>
                      {gv}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Số lượng học viên */}
            <Col xs={24} sm={12}>
              <Form.Item
                label="Số lượng học viên"
                name="soLuongHocVien"
                initialValue={0}
                rules={[
                  { required: true, message: 'Vui lòng nhập số lượng học viên!' },
                  { type: 'number', min: 0, message: 'Số lượng học viên không được âm!' },
                ]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="Nhập số lượng học viên"
                  formatter={(value?: number) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value?: string) =>
                    Number((value ?? '').replace(/,/g, ''))
                  }
                />
              </Form.Item>
            </Col>

            {/* Trạng thái */}
            <Col span={24}>
              <Form.Item
                label="Trạng thái"
                name="trangThai"
                initialValue={'DANG_MO' as TrangThaiEnum}
                rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
              >
                <Select placeholder="Chọn trạng thái khóa học">
                  {(
                    Object.entries(TRANG_THAI_MAP) as [
                      TrangThaiEnum,
                      { text: string; color: string },
                    ][]
                  ).map(([key, val]) => (
                    <Option key={key} value={key}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor:
                            val.color === 'green'
                              ? '#52c41a'
                              : val.color === 'red'
                              ? '#ff4d4f'
                              : '#fa8c16',
                          marginRight: 8,
                        }}
                      />
                      {val.text}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Mô tả HTML */}
            <Col span={24}>
              <Form.Item
                label={
                  <span>
                    Mô tả khóa học{' '}
                    <span style={{ color: '#8c8c8c', fontWeight: 400, fontSize: 12 }}>
                      (hỗ trợ nhập HTML)
                    </span>
                  </span>
                }
                name="moTa"
                rules={[{ required: true, message: 'Vui lòng nhập mô tả khóa học!' }]}
              >
                <TextArea
                  rows={5}
                  placeholder="Nhập mô tả. Hỗ trợ HTML, ví dụ: <p>Nội dung</p><ul><li>Mục 1</li></ul>"
                  style={{ fontFamily: 'monospace', fontSize: 13 }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    );
  }
}

export default KhoaHocModal;
