import React, { useMemo } from 'react';
import { ProductData, CostType } from '../types';
import { ArrowUpIcon } from '@heroicons/react/24/solid';

const AssetIcon = () => (
  <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const TagIcon = () => (
  <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
  </svg>
);

interface DashboardProps {
  products: ProductData[];
}

export const Dashboard: React.FC<DashboardProps> = ({ products }) => {
  
  // Calculate Asset Value and Projections
  const stats = useMemo(() => {
    let capitalInvested = 0;
    let retailValue = 0;
    let projectedProfit = 0;
    let lowStockCount = 0;
    let overStockCount = 0;
    
    products.forEach(p => {
      if (p.status !== 'active') return;
      
      // Calculate Landed Unit Cost (Fixed Costs Only)
      // We assume Fixed Costs = COGS + Freight + Packaging + Overhead
      let unitLandedCost = 0;
      let unitVariableFees = 0; // Commission, Ads %
      
      p.costs.forEach(c => {
        if (c.type === CostType.FIXED) {
          unitLandedCost += c.value;
        } else {
          // Variable costs (e.g. 5% commission) are realized on sale, but affect projected profit
          unitVariableFees += (c.value / 100) * p.sellingPrice;
        }
      });
      
      // Asset Math
      const stockVal = p.stockLevel * unitLandedCost;
      const stockRetail = p.stockLevel * p.sellingPrice;
      const unitMargin = p.sellingPrice - unitLandedCost - unitVariableFees;
      const stockProfit = p.stockLevel * unitMargin;

      capitalInvested += stockVal;
      retailValue += stockRetail;
      projectedProfit += stockProfit;

      // Health Check
      if (p.stockLevel > 0 && p.stockLevel < 50) lowStockCount++;
      if (p.stockLevel > 1000) overStockCount++;
    });

    const roi = capitalInvested > 0 ? (projectedProfit / capitalInvested) * 100 : 0;

    return { capitalInvested, retailValue, projectedProfit, roi, lowStockCount, overStockCount };
  }, [products]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Asset Overview</h1>
        <p className="text-gray-500">Managing your inventory value and projected returns.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Capital Invested */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-36">
           <div>
             <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Capital Invested</p>
                <div className="p-2 bg-indigo-50 rounded-lg"><AssetIcon /></div>
             </div>
             <h3 className="text-2xl font-bold text-gray-900">RM {stats.capitalInvested.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
           </div>
           <div className="text-xs text-gray-400">Total cost of goods currently sitting in warehouse.</div>
        </div>

        {/* Retail Value */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-36">
           <div>
             <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Retail Value</p>
                <div className="p-2 bg-emerald-50 rounded-lg"><TagIcon /></div>
             </div>
             <h3 className="text-2xl font-bold text-gray-900">RM {stats.retailValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
           </div>
           <div className="text-xs text-gray-400">Total revenue if all current stock is sold today.</div>
        </div>

        {/* Projected Profit */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-36 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
           <div>
             <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Projected Net Profit</p>
             <h3 className="text-3xl font-bold text-indigo-600 mt-2">RM {stats.projectedProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
           </div>
           <div className="flex items-center mt-2">
             <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">ROI: {stats.roi.toFixed(1)}%</span>
           </div>
        </div>

         {/* Inventory Health */}
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between h-36">
           <div>
             <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Inventory Health</p>
             <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">Low Stock</span>
                <span className="text-lg font-bold text-red-500">{stats.lowStockCount}</span>
             </div>
             <div className="w-full bg-gray-100 h-1.5 rounded-full mb-4">
                 <div className="bg-red-500 h-1.5 rounded-full" style={{width: `${Math.min(stats.lowStockCount * 10, 100)}%`}}></div>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Overstock</span>
                <span className="text-lg font-bold text-amber-500">{stats.overStockCount}</span>
             </div>
           </div>
        </div>
      </div>

      <div className="bg-indigo-900 rounded-2xl shadow-lg p-8 text-white relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
              <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          </div>
          <div className="relative z-10 max-w-2xl">
              <h2 className="text-2xl font-bold mb-4">CFO Insight: Liquidity Trap?</h2>
              <p className="text-indigo-200 mb-6 text-lg leading-relaxed">
                  You have <span className="text-white font-bold">RM {stats.capitalInvested.toLocaleString()}</span> tied up in inventory. 
                  Based on your projected margins, releasing this capital will generate <span className="text-white font-bold">RM {stats.projectedProfit.toLocaleString()}</span> in pure profit.
                  Check the Reports tab to simulate how a 2% increase in platform fees affects this projection.
              </p>
          </div>
      </div>
    </div>
  );
};