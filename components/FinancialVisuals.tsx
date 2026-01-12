import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FinancialSnapshot, CostCategory } from '../types';

interface Props {
  snapshot: FinancialSnapshot;
}

const COLORS = {
  [CostCategory.COGS]: '#ef4444', // Red 500
  [CostCategory.FULFILLMENT]: '#f97316', // Orange 500
  [CostCategory.MARKETING]: '#3b82f6', // Blue 500
  [CostCategory.PLATFORM]: '#8b5cf6', // Violet 500
  [CostCategory.OPERATIONS]: '#64748b', // Slate 500
  PROFIT: '#10b981', // Emerald 500
};

// Bilingual labels for the chart legend/tooltips
const BILINGUAL_LABELS = {
  [CostCategory.COGS]: 'Product Cost',
  [CostCategory.FULFILLMENT]: 'Shipping',
  [CostCategory.MARKETING]: 'Ads',
  [CostCategory.PLATFORM]: 'Commission',
  [CostCategory.OPERATIONS]: 'Overhead',
};

export const FinancialVisuals: React.FC<Props> = ({ snapshot }) => {
  
  const costData = useMemo(() => {
    return Object.entries(snapshot.breakdown).map(([key, value]) => ({
      name: BILINGUAL_LABELS[key as CostCategory] || key,
      value: Number((value as number).toFixed(2)),
      originalKey: key
    })).filter(item => item.value > 0);
  }, [snapshot]);

  const waterfallData = useMemo(() => {
    return [
      { name: 'Revenue', amount: snapshot.revenue, fill: '#374151' },
      { name: 'Costs', amount: snapshot.totalCosts, fill: '#ef4444' },
      { name: 'Profit', amount: snapshot.grossProfit, fill: '#10b981' }
    ];
  }, [snapshot]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Cost Structure Donut */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Cost Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={costData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {costData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.originalKey as CostCategory] || '#000'} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `RM ${value.toFixed(2)}`} />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue vs Profit Bar */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Unit Economics</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterfallData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `RM ${val}`} />
              <Tooltip formatter={(value: number) => `RM ${value.toFixed(2)}`} cursor={{fill: 'transparent'}} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {waterfallData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};