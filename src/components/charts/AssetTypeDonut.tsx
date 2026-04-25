import { PieChart } from '@mui/x-charts/PieChart';
import { Box, Skeleton, Typography } from '@mui/material';
import type { AssetTypeCount } from '@/types/stats.types';
import { ASSET_TYPE_LABEL, ASSET_TYPE_COLOR } from '@/utils/constants';
import type { AssetType } from '@/types/ipAsset.types';

interface AssetTypeDonutProps {
  data: AssetTypeCount[];
  loading?: boolean;
}

export function AssetTypeDonut({ data, loading }: AssetTypeDonutProps) {
  if (loading) return <Skeleton variant="circular" width={280} height={280} sx={{ mx: 'auto' }} />;

  const chartData = data.map((item) => ({
    id: item.asset_type,
    value: item.count,
    label: ASSET_TYPE_LABEL[item.asset_type as AssetType] ?? item.asset_type,
    color: ASSET_TYPE_COLOR[item.asset_type as AssetType],
  }));

  if (chartData.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary">Chưa có dữ liệu</Typography>
      </Box>
    );
  }

  return (
    <PieChart
      series={[{ data: chartData, innerRadius: 60, outerRadius: 120 }]}
      width={320}
      height={280}
      slotProps={{ legend: { direction: 'column', position: { vertical: 'middle', horizontal: 'right' } } }}
    />
  );
}
