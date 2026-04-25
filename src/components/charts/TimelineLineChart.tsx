import { LineChart } from '@mui/x-charts/LineChart';
import { Skeleton } from '@mui/material';
import type { MonthlyGrant } from '@/types/stats.types';

interface TimelineLineChartProps {
  data: MonthlyGrant[];
  loading?: boolean;
}

const MONTH_LABELS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

export function TimelineLineChart({ data, loading }: TimelineLineChartProps) {
  if (loading) return <Skeleton variant="rectangular" height={280} />;

  const sorted = [...data].sort((a, b) => a.month - b.month);

  return (
    <LineChart
      xAxis={[{ scaleType: 'band', data: sorted.map((d) => MONTH_LABELS[d.month - 1]) }]}
      series={[{ data: sorted.map((d) => d.count), label: 'Số bằng được cấp', color: '#2E7D32', area: true }]}
      height={280}
    />
  );
}
