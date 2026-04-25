import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, CircularProgress, Container } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchIpAssetById, createIpAsset, updateIpAsset } from '@/store/ipAssetSlice';
import { showSnackbar } from '@/store/uiSlice';
import { IpAssetForm } from '@/components/admin/IpAssetForm';
import { PageTitle } from '@/components/common/PageTitle';
import { ROUTES } from '@/router/routes';
import type { IpAssetFormData } from '@/types/ipAsset.types';

export function IpAssetFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { detail, detailLoading, submitting, error } = useAppSelector((s) => s.ipAsset);

  useEffect(() => {
    if (isEdit && id) dispatch(fetchIpAssetById(id));
  }, [dispatch, id, isEdit]);

  const handleSubmit = async (data: IpAssetFormData, isDraft: boolean) => {
    const payload = { ...data, status: isDraft ? 'pending_formal' : data.status } as IpAssetFormData;

    if (isEdit && id) {
      const result = await dispatch(updateIpAsset({ id, payload }));
      if (updateIpAsset.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã cập nhật tài sản', severity: 'success' }));
        navigate(ROUTES.ADMIN_ASSETS);
      } else {
        dispatch(showSnackbar({ message: 'Cập nhật thất bại', severity: 'error' }));
      }
    } else {
      const result = await dispatch(createIpAsset(payload));
      if (createIpAsset.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã tạo tài sản mới', severity: 'success' }));
        navigate(ROUTES.ADMIN_ASSETS);
      } else {
        dispatch(showSnackbar({ message: 'Tạo tài sản thất bại', severity: 'error' }));
      }
    }
  };

  if (isEdit && detailLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md">
      <PageTitle
        title={isEdit ? 'Sửa Tài sản' : 'Thêm Tài sản Mới'}
        subtitle="Cập nhật thông tin chung, trạng thái và dữ liệu phân loại của hồ sơ SHTT"
      />
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      <IpAssetForm
        initial={isEdit ? detail ?? undefined : undefined}
        loading={submitting}
        onSubmit={handleSubmit}
      />
    </Container>
  );
}
