import {
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Paper,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { IpAssetDetail } from '@/types/ipAsset.types';
import type { AssetDocument, AssetImage } from '@/types/ipAsset.types';
import type { CraftVillage } from '@/types/entity.types';
import { formatAssetType } from '@/utils/formatAssetType';
import { formatStatus, getStatusColor } from '@/utils/formatStatus';
import { formatDate } from '@/utils/formatDate';

interface AssetDetailModalProps {
  open: boolean;
  asset: IpAssetDetail | null;
  images?: AssetImage[];
  documents?: AssetDocument[];
  craftVillages?: CraftVillage[];
  loading: boolean;
  onClose: () => void;
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <Grid item xs={12} sm={6}>
      <Paper
        variant="outlined"
        sx={{ p: 1.5, borderRadius: 3, height: '100%', backgroundColor: 'background.paper' }}
      >
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography variant="body2" fontWeight={500}>
          {value}
        </Typography>
      </Paper>
    </Grid>
  );
}

export function AssetDetailModal({
  open,
  asset,
  images = [],
  documents = [],
  craftVillages = [],
  loading,
  onClose,
}: AssetDetailModalProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const owners = asset?.owners ?? [];
  const patentDetail = asset?.patent_detail;
  const designDetail = asset?.design_detail;
  const trademarkDetail = asset?.trademark_detail;
  const giDetail = asset?.gi_detail;
  const copyrightDetail = asset?.copyright_detail;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth fullScreen={fullScreen}>
      <DialogTitle sx={{ pr: 6 }}>
        {loading ? <Skeleton width="60%" /> : (asset?.title ?? 'Chi tiết tài sản')}
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
          aria-label="Đóng"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : asset ? (
          <Box>
            <Stack
              spacing={2}
              sx={{
                p: { xs: 2, md: 3 },
                mb: 3,
                borderRadius: 4,
                background:
                  'linear-gradient(135deg, rgba(21,101,192,0.08) 0%, rgba(230,81,0,0.08) 100%)',
              }}
            >
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={formatAssetType(asset.asset_type)} color="primary" size="small" />
              <Chip
                label={formatStatus(asset.status)}
                color={getStatusColor(asset.status)}
                size="small"
                variant="outlined"
              />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Hồ sơ chi tiết tài sản sở hữu trí tuệ, bao gồm thông tin nộp đơn, cấp bằng và các
                trường chuyên ngành theo từng loại tài sản.
              </Typography>
            </Stack>

            <Typography variant="h6" gutterBottom fontWeight={600}>
              Thông tin chung
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <InfoRow label="Số đơn" value={asset.application_number} />
              <InfoRow label="Ngày nộp đơn" value={formatDate(asset.application_date)} />
              <InfoRow label="Số công bố" value={asset.publication_number} />
              <InfoRow label="Ngày công bố" value={formatDate(asset.publication_date)} />
              <InfoRow label="Số bằng / GCN" value={asset.grant_number ?? asset.certificate_number} />
              <InfoRow label="Ngày cấp" value={formatDate(asset.grant_date)} />
              <InfoRow label="Ngày hết hạn" value={formatDate(asset.expiry_date)} />
              <InfoRow label="Người nộp đơn" value={asset.applicant_name} />
            </Grid>

            {owners.length > 0 && (
              <>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chủ đơn / Chủ bằng
                </Typography>
                {owners.map((owner, i) => (
                  <Paper key={i} variant="outlined" sx={{ mb: 1, p: 1.5, borderRadius: 3 }}>
                    <Typography variant="body2" fontWeight={500}>
                      {owner.name}
                    </Typography>
                    {owner.address && (
                      <Typography variant="body2" color="text.secondary">
                        {owner.address}
                      </Typography>
                    )}
                  </Paper>
                ))}
              </>
            )}

            {patentDetail && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chi tiết Sáng chế
                </Typography>
                <Grid container spacing={2}>
                  <InfoRow label="Mã IPC" value={patentDetail.ipc_codes?.join(', ')} />
                  {(patentDetail.inventors?.length ?? 0) > 0 && (
                    <InfoRow
                      label="Nhà phát minh"
                      value={patentDetail.inventors?.join(', ')}
                    />
                  )}
                </Grid>
                {patentDetail.abstract && (
                  <Paper variant="outlined" sx={{ mt: 2, p: 2, borderRadius: 3 }}>
                    <Typography variant="caption" color="text.secondary">
                      Tóm tắt
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {patentDetail.abstract}
                    </Typography>
                  </Paper>
                )}
              </>
            )}

            {trademarkDetail && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chi tiết Nhãn hiệu
                </Typography>
                <Grid container spacing={2}>
                  <InfoRow
                    label="Nhóm Nice"
                    value={trademarkDetail.nice_classes?.map((n) => `Nhóm ${n}`).join(', ')}
                  />
                  <InfoRow label="Loại nhãn hiệu" value={trademarkDetail.trademark_type} />
                  <InfoRow
                    label="Mã Vienna"
                    value={trademarkDetail.vienna_codes?.join(', ')}
                  />
                </Grid>
              </>
            )}

            {designDetail && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chi tiết Kiểu dáng
                </Typography>
                <Grid container spacing={2}>
                  <InfoRow
                    label="Mã Locarno"
                    value={designDetail.locarno_codes?.join(', ')}
                  />
                  <InfoRow label="Sản phẩm áp dụng" value={designDetail.product_description} />
                </Grid>
              </>
            )}

            {giDetail && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chi tiết Chỉ dẫn địa lý
                </Typography>
                <Grid container spacing={2}>
                  <InfoRow label="Vùng địa lý" value={giDetail.geographical_area} />
                  <InfoRow
                    label="Đặc trưng sản phẩm"
                    value={giDetail.product_characteristics}
                  />
                </Grid>
              </>
            )}

            {copyrightDetail && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Chi tiết Quyền tác giả
                </Typography>
                <Grid container spacing={2}>
                  <InfoRow label="Tác giả" value={copyrightDetail.authors?.join(', ')} />
                  <InfoRow label="Loại tác phẩm" value={copyrightDetail.work_type} />
                </Grid>
              </>
            )}

            {images.length > 0 && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Hình ảnh đính kèm
                </Typography>
                <Grid container spacing={2}>
                  {images.map((image) => (
                    <Grid item xs={12} sm={6} md={4} key={image.id}>
                      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 3 }}>
                        <Box
                          component="img"
                          src={image.image_url}
                          alt={asset.title}
                          sx={{
                            width: '100%',
                            height: 160,
                            objectFit: 'cover',
                            borderRadius: 2,
                            display: 'block',
                          }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          {image.view_angle ?? 'Ảnh tài sản'}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}

            {documents.length > 0 && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Tài liệu đính kèm
                </Typography>
                <Stack spacing={1}>
                  {documents.map((document) => (
                    <Paper key={document.id} variant="outlined" sx={{ p: 1.5, borderRadius: 3 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {document.original_filename ?? `Tài liệu ${document.id}`}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Loại: {document.doc_type ?? 'Khác'}
                      </Typography>
                      {document.doc_url && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          <a href={document.doc_url} target="_blank" rel="noreferrer">
                            Mở tài liệu
                          </a>
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
              </>
            )}

            {craftVillages.length > 0 && (
              <>
                <Divider sx={{ mb: 2, mt: 2 }} />
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Làng nghề liên kết
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {craftVillages.map((village) => (
                    <Chip
                      key={village.id}
                      label={village.village_name}
                      color="secondary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </>
            )}
          </Box>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
