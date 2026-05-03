import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, CircularProgress, Container } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  createIpAsset,
  fetchIpAssetById,
  updateIpAsset,
  uploadIpAssetDocument,
  uploadIpAssetImage,
} from '@/store/ipAssetSlice';
import { showSnackbar } from '@/store/uiSlice';
import { IpAssetForm, type IpAssetFormAttachments } from '@/components/admin/IpAssetForm';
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

  const uploadAttachments = async (assetId: string, attachments: IpAssetFormAttachments) => {
    for (const [index, file] of attachments.imageFiles.entries()) {
      const result = await dispatch(
        uploadIpAssetImage({ id: assetId, file, is_primary: index === 0 })
      );
      if (uploadIpAssetImage.rejected.match(result)) {
        throw new Error(typeof result.payload === 'string' ? result.payload : 'Tải ảnh thất bại');
      }
    }

    for (const file of attachments.documentFiles) {
      const result = await dispatch(uploadIpAssetDocument({ id: assetId, file }));
      if (uploadIpAssetDocument.rejected.match(result)) {
        throw new Error(typeof result.payload === 'string' ? result.payload : 'Tải tài liệu thất bại');
      }
    }
  };

  const handleSubmit = async (
    data: IpAssetFormData,
    isDraft: boolean,
    attachments: IpAssetFormAttachments
  ) => {
    const payload = { ...data, status: isDraft ? 'pending_formal' : data.status } as IpAssetFormData;

    if (isEdit && id) {
      const result = await dispatch(updateIpAsset({ id, payload }));
      if (updateIpAsset.fulfilled.match(result)) {
        try {
          await uploadAttachments(result.payload.id, attachments);
          dispatch(showSnackbar({ message: 'Đã cập nhật tài sản', severity: 'success' }));
        } catch (error) {
          dispatch(
            showSnackbar({
              message: error instanceof Error ? error.message : 'Tải tệp đính kèm thất bại',
              severity: 'warning',
            })
          );
        }
        navigate(ROUTES.ADMIN_ASSETS);
      } else {
        dispatch(showSnackbar({ message: 'Cập nhật thất bại', severity: 'error' }));
      }
    } else {
      const result = await dispatch(createIpAsset(payload));
      if (createIpAsset.fulfilled.match(result)) {
        try {
          await uploadAttachments(result.payload.id, attachments);
          dispatch(showSnackbar({ message: 'Đã tạo tài sản mới', severity: 'success' }));
        } catch (error) {
          dispatch(
            showSnackbar({
              message: error instanceof Error ? error.message : 'Tải tệp đính kèm thất bại',
              severity: 'warning',
            })
          );
        }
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
