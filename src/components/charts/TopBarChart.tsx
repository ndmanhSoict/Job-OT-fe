import { BarChart } from '@mui/x-charts/BarChart';
import { Box, Skeleton, Typography } from '@mui/material';

interface TopBarChartItem {
  name: string;
  count: number;
}

interface TopBarChartProps {
  data: TopBarChartItem[];
  loading?: boolean;
  color?: string;
  label?: string;
}

export function TopBarChart({ data, loading, color = '#1565C0', label = 'Số lượng' }: TopBarChartProps) {
  if (loading) return <Skeleton variant="rectangular" height={220} />;

  if (data.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography color="text.secondary" variant="body2">
          Chưa có dữ liệu
        </Typography>
      </Box>
    );
  }

  const items = [...data]
    .sort((a, b) => b.count - a.count)
    .slice(0, 7)
    .map((d) => ({
      name: d.name.length > 30 ? d.name.slice(0, 30) + '…' : d.name,
      count: d.count,
    }));

  return (
    <BarChart
      layout="horizontal"
      yAxis={[{ scaleType: 'band', data: items.map((d) => d.name) }]}
      xAxis={[{ label }]}
      series={[{ data: items.map((d) => d.count), label, color }]}
      height={Math.max(180, items.length * 38 + 60)}
      margin={{ left: 180, right: 16, top: 8, bottom: 40 }}
    />
  );
}
