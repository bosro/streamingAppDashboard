'use client';

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { cn } from '@/lib/utils';

interface BaseChartProps {
  data: any[];
  height?: number;
  title?: string;
  className?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
}

interface LineChartProps extends BaseChartProps {
  lines: Array<{
    dataKey: string;
    color: string;
    name?: string;
    strokeWidth?: number;
    strokeDasharray?: string;
  }>;
}

interface AreaChartProps extends BaseChartProps {
  areas: Array<{
    dataKey: string;
    color: string;
    name?: string;
    fillOpacity?: number;
  }>;
}

interface BarChartProps extends BaseChartProps {
  bars: Array<{
    dataKey: string;
    color: string;
    name?: string;
  }>;
  layout?: 'horizontal' | 'vertical';
}

interface PieChartProps extends BaseChartProps {
  dataKey: string;
  nameKey: string;
  colors: string[];
  innerRadius?: number;
  outerRadius?: number;
  showLabels?: boolean;
}

// Custom Tooltip Component
const CustomTooltip: React.FC<any> = ({ active, payload, label, labelFormatter, valueFormatter }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-metallic-darkGray border border-metallic-lightGray rounded-lg p-3 shadow-lg">
      {label && (
        <p className="text-metallic-white font-medium mb-2">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-metallic-silver text-sm">
            {entry.name}: {valueFormatter ? valueFormatter(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// Line Chart Component
export const CustomLineChart: React.FC<LineChartProps> = ({
  data,
  lines,
  height = 300,
  title,
  className,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
}) => {
  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#404040" />}
        <XAxis 
          dataKey="name" 
          stroke="#C0C0C0"
          fontSize={12}
        />
        <YAxis 
          stroke="#C0C0C0"
          fontSize={12}
        />
        {showTooltip && (
          <Tooltip content={<CustomTooltip />} />
        )}
        {showLegend && (
          <Legend 
            wrapperStyle={{ color: '#C0C0C0' }}
          />
        )}
        {lines.map((line, index) => (
          <Line
            key={index}
            type="monotone"
            dataKey={line.dataKey}
            stroke={line.color}
            strokeWidth={line.strokeWidth || 2}
            strokeDasharray={line.strokeDasharray}
            name={line.name}
            dot={{ fill: line.color, strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );

  if (title) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {chart}
        </CardContent>
      </Card>
    );
  }

  return <div className={className}>{chart}</div>;
};

// Area Chart Component
export const CustomAreaChart: React.FC<AreaChartProps> = ({
  data,
  areas,
  height = 300,
  title,
  className,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
}) => {
  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <defs>
          {areas.map((area, index) => (
            <linearGradient key={index} id={`color${index}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={area.color} stopOpacity={0.8} />
              <stop offset="95%" stopColor={area.color} stopOpacity={0.1} />
            </linearGradient>
          ))}
        </defs>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#404040" />}
        <XAxis 
          dataKey="name" 
          stroke="#C0C0C0"
          fontSize={12}
        />
        <YAxis 
          stroke="#C0C0C0"
          fontSize={12}
        />
        {showTooltip && (
          <Tooltip content={<CustomTooltip />} />
        )}
        {showLegend && (
          <Legend 
            wrapperStyle={{ color: '#C0C0C0' }}
          />
        )}
        {areas.map((area, index) => (
          <Area
            key={index}
            type="monotone"
            dataKey={area.dataKey}
            stroke={area.color}
            fillOpacity={area.fillOpacity || 0.6}
            fill={`url(#color${index})`}
            name={area.name}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );

  if (title) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {chart}
        </CardContent>
      </Card>
    );
  }

  return <div className={className}>{chart}</div>;
};

// Bar Chart Component
export const CustomBarChart: React.FC<BarChartProps> = ({
  data,
  bars,
  height = 300,
  title,
  className,
  layout = 'vertical',
  showGrid = true,
  showTooltip = true,
  showLegend = true,
}) => {
  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart 
        data={data} 
        layout={layout}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#404040" />}
        <XAxis 
          type={layout === 'vertical' ? 'number' : 'category'}
          dataKey={layout === 'vertical' ? undefined : 'name'}
          stroke="#C0C0C0"
          fontSize={12}
        />
        <YAxis 
          type={layout === 'vertical' ? 'category' : 'number'}
          dataKey={layout === 'vertical' ? 'name' : undefined}
          stroke="#C0C0C0"
          fontSize={12}
        />
        {showTooltip && (
          <Tooltip content={<CustomTooltip />} />
        )}
        {showLegend && (
          <Legend 
            wrapperStyle={{ color: '#C0C0C0' }}
          />
        )}
        {bars.map((bar, index) => (
          <Bar
            key={index}
            dataKey={bar.dataKey}
            fill={bar.color}
            name={bar.name}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );

  if (title) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {chart}
        </CardContent>
      </Card>
    );
  }

  return <div className={className}>{chart}</div>;
};

// Pie Chart Component
export const CustomPieChart: React.FC<PieChartProps> = ({
  data,
  dataKey,
  nameKey,
  colors,
  height = 300,
  title,
  className,
  innerRadius = 0,
  outerRadius,
  showLabels = true,
  showTooltip = true,
  showLegend = true,
}) => {
  const renderLabel = (entry: any) => {
    const percent = ((entry.value / data.reduce((sum, item) => sum + item[dataKey], 0)) * 100).toFixed(1);
    return `${entry[nameKey]} (${percent}%)`;
  };

  const chart = (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={showLabels ? renderLabel : false}
          outerRadius={outerRadius || height / 2 - 40}
          innerRadius={innerRadius}
          fill="#8884d8"
          dataKey={dataKey}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        {showTooltip && (
          <Tooltip content={<CustomTooltip />} />
        )}
        {showLegend && (
          <Legend 
            wrapperStyle={{ color: '#C0C0C0' }}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );

  if (title) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {chart}
        </CardContent>
      </Card>
    );
  }

  return <div className={className}>{chart}</div>;
};

// Metric Card Component
interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
    period: string;
  };
  icon?: React.ReactNode;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  icon,
  className,
}) => {
  return (
    <Card className={cn('p-6', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-metallic-silver">{title}</p>
          <p className="text-2xl font-bold text-metallic-white">{value}</p>
          {change && (
            <p className={cn(
              'text-xs mt-1',
              change.type === 'increase' ? 'text-status-success' : 'text-status-error'
            )}>
              {change.type === 'increase' ? '+' : '-'}{Math.abs(change.value)}% from {change.period}
            </p>
          )}
        </div>
        {icon && (
          <div className="text-accent-500">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};

// Progress Chart Component
interface ProgressChartProps {
  value: number;
  max: number;
  color?: string;
  height?: number;
  showValue?: boolean;
  className?: string;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({
  value,
  max,
  color = '#FFC107',
  height = 8,
  showValue = true,
  className,
}) => {
  const percentage = (value / max) * 100;

  return (
    <div className={cn('w-full', className)}>
      {showValue && (
        <div className="flex justify-between text-sm text-metallic-silver mb-1">
          <span>{value}</span>
          <span>{max}</span>
        </div>
      )}
      <div 
        className="w-full bg-metallic-darkGray rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className="h-full transition-all duration-300 ease-out rounded-full"
          style={{
            width: `${Math.min(percentage, 100)}%`,
            backgroundColor: color,
          }}
        />
      </div>
      {showValue && (
        <div className="text-xs text-metallic-silver mt-1 text-center">
          {percentage.toFixed(1)}%
        </div>
      )}
    </div>
  );
};

export default {
  LineChart: CustomLineChart,
  AreaChart: CustomAreaChart,
  BarChart: CustomBarChart,
  PieChart: CustomPieChart,
  MetricCard,
  ProgressChart,
};