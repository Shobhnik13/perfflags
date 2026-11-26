'use client';

import {useState, type CSSProperties} from 'react';

import {formatMilliseconds, formatPercent} from '@/lib/format';

export interface BarChartRow {
  key: string;
  label: string;
  colorVariable: string;
  value: number;
  visitors: number;
}

interface VariantBarChartProps {
  rows: BarChartRow[];
  unit: 'milliseconds' | 'percent';
  ariaLabel: string;
}

export function VariantBarChart({rows, unit, ariaLabel}: VariantBarChartProps) {
  const [hoveredRowKey, setHoveredRowKey] = useState<string | null>(null);
  const largestValue = Math.max(...rows.map((row) => row.value), unit === 'percent' ? 0.01 : 1);
  const formatValue = (value: number) => (unit === 'percent' ? formatPercent(value, 1) : formatMilliseconds(value));

  return (
    <div className="bar-chart" role="img" aria-label={ariaLabel}>
      {rows.map((row, rowIndex) => {
        const widthRatio = row.value / largestValue;

        return (
          <div key={row.key} className="bar-row" style={{'--variant-color': row.colorVariable} as CSSProperties}>
            <span className="bar-label">
              <span className="swatch" />
              {row.label}
            </span>
            <div
              className="bar-track"
              onMouseEnter={() => setHoveredRowKey(row.key)}
              onMouseLeave={() => setHoveredRowKey(null)}
              onFocus={() => setHoveredRowKey(row.key)}
              onBlur={() => setHoveredRowKey(null)}
              tabIndex={0}
            >
              <span className="bar-grid-line" />
              <div className="bar-fill" style={{width: `${Math.max(widthRatio * 100, 1.5)}%`, '--stagger': `${rowIndex * 90}ms`} as CSSProperties} />
              {hoveredRowKey === row.key ? (
                <div className="tooltip" style={{left: `${Math.min(Math.max(widthRatio * 100, 12), 88)}%`}}>
                  <strong>{row.label}</strong>
                  <br />
                  {formatValue(row.value)} · {row.visitors} visitors
                </div>
              ) : null}
            </div>
            <span className="bar-value">{formatValue(row.value)}</span>
          </div>
        );
      })}
    </div>
  );
}
