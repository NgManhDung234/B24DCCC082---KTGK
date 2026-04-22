import { Reducer, Effect } from 'umi';

const LOCAL_KEY = 'khoa_hoc_data';


export type TrangThaiEnum = 'DANG_MO' | 'DA_KET_THUC' | 'TAM_DUNG';

export interface KhoaHocItem {
  id: number;
  tenKhoaHoc: string;
  giangVien: string;
  soLuongHocVien: number;
  moTa: string;
  trangThai: TrangThaiEnum;
}

export interface KhoaHocModelState {
  danhSach: KhoaHocItem[];
  modalVisible: boolean;
  editRecord: KhoaHocItem | null;
}

export interface KhoaHocModelType {
  namespace: 'khoaHoc';
  state: KhoaHocModelState;
  effects: {
    fetchAll: Effect;
    addKhoaHoc: Effect;
    updateKhoaHoc: Effect;
    deleteKhoaHoc: Effect;
  };
  reducers: {
    saveList: Reducer<KhoaHocModelState>;
    setModal: Reducer<KhoaHocModelState>;
  };
}


export const GIANG_VIEN_LIST: string[] = [
  'Nguyễn Văn An',
  'Trần Thị Bình',
  'Lê Minh Cường',
  'Phạm Hồng Đức',
  'Hoàng Thị Em',
  'Vũ Quang Phúc',
];

export const TRANG_THAI_MAP: Record<TrangThaiEnum, { text: string; color: string }> = {
  DANG_MO: { text: 'Đang mở', color: 'green' },
  DA_KET_THUC: { text: 'Đã kết thúc', color: 'red' },
  TAM_DUNG: { text: 'Tạm dừng', color: 'orange' },
};


const DEFAULT_DATA: KhoaHocItem[] = [
  {
    id: 1,
    tenKhoaHoc: 'Lập trình React từ cơ bản đến nâng cao',
    giangVien: 'Nguyễn Văn An',
    soLuongHocVien: 120,
    moTa: '<p>Khóa học React toàn diện. Học viên nắm vững React Hooks, Redux và best practices.</p>',
    trangThai: 'DANG_MO',
  },
  {
    id: 2,
    tenKhoaHoc: 'Node.js và Express.js Backend',
    giangVien: 'Trần Thị Bình',
    soLuongHocVien: 85,
    moTa: '<p>Xây dựng REST API với Node.js và Express. Tích hợp MongoDB và PostgreSQL.</p>',
    trangThai: 'DANG_MO',
  },
  {
    id: 3,
    tenKhoaHoc: 'Python cho Data Science',
    giangVien: 'Lê Minh Cường',
    soLuongHocVien: 200,
    moTa: '<p>Phân tích dữ liệu với Python, Pandas, NumPy và Matplotlib.</p>',
    trangThai: 'DA_KET_THUC',
  },
  {
    id: 4,
    tenKhoaHoc: 'Java Spring Boot Microservices',
    giangVien: 'Phạm Hồng Đức',
    soLuongHocVien: 0,
    moTa: '<p>Xây dựng hệ thống microservices với Spring Boot, Docker và Kubernetes.</p>',
    trangThai: 'TAM_DUNG',
  },
  {
    id: 5,
    tenKhoaHoc: 'Flutter Mobile Development',
    giangVien: 'Nguyễn Văn An',
    soLuongHocVien: 60,
    moTa: '<p>Phát triển ứng dụng mobile đa nền tảng với Flutter và Dart.</p>',
    trangThai: 'DANG_MO',
  },
  {
    id: 6,
    tenKhoaHoc: 'DevOps và CI/CD Pipeline',
    giangVien: 'Trần Thị Bình',
    soLuongHocVien: 0,
    moTa: '<p>Triển khai CI/CD với Jenkins, GitHub Actions. Quản lý hạ tầng với Terraform.</p>',
    trangThai: 'TAM_DUNG',
  },
];


function loadFromStorage(): KhoaHocItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return JSON.parse(raw) as KhoaHocItem[];
  } catch (_) {
    // ignore parse errors
  }
  localStorage.setItem(LOCAL_KEY, JSON.stringify(DEFAULT_DATA));
  return DEFAULT_DATA;
}

function saveToStorage(data: KhoaHocItem[]): void {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
}


const KhoaHocModel: KhoaHocModelType = {
  namespace: 'khoaHoc',

  state: {
    danhSach: [],
    modalVisible: false,
    editRecord: null,
  },

  effects: {
    *fetchAll(_, { put }) {
      const data = loadFromStorage();
      yield put({ type: 'saveList', payload: data });
    },

    *addKhoaHoc({ payload }, { put, select }) {
      const { danhSach } = yield select(
        (state: { khoaHoc: KhoaHocModelState }) => state.khoaHoc,
      );
      const newId =
        danhSach.length > 0 ? Math.max(...danhSach.map((k: KhoaHocItem) => k.id)) + 1 : 1;
      const newRecord: KhoaHocItem = { ...payload, id: newId };
      const newList: KhoaHocItem[] = [...danhSach, newRecord];
      saveToStorage(newList);
      yield put({ type: 'saveList', payload: newList });
      yield put({ type: 'setModal', payload: { visible: false, record: null } });
    },

    *updateKhoaHoc({ payload }, { put, select }) {
      const { danhSach } = yield select(
        (state: { khoaHoc: KhoaHocModelState }) => state.khoaHoc,
      );
      const newList: KhoaHocItem[] = danhSach.map((k: KhoaHocItem) =>
        k.id === payload.id ? { ...k, ...payload } : k,
      );
      saveToStorage(newList);
      yield put({ type: 'saveList', payload: newList });
      yield put({ type: 'setModal', payload: { visible: false, record: null } });
    },

    *deleteKhoaHoc({ payload: id }, { put, select }) {
      const { danhSach } = yield select(
        (state: { khoaHoc: KhoaHocModelState }) => state.khoaHoc,
      );
      const newList: KhoaHocItem[] = danhSach.filter((k: KhoaHocItem) => k.id !== id);
      saveToStorage(newList);
      yield put({ type: 'saveList', payload: newList });
    },
  },

  reducers: {
    saveList(state, { payload }) {
      return { ...state, danhSach: payload };
    },
    setModal(state, { payload }) {
      return { ...state, modalVisible: payload.visible, editRecord: payload.record };
    },
  },
};

export default KhoaHocModel;
