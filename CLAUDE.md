# CLAUDE.md – Frontend SHTT Bắc Ninh

> **Áp dụng cho:** Tất cả developer FE và Claude khi làm việc với codebase này  
> **Tech stack:** React 18 · TypeScript 5 · Vite · MUI v6 · Redux Toolkit · React Router v6  
> **Phiên bản tài liệu:** 1.0 – 24/04/2026  
> **Nguyên tắc cốt lõi:** Mobile-first · Nhất quán · Dễ maintain · Tích hợp sát API BE

---

## MỤC LỤC

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Cấu trúc thư mục](#2-cấu-trúc-thư-mục)
3. [Quy ước đặt tên](#3-quy-ước-đặt-tên)
4. [Tech Stack & Thư viện](#4-tech-stack--thư-viện)
5. [API Integration](#5-api-integration)
6. [Redux Store](#6-redux-store)
7. [Routing & Màn hình](#7-routing--màn-hình)
8. [Thiết kế UI – Mobile First](#8-thiết-kế-ui--mobile-first)
9. [Màn hình chi tiết](#9-màn-hình-chi-tiết)
10. [Auth & Phân quyền FE](#10-auth--phân-quyền-fe)
11. [Xử lý lỗi & Loading](#11-xử-lý-lỗi--loading)
12. [Quy tắc code](#12-quy-tắc-code)
13. [Checklist tạo màn hình mới](#13-checklist-tạo-màn-hình-mới)

---

## 1. Tổng quan dự án

Hệ thống tra cứu và quản lý Sở Hữu Trí Tuệ (SHTT) tỉnh Bắc Ninh. Frontend phục vụ 2 nhóm người dùng:

| Nhóm | Mô tả | Truy cập |
|------|-------|----------|
| **Guest** | Người dùng công khai, không cần đăng nhập | Trang chủ, Tra cứu |
| **Staff / Admin** | Cán bộ quản lý | Đăng nhập, Dashboard, CRUD |

### Các loại đối tượng SHTT trong hệ thống

```typescript
// Đồng bộ với BE enum AssetType
type AssetType = 'patent' | 'design' | 'trademark' | 'copyright' | 'gi' | 'craft';

// Đồng bộ với BE enum AssetStatus
type AssetStatus =
  | 'pending_formal'
  | 'pending_substantive'
  | 'published'
  | 'granted'
  | 'refused'
  | 'withdrawn'
  | 'expired'
  | 'lapsed';

// Roles
type UserRole = 'admin' | 'staff';
```

---

## 2. Cấu trúc thư mục

```
src/
├── api/                        # Tất cả lời gọi API
│   ├── axiosInstance.ts        # Axios instance + interceptors
│   ├── auth.api.ts
│   ├── ipAsset.api.ts
│   ├── patent.api.ts
│   ├── design.api.ts
│   ├── trademark.api.ts
│   ├── user.api.ts
│   └── stats.api.ts            # API biểu đồ / thống kê
│
├── store/                      # Redux Toolkit
│   ├── index.ts                # configureStore
│   ├── authSlice.ts
│   ├── ipAssetSlice.ts
│   ├── patentSlice.ts
│   ├── designSlice.ts
│   ├── trademarkSlice.ts
│   ├── userSlice.ts            # Chỉ Admin
│   └── uiSlice.ts              # Loading, modal, snackbar toàn cục
│
├── router/
│   ├── AppRouter.tsx
│   ├── ProtectedRoute.tsx      # Guard cho Staff/Admin
│   └── routes.ts               # Định nghĩa path constants
│
├── pages/
│   ├── guest/
│   │   ├── HomePage.tsx        # Trang chủ – biểu đồ tổng quan
│   │   ├── SearchPage.tsx      # Trang hub chọn danh mục
│   │   ├── PatentSearchPage.tsx
│   │   ├── DesignSearchPage.tsx
│   │   └── TrademarkSearchPage.tsx
│   └── admin/
│       ├── LoginPage.tsx
│       ├── DashboardPage.tsx
│       ├── IpAssetListPage.tsx # Danh sách + CRUD tất cả tài sản
│       ├── IpAssetFormPage.tsx # Tạo / Sửa tài sản
│       └── UserManagePage.tsx  # Chỉ Admin – CRUD tài khoản
│
├── components/
│   ├── common/                 # Dùng chung toàn app
│   │   ├── AppLayout.tsx       # Layout Guest (Header, Footer)
│   │   ├── AdminLayout.tsx     # Layout Admin (Sidebar, AppBar)
│   │   ├── LoadingOverlay.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── PageTitle.tsx
│   │   └── ConfirmDialog.tsx
│   ├── charts/                 # MUI X Charts wrappers
│   │   ├── AssetTypeDonut.tsx
│   │   ├── StatusBarChart.tsx
│   │   ├── TimelineLineChart.tsx
│   │   └── DistrictHeatMap.tsx
│   ├── search/
│   │   ├── SearchBar.tsx
│   │   ├── FilterPanel.tsx     # Bộ lọc nâng cao (Drawer trên mobile)
│   │   ├── SearchResultCard.tsx
│   │   ├── SearchResultList.tsx
│   │   └── AssetDetailModal.tsx # Modal chi tiết kết quả
│   └── admin/
│       ├── IpAssetTable.tsx    # Bảng danh sách có sort/filter/page
│       ├── IpAssetForm.tsx     # Form tạo/sửa (nhiều tab theo loại)
│       └── UserTable.tsx
│
├── hooks/
│   ├── useAuth.ts
│   ├── useSearchParams.ts      # Sync filter ↔ URL query string
│   └── useDebounce.ts
│
├── types/
│   ├── api.types.ts            # Response wrapper types
│   ├── ipAsset.types.ts
│   ├── user.types.ts
│   └── stats.types.ts
│
├── utils/
│   ├── formatDate.ts
│   ├── formatAssetType.ts      # AssetType → nhãn tiếng Việt
│   ├── formatStatus.ts
│   └── constants.ts
│
├── theme/
│   └── muiTheme.ts             # MUI theme override
│
└── main.tsx
```

---

## 3. Quy ước đặt tên

| Loại | Convention | Ví dụ |
|------|-----------|-------|
| Component file | `PascalCase.tsx` | `SearchResultCard.tsx` |
| Hook file | `camelCase.ts`, bắt đầu `use` | `useAuth.ts` |
| API file | `camelCase.api.ts` | `ipAsset.api.ts` |
| Slice file | `camelCase.slice.ts` | `authSlice.ts` |
| Type/Interface | `PascalCase` | `IpAssetDetail`, `ApiResponse<T>` |
| Biến / hàm | `camelCase` | `fetchAssetById`, `isLoading` |
| CSS class (nếu dùng) | `kebab-case` | `search-result-card` |
| Route path constant | `SCREAMING_SNAKE_CASE` | `ROUTES.PATENT_SEARCH` |
| Enum (FE) | `PascalCase` | `AssetType.PATENT` |

---

## 4. Tech Stack & Thư viện

```json
{
  "react": "^18.3",
  "typescript": "^5.4",
  "vite": "^5.x",
  "@mui/material": "^6.x",
  "@mui/icons-material": "^6.x",
  "@mui/x-charts": "^7.x",
  "@reduxjs/toolkit": "^2.x",
  "react-redux": "^9.x",
  "react-router-dom": "^6.x",
  "axios": "^1.x",
  "react-hook-form": "^7.x",
  "zod": "^3.x",
  "@hookform/resolvers": "^3.x",
  "dayjs": "^1.x"
}
```

### Quy tắc thư viện

- **Không** dùng `moment.js` – dùng `dayjs`.
- **Không** tự viết form validation – dùng `react-hook-form` + `zod`.
- **Không** dùng `styled-components` – dùng MUI `sx` prop hoặc `styled` từ `@mui/material/styles`.
- **Không** import barrel icon: `import SearchIcon from '@mui/icons-material/Search'` ✅
- Tất cả biểu đồ dùng `@mui/x-charts`, chỉ dùng `recharts` nếu cần loại biểu đồ MUI không có.

---

## 5. API Integration

### Base URL và Axios Instance

```typescript
// src/api/axiosInstance.ts
import axios from 'axios';
import { store } from '@/store';
import { logout } from '@/store/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor – đính kèm access token
api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor – xử lý 401 tự động
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Response wrapper type (đồng bộ với BE)

```typescript
// src/types/api.types.ts

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
```

### Các endpoint đã có của BE

```
# Auth
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh

# IP Assets – public (Guest đọc được)
GET    /api/v1/ip-assets                # list + filter + pagination
GET    /api/v1/ip-assets/:id            # chi tiết 1 tài sản
GET    /api/v1/ip-assets/stats          # số liệu thống kê cho biểu đồ

# IP Assets – Staff / Admin
POST   /api/v1/ip-assets
PATCH  /api/v1/ip-assets/:id
DELETE /api/v1/ip-assets/:id            # soft delete
DELETE /api/v1/ip-assets/:id/hard       # Admin only
POST   /api/v1/ip-assets/:id/restore    # Admin only

# Users – Admin only
GET    /api/v1/users
POST   /api/v1/users
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id
```

### Query params cho GET /ip-assets

```typescript
interface QueryIpAssetParams {
  q?: string;                       // full-text search
  asset_type?: AssetType | AssetType[];
  status?: AssetStatus;
  application_date_from?: string;   // YYYY-MM-DD
  application_date_to?: string;
  grant_date_from?: string;
  grant_date_to?: string;
  province_code?: string;
  // Tìm kiếm chuyên sâu theo loại
  ipc_code?: string;                // patent
  locarno_code?: string;            // design
  nice_class?: number;              // trademark
  // Phân trang + sort
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}
```

### Quy tắc gọi API

- Tất cả API call viết trong `src/api/*.api.ts` – **không** gọi axios trực tiếp trong component hay slice.
- Xử lý lỗi trong API file, ném lỗi có cấu trúc để Redux thunk bắt.
- Dùng `createAsyncThunk` của Redux Toolkit cho tất cả side-effects.

---

## 6. Redux Store

### Store Structure

```typescript
// src/store/index.ts
{
  auth: AuthState,       // token, user info, role
  ipAsset: IpAssetState, // list, detail, loading, error
  search: SearchState,   // query params, results, pagination
  user: UserState,       // admin: danh sách user
  ui: UiState,           // globalLoading, snackbar, confirmDialog
}
```

### AuthSlice

```typescript
interface AuthState {
  accessToken: string | null;
  user: {
    id: string;
    username: string;
    email: string;
    role: UserRole;
  } | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}
```

Persist `accessToken` và `user` vào `localStorage` (dùng `redux-persist` hoặc middleware thủ công).  
**Không persist** `loading` và `error`.

### SearchSlice

```typescript
interface SearchState {
  filters: QueryIpAssetParams;   // Sync 2 chiều với URL params
  results: IpAssetSummary[];
  meta: PaginationMeta | null;
  hasSearched: boolean;          // false = hiển thị biểu đồ; true = hiển thị kết quả
  loading: boolean;
  error: string | null;
}
```

**Quy tắc quan trọng:** `hasSearched = false` → hiển thị biểu đồ thống kê của danh mục.  
`hasSearched = true` → hiển thị danh sách kết quả tìm kiếm.

### Async State Pattern

```typescript
// Dùng đúng 3 case: pending / fulfilled / rejected
builder
  .addCase(fetchAssets.pending, (state) => {
    state.loading = true;
    state.error = null;
  })
  .addCase(fetchAssets.fulfilled, (state, action) => {
    state.loading = false;
    state.results = action.payload.data;
    state.meta = action.payload.meta ?? null;
    state.hasSearched = true;
  })
  .addCase(fetchAssets.rejected, (state, action) => {
    state.loading = false;
    state.error = action.payload as string;
  });
```

---

## 7. Routing & Màn hình

```typescript
// src/router/routes.ts
export const ROUTES = {
  HOME: '/',
  SEARCH: '/search',
  PATENT_SEARCH: '/search/patent',
  DESIGN_SEARCH: '/search/design',
  TRADEMARK_SEARCH: '/search/trademark',
  LOGIN: '/login',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_ASSETS: '/admin/ip-assets',
  ADMIN_ASSETS_CREATE: '/admin/ip-assets/create',
  ADMIN_ASSETS_EDIT: '/admin/ip-assets/:id/edit',
  ADMIN_USERS: '/admin/users',          // Admin only
} as const;
```

### AppRouter

```tsx
// src/router/AppRouter.tsx
<Routes>
  {/* Guest layout */}
  <Route element={<AppLayout />}>
    <Route path={ROUTES.HOME} element={<HomePage />} />
    <Route path={ROUTES.SEARCH} element={<SearchPage />} />
    <Route path={ROUTES.PATENT_SEARCH} element={<PatentSearchPage />} />
    <Route path={ROUTES.DESIGN_SEARCH} element={<DesignSearchPage />} />
    <Route path={ROUTES.TRADEMARK_SEARCH} element={<TrademarkSearchPage />} />
  </Route>

  {/* Auth */}
  <Route path={ROUTES.LOGIN} element={<LoginPage />} />

  {/* Admin layout – cần đăng nhập */}
  <Route element={<ProtectedRoute />}>
    <Route element={<AdminLayout />}>
      <Route path={ROUTES.ADMIN_DASHBOARD} element={<DashboardPage />} />
      <Route path={ROUTES.ADMIN_ASSETS} element={<IpAssetListPage />} />
      <Route path={ROUTES.ADMIN_ASSETS_CREATE} element={<IpAssetFormPage />} />
      <Route path={ROUTES.ADMIN_ASSETS_EDIT} element={<IpAssetFormPage />} />
      {/* Admin only */}
      <Route element={<ProtectedRoute requiredRole="admin" />}>
        <Route path={ROUTES.ADMIN_USERS} element={<UserManagePage />} />
      </Route>
    </Route>
  </Route>
</Routes>
```

---

## 8. Thiết kế UI – Mobile First

### MUI Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| `xs` | 0–599px | Mobile – 1 cột, full-width |
| `sm` | 600–899px | Tablet – 2 cột |
| `md` | 900–1199px | Desktop nhỏ – sidebar 240px |
| `lg` | 1200px+ | Desktop lớn |

### Theme Override

```typescript
// src/theme/muiTheme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: { main: '#1565C0' },    // Xanh dương – màu chủ đạo SHTT
    secondary: { main: '#E65100' },  // Cam – accent
    background: { default: '#F5F7FA' },
  },
  typography: {
    fontFamily: '"Be Vietnam Pro", "Roboto", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 8, textTransform: 'none' } },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
  },
});
```

### Quy tắc responsive

```tsx
// ✅ Luôn định nghĩa từ mobile trước
<Box sx={{ px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2, md: 3 } }}>

// ✅ Grid responsive
<Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
  <Grid item xs={12} sm={6} md={4}>

// ✅ Typography scale
<Typography variant="h4" sx={{ fontSize: { xs: '1.4rem', md: '2.125rem' } }}>
```

---

## 9. Màn hình chi tiết

### 9.1. Trang Chủ (HomePage) – Guest

**Mục tiêu:** Tổng quan trực quan về SHTT Bắc Ninh, không cần đăng nhập.

**Nội dung:**
- Hero section: tiêu đề + nút CTA ("Tra cứu sáng chế", "Tra cứu nhãn hiệu", "Tra cứu kiểu dáng")
- **Biểu đồ Donut** – Phân bổ theo loại tài sản (patent / design / trademark / gi / copyright)
- **Biểu đồ cột** – Số lượng đăng ký theo năm (5 năm gần nhất)
- **Biểu đồ Line** – Xu hướng cấp bằng theo tháng trong năm hiện tại
- Bảng số liệu nhanh: tổng số từng loại, tỷ lệ được cấp

**API:** `GET /api/v1/ip-assets/stats`

**UX Notes:**
- Skeleton loading cho toàn bộ biểu đồ
- Tooltip biểu đồ hiển thị tiếng Việt
- Tất cả biểu đồ responsive (`width="100%"` MUI X Charts)

---

### 9.2. Trang Tìm Kiếm (SearchPage) – Guest

**Cấu trúc URL:**
```
/search           → Trang hub – chọn danh mục
/search/patent    → Tìm kiếm Sáng chế
/search/design    → Tìm kiếm Kiểu dáng CN
/search/trademark → Tìm kiếm Nhãn hiệu
```

**Luồng mỗi trang tìm kiếm chuyên sâu:**

```
Vào trang lần đầu (hasSearched = false)
  → Hiển thị biểu đồ thống kê của danh mục đó
  → SearchBar + FilterPanel thu gọn ở trên

Sau khi ấn Tìm kiếm (hasSearched = true)
  → Ẩn biểu đồ
  → Hiển thị danh sách kết quả (SearchResultList)
  → FilterPanel giữ nguyên để lọc tiếp

Ấn vào 1 kết quả
  → Mở AssetDetailModal (không navigate sang trang mới)
```

**Bộ lọc chung:**
- Từ khóa (full-text) – `q`
- Trạng thái – `status`
- Khoảng ngày nộp đơn – `application_date_from`, `application_date_to`
- Khoảng ngày cấp bằng – `grant_date_from`, `grant_date_to`

**Bộ lọc riêng từng danh mục:**

| Danh mục | Bộ lọc thêm |
|----------|------------|
| Sáng chế (Patent) | Mã IPC (`ipc_code`), Tên nhà phát minh |
| Kiểu dáng (Design) | Mã Locarno (`locarno_code`), Sản phẩm áp dụng |
| Nhãn hiệu (Trademark) | Nhóm Nice (`nice_class`, 1–45), Loại nhãn hiệu |

**SearchResultCard:** Hiển thị tóm tắt:
- `title`, `asset_type` (Chip màu), `application_number`, `status` (Chip trạng thái), `grant_date`, ảnh đại diện (nếu có)

**Sync filter ↔ URL:** Dùng hook `useSearchParams` để params tìm kiếm phản ánh lên URL → có thể share link.

---

### 9.3. Modal Chi tiết (AssetDetailModal)

Dùng MUI `Dialog` – `fullScreen` trên mobile (`xs`), `maxWidth="md"` trên desktop.

**Thông tin chung (mọi loại):**
- Tên tài sản, loại, trạng thái
- Số đơn, ngày nộp, số công bố, ngày công bố
- Số bằng / GCN, ngày cấp, ngày hết hạn
- Chủ đơn / Chủ bằng (tên + địa chỉ)

**Thông tin riêng theo loại:**
- **Patent:** Danh sách nhà phát minh, mã IPC, tóm tắt sáng chế
- **Design:** Gallery ảnh kiểu dáng, mã Locarno, sản phẩm áp dụng
- **Trademark:** Logo/hình ảnh nhãn hiệu, nhóm Nice, mã Vienna
- **GI:** Vùng địa lý, đặc trưng sản phẩm
- **Copyright:** Tác giả, loại tác phẩm, mẫu tác phẩm

---

### 9.4. Màn Đăng Nhập (LoginPage)

- Form: `username` + `password` – dùng `react-hook-form` + `zod`
- Hiển thị lỗi đúng: 401 → "Sai tên đăng nhập hoặc mật khẩu"
- Sau đăng nhập thành công → redirect `/admin/dashboard`
- Không có nút "Đăng ký" – tài khoản do Admin tạo

```typescript
// Validation schema
const loginSchema = z.object({
  username: z.string().min(1, 'Tên đăng nhập không được để trống'),
  password: z.string().min(1, 'Mật khẩu không được để trống'),
});
```

---

### 9.5. Dashboard Admin (DashboardPage)

- Thống kê nhanh: tổng tài sản, mới trong tháng, đang chờ xử lý
- Biểu đồ tương tự trang chủ + thêm: số liệu theo người tạo, audit log gần đây
- Truy cập: Staff + Admin

---

### 9.6. Danh sách Tài sản – Admin (IpAssetListPage)

- Bảng MUI `Table` có: sort cột, filter nhanh, phân trang server-side
- Bộ lọc nhanh: loại tài sản, trạng thái, từ khóa
- Cột hành động: **Xem**, **Sửa**, **Xóa** (soft delete)
- Admin thêm: **Khôi phục**, **Xóa vĩnh viễn** (chỉ hiện với bản ghi đã xóa mềm)
- Nút **Thêm mới** → navigate `/admin/ip-assets/create`
- Nút **Xuất Excel** (gọi export API)

---

### 9.7. Form Tạo / Sửa Tài sản (IpAssetFormPage)

- Tab điều hướng: **Thông tin chung** | **Chi tiết [loại]** | **Phân loại** | **Hình ảnh**
- Chọn `asset_type` trước → render thêm tab chi tiết tương ứng
- Upload ảnh: preview trước khi upload, hiển thị ảnh đã upload
- Validation realtime với `zod` tương ứng từng loại
- Nút **Lưu nháp** (`status = pending_formal`) và **Xuất bản** (`status = published`)

---

### 9.8. Quản lý Tài khoản (UserManagePage) – Admin only

- Bảng: `username`, `email`, `role`, `is_active`, `last_login_at`
- Dialog tạo/sửa: `username`, `email`, `password` (chỉ khi tạo mới), `role`, `is_active`
- Không thể xóa tài khoản của chính mình
- FE chỉ render route và menu này khi `user.role === 'admin'`

---

## 10. Auth & Phân quyền FE

### Token Storage

```typescript
// Lưu vào localStorage khi đăng nhập thành công
localStorage.setItem('accessToken', token);
localStorage.setItem('user', JSON.stringify(user));

// Đọc lại khi app khởi động (initializeAuth action)
```

### ProtectedRoute

```tsx
// src/router/ProtectedRoute.tsx
export function ProtectedRoute({ requiredRole }: { requiredRole?: UserRole }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  }

  return <Outlet />;
}
```

### Ẩn UI theo role

```tsx
const { user } = useAuth();

{user?.role === 'admin' && (
  <MenuItem onClick={() => navigate(ROUTES.ADMIN_USERS)}>
    Quản lý tài khoản
  </MenuItem>
)}
```

---

## 11. Xử lý lỗi & Loading

### Global Snackbar (UiSlice)

```typescript
// Dispatch từ bất kỳ thunk nào
dispatch(showSnackbar({ message: 'Lưu thành công', severity: 'success' }));
dispatch(showSnackbar({ message: 'Không tìm thấy tài sản', severity: 'error' }));
```

### Loading State

- Trang nhiều block → dùng `Skeleton` từng block (không dùng spinner toàn trang).
- Action CRUD → `CircularProgress` trong nút bấm, disable nút trong lúc loading.
- Chuyển trang → dùng `Suspense` + `lazy()` cho page component.

### Xử lý lỗi từ API

```typescript
// Trong asyncThunk
} catch (error) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    return rejectWithValue(apiError?.error?.message || 'Có lỗi xảy ra');
  }
  return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
}
```

### Empty State

- Search không có kết quả: illustration + "Không tìm thấy kết quả phù hợp. Thử từ khóa khác."
- Bảng admin chưa có dữ liệu: empty state + nút "Thêm mới".

---

## 12. Quy tắc code

### Component

```tsx
// ✅ Named export cho component
export function SearchResultCard({ asset, onSelect }: SearchResultCardProps) { ... }

// ✅ Interface riêng cho props
interface SearchResultCardProps {
  asset: IpAssetSummary;
  onSelect: (id: string) => void;
}

// ✅ Memo cho component list nặng
export const SearchResultCard = memo(function SearchResultCard(...) { ... });
```

### Không được làm

- ❌ Gọi API trực tiếp trong component (`useEffect` + `fetch/axios`)
- ❌ Business logic trong component
- ❌ Hardcode URL API trong component hay slice
- ❌ Dùng `any` type
- ❌ `console.log` trong production code
- ❌ Inline style (`style={{ ... }}`) – dùng `sx` prop của MUI
- ❌ Truy cập `localStorage` trực tiếp trong component – dùng Redux state

---

## 13. Checklist tạo màn hình mới

### Cấu trúc

- [ ] File page trong đúng folder (`pages/guest/` hoặc `pages/admin/`)
- [ ] Đăng ký route trong `AppRouter.tsx` và `routes.ts`
- [ ] Bọc đúng layout (`AppLayout` hoặc `AdminLayout`)
- [ ] Bảo vệ bằng `ProtectedRoute` nếu cần đăng nhập

### Data

- [ ] Tạo API function trong `src/api/`
- [ ] Tạo `createAsyncThunk` trong slice
- [ ] Khai báo types trong `src/types/`
- [ ] Xử lý đủ 3 trạng thái: loading / success / error

### UI

- [ ] Mobile-first: test trên viewport 375px trước
- [ ] Skeleton loading cho data fetch
- [ ] Empty state khi không có dữ liệu
- [ ] Error state khi API lỗi
- [ ] Dùng MUI components – không tự tạo component đã có trong MUI

### Accessibility

- [ ] Tất cả ảnh có `alt` text
- [ ] Button icon có `aria-label`
- [ ] Form field có `label` liên kết

### Filter / Search

- [ ] Sync params với URL (dùng `useSearchParams`)
- [ ] Debounce input text (300ms)
- [ ] Reset về trang 1 khi thay đổi filter

---

## Phụ lục – Label tiếng Việt

### AssetType

```typescript
export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  patent: 'Sáng chế',
  design: 'Kiểu dáng công nghiệp',
  trademark: 'Nhãn hiệu',
  copyright: 'Quyền tác giả',
  gi: 'Chỉ dẫn địa lý',
  craft: 'Làng nghề',
};
```

### AssetStatus

```typescript
export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  pending_formal: 'Chờ thẩm định hình thức',
  pending_substantive: 'Chờ thẩm định nội dung',
  published: 'Đã công bố',
  granted: 'Đã cấp bằng',
  refused: 'Bị từ chối',
  withdrawn: 'Đã rút đơn',
  expired: 'Hết hiệu lực',
  lapsed: 'Mất hiệu lực',
};

export const ASSET_STATUS_COLOR: Record<
  AssetStatus,
  'success' | 'warning' | 'error' | 'default' | 'info'
> = {
  pending_formal: 'warning',
  pending_substantive: 'warning',
  published: 'info',
  granted: 'success',
  refused: 'error',
  withdrawn: 'default',
  expired: 'default',
  lapsed: 'error',
};
```

### UserRole

```typescript
export const USER_ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Quản trị viên',
  staff: 'Cán bộ',
};
```
