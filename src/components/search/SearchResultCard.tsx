import { memo } from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import type { IpAssetSummary } from '@/types/ipAsset.types';
import { formatAssetType } from '@/utils/formatAssetType';
import { formatStatus, getStatusColor } from '@/utils/formatStatus';
import { formatDate } from '@/utils/formatDate';
import { ASSET_TYPE_COLOR } from '@/utils/constants';

interface SearchResultCardProps {
  asset: IpAssetSummary;
  onSelect: (id: string) => void;
}

export const SearchResultCard = memo(function SearchResultCard({
  asset,
  onSelect,
}: SearchResultCardProps) {
  return (
    <Card
      sx={{
        borderRadius: 4,
        height: '100%',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 18px 38px rgba(21,101,192,0.12)',
        },
      }}
    >
      <CardActionArea onClick={() => onSelect(asset.id)} sx={{ height: '100%' }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            <Chip
              label={formatAssetType(asset.asset_type)}
              size="small"
              sx={{
                bgcolor: ASSET_TYPE_COLOR[asset.asset_type],
                color: '#fff',
                fontWeight: 600,
              }}
            />
            <Chip
              label={formatStatus(asset.status)}
              size="small"
              color={getStatusColor(asset.status)}
              variant="outlined"
            />
          </Box>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            {asset.title}
          </Typography>
          <Divider />
          <Stack spacing={1} sx={{ mt: 'auto' }}>
            <Typography variant="body2" color="text.secondary">
              Số đơn: {asset.application_number ?? 'Đang cập nhật'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Người nộp: {asset.applicant_name ?? asset.owner?.name ?? 'Đang cập nhật'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ngày cấp: {formatDate(asset.grant_date)}
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
});
