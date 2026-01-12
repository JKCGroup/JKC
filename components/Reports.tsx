import React, { useMemo, useState } from 'react';
import { ProductData, CostCategory, CostType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';

interface ReportsProps {
  products: ProductData[];
}

export const Reports: React.FC<ReportsProps> = ({ products }) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'leaderboard'>('simulator');
  
  // Simulation State
  const [feeAdjustment, setFeeAdjustment] = useState<number>(0); // e.g., +2% Platform Fees
  const [shippingAdjustment, setShippingAdjustment] = useState<number>(0); // e.g., +RM 0.50 per unit

  // 1. Calculate Scenario Data
  const simulationData = useMemo(() => {
    let currentTotalProfit = 0;
    let simulatedTotalProfit = 0;
    
    products.forEach(p => {
        if (p.status !== 'active') return;
        
        // Base Calculation
        let fixedCost = 0;
        let varCostPercent = 0;
        p.costs.forEach(c => {
            if(c.type === CostType.FIXED) fixedCost += c.value;
            else varCostPercent += c.value;
        });

        const currentMargin = p.sellingPrice - fixedCost - ((varCostPercent / 100) * p.sellingPrice);
        currentTotalProfit += currentMargin * p.stockLevel;

        // Simulated Calculation
        const simulatedFixedCost = fixedCost + shippingAdjustment;
        const simulatedVarCostPercent = varCostPercent + feeAdjustment;
        const simulatedMargin = p.sellingPrice - simulatedFixedCost - ((simulatedVarCostPercent / 100) * p.sellingPrice);
        simulatedTotalProfit += simulatedMargin * p.stockLevel;
    });

    return [
        { name: 'Current Projection', value: currentTotalProfit, fill: '#6366f1' },
        { name: 'Simulated Scenario', value: simulatedTotalProfit, fill: simulatedTotalProfit < currentTotalProfit ? '#ef4444' : '#10b981' }
    ];
  }, [products, feeAdjustment, shippingAdjustment]);

  // 2. Leaderboard Logic (Contribution to PROJECTED Profit)
  const leaderboard = useMemo(() => {
    return products
      .filter(p => p.status === 'active' && p.stockLevel > 0)
      .map(p => {
        let cost = 0;
        p.costs.forEach(c => { cost += c.type === CostType.FIXED ? c.value : (c.value/100)*p.sellingPrice });
        const profit = p.sellingPrice - cost;
        const totalProjectedProfit = profit * p.stockLevel;
        const margin = (profit / p.sellingPrice) * 100;
        return { ...p, unitProfit: profit, totalProjectedProfit, margin };
      })
      .sort((a, b) => b.totalProjectedProfit - a.totalProjectedProfit);
  }, [products]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 h-full flex flex-col md:flex-row gap-6 animate-fade-in">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 flex-shrink-0">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">CFO Reports</h2>
        <div className="space-y-2">
            <button 
                onClick={() => setActiveTab('simulator')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'simulator' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
                Margin Simulator
            </button>
            <button 
                onClick={() => setActiveTab('leaderboard')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'leaderboard' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
                Inventory Value Rank
            </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 overflow-hidden flex flex-col">
        
        {activeTab === 'simulator' && (
            <div className="h-full flex flex-col">
                <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Scenario Planner</h3>
                    <p className="text-sm text-gray-500">How do external factors impact the profit locked in your current inventory?</p>
                </div>
                
                {/* Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Platform Fee Increase (%)
                            <span className="ml-2 bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">{feeAdjustment > 0 ? '+' : ''}{feeAdjustment}%</span>
                        </label>
                        <input 
                            type="range" min="-5" max="10" step="0.5"
                            value={feeAdjustment}
                            onChange={(e) => setFeeAdjustment(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>-5%</span>
                            <span>0%</span>
                            <span>+10%</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Shipping Cost Increase (RM)
                            <span className="ml-2 bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">{shippingAdjustment > 0 ? '+' : ''}{shippingAdjustment.toFixed(2)}</span>
                        </label>
                        <input 
                            type="range" min="-2" max="5" step="0.10"
                            value={shippingAdjustment}
                            onChange={(e) => setShippingAdjustment(parseFloat(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>-RM 2.00</span>
                            <span>0</span>
                            <span>+RM 5.00</span>
                        </div>
                    </div>
                </div>

                {/* Chart */}
                <div className="flex-1 min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={simulationData} barSize={60}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `RM ${(val/1000).toFixed(0)}k`} />
                            <Tooltip 
                                cursor={{fill: 'transparent'}}
                                formatter={(val: number) => `RM ${Math.abs(val).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                {simulationData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-md">
                    <p className="text-sm text-yellow-800 font-medium">
                        Impact: <span className="font-bold">RM {(simulationData[1].value - simulationData[0].value).toLocaleString()}</span> change in total projected profit.
                    </p>
                </div>
            </div>
        )}

        {activeTab === 'leaderboard' && (
            <div className="h-full flex flex-col">
                 <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Inventory Value Rank</h3>
                    <p className="text-sm text-gray-500">Which products are holding the most future profit?</p>
                </div>
                <div className="overflow-y-auto custom-scrollbar flex-1">
                    <table className="min-w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="pb-3 text-xs font-bold text-gray-400 uppercase">Product</th>
                                <th className="pb-3 text-xs font-bold text-gray-400 uppercase text-right">In Stock</th>
                                <th className="pb-3 text-xs font-bold text-gray-400 uppercase text-right">Unit Profit</th>
                                <th className="pb-3 text-xs font-bold text-gray-400 uppercase text-right">Margin</th>
                                <th className="pb-3 text-xs font-bold text-gray-400 uppercase text-right">Projected Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {leaderboard.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-4 pr-4">
                                        <div className="flex items-center">
                                            <span className="text-xs font-mono text-gray-400 mr-3 w-4">{idx + 1}</span>
                                            <div>
                                                <p className="font-medium text-gray-900">{item.name}</p>
                                                <p className="text-xs text-gray-500">{item.sku}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 text-right text-sm text-gray-600">{item.stockLevel}</td>
                                    <td className="py-4 text-right text-sm font-medium text-gray-900">RM {item.unitProfit.toFixed(2)}</td>
                                    <td className="py-4 text-right">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.margin >= 20 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {item.margin.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="py-4 text-right text-sm font-bold text-gray-900">RM {item.totalProjectedProfit.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};