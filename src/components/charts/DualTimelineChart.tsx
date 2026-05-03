import { LineChart } from '@mui/x-charts/LineChart';
import { Box, Skeleton, Typography } from '@mui/material';
import type { TimelinePoint } from '@/types/dashboard.types';

interface DualTimelineChartProps {
  data: TimelinePoint[];
  loading?: boolean;
}

const MONTH_LABELS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

function periodLabel(period: string): string {
  const m = period.match(/^(\d{4})-(\d{2})$/);
  if (m) return MONTH_LABELS[parseInt(m[2], 10) - 1];
  const q = period.match(/^(\d{4})-Q(\d)$/);
  if (q) return `Q${q[2]}/${q[1].slice(2)}`;
  return period;
}

export function DualTimelineChart({ data, loading }: DualTimelineChartProps) {
  if (loading) return <Skeleton variant="rectangular" height={280} />;

  if (data.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="text.secondary" variant="body2">
          Chưa có dữ liệu
        </Typography>
      </Box>
    );
  }

  const sorted = [...data].sort((a, b) => a.period.localeCompare(b.period));
  const labels = sorted.map((d) => periodLabel(d.period));

  return (
    <LineChart
      xAxis={[{ scaleType: 'band', data: labels }]}
      series={[
        {
          data: sorted.map((d) => d.applications),
          label: 'Đơn nộp mới',
          color: '#1565C0',
          area: true,
          showMark: false,
        },
        {
          data: sorted.map((d) => d.grants),
          label: 'Được cấp bằng',
          color: '#2E7D32',
          area: true,
          showMark: false,
        },
      ]}
      height={280}
    />
  );
}
