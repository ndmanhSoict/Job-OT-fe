import { BarChart } from '@mui/x-charts/BarChart';
import { Skeleton } from '@mui/material';
import type { YearlyRegistration } from '@/types/stats.types';

interface StatusBarChartProps {
  data: YearlyRegistration[];
  loading?: boolean;
}

export function StatusBarChart({ data, loading }: StatusBarChartProps) {
  if (loading) return <Skeleton variant="rectangular" height={280} />;

  return (
    <BarChart
      xAxis={[{ scaleType: 'band', data: data.map((d) => String(d.year)) }]}
      series={[{ data: data.map((d) => d.count), label: 'Số đơn đăng ký', color: '#1565C0' }]}
      height={280}
    />
  );
}
