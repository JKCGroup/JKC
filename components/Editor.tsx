import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ProductData, CostItem, CostCategory, CostType, FinancialSnapshot } from '../types';
import { PlusIcon, TrashIcon, RobotIcon, ArrowLeftIcon, CheckIcon, ChevronRightIcon, HomeIcon, CameraIcon, PhotoIcon, XMarkIcon, ChartIcon } from './Icons';
import { FinancialVisuals } from './FinancialVisuals';
import { analyzeProductProfitability } from '../services/geminiService';
import { LineChart, Line, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

interface EditorProps {
  product: ProductData;
  onSave: (product: ProductData) => void;
  onBack: () => void;
}

// Bilingual Mapping for Display
const COST_LABELS: Record<CostCategory, string> = {
  [CostCategory.COGS]: 'Product Cost (进货成本)',
  [CostCategory.FULFILLMENT]: 'Shipping & Pack (头程+打包)',
  [CostCategory.MARKETING]: 'Ads Spend (广告营销)',
  [CostCategory.PLATFORM]: 'Commission (平台佣金)',
  [CostCategory.OPERATIONS]: 'Overhead (运营杂费)',
};

export const Editor: React.FC<EditorProps> = ({ product: initialProduct, onSave, onBack }) => {
  const [product, setProduct] = useState<ProductData>(initialProduct);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'costs' | 'analysis'>('costs');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Financial Calculations including Breakeven
  const snapshot = useMemo<FinancialSnapshot & { breakevenPrice: number }>(() => {
    const revenue = product.sellingPrice;
    let totalCosts = 0;
    let fixedCostsTotal = 0;
    let variableCostPercentageTotal = 0;

    const breakdown: Record<CostCategory, number> = {
      [CostCategory.COGS]: 0,
      [CostCategory.FULFILLMENT]: 0,
      [CostCategory.MARKETING]: 0,
      [CostCategory.PLATFORM]: 0,
      [CostCategory.OPERATIONS]: 0,
    };

    product.costs.forEach(cost => {
      let amount = 0;
      if (cost.type === CostType.FIXED) {
        amount = cost.value;
        fixedCostsTotal += cost.value;
      } else {
        // Percentage cost
        amount = (cost.value / 100) * revenue;
        variableCostPercentageTotal += cost.value; // Summing the % values (e.g. 15 + 20 = 35)
      }
      breakdown[cost.category] += amount;
      totalCosts += amount;
    });

    const grossProfit = revenue - totalCosts;
    const netMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

    // Breakeven Logic: Price = Fixed / (1 - VariableRate)
    // VariableRate is e.g. 0.35 for 35%
    const variableRate = variableCostPercentageTotal / 100;
    let breakevenPrice = 0;
    if (variableRate < 1) {
      breakevenPrice = fixedCostsTotal / (1 - variableRate);
    } else {
      breakevenPrice = 999999; // Impossible to profit if variable costs > 100%
    }

    return { revenue, totalCosts, grossProfit, netMargin, breakdown, breakevenPrice };
  }, [product]);

  const handleCostChange = (id: string, field: keyof CostItem, value: any) => {
    const newCosts = product.costs.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    );
    setProduct({ ...product, costs: newCosts });
  };

  const addCostItem = () => {
    const newCost: CostItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Item',
      category: CostCategory.COGS,
      type: CostType.FIXED,
      value: 0
    };
    setProduct({ ...product, costs: [...product.costs, newCost] });
  };

  const removeCostItem = (id: string) => {
    setProduct({ ...product, costs: product.costs.filter(c => c.id !== id) });
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);
    const result = await analyzeProductProfitability(product, snapshot);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setProduct({ ...product, imageUrl });
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    // BACKDROP
    <div 
      className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 md:p-6 animate-fade-in"
      onClick={onBack}
    >
      {/* MAIN CONTENT CARD */}
      <div 
        className="bg-white w-full max-w-6xl h-full md:h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
            <span className="flex items-center">
              <HomeIcon className="w-3 h-3 mr-1" />
              Inventory
            </span>
            <ChevronRightIcon className="w-3 h-3 text-gray-300" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 w-full max-w-lg">
              <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors md:hidden">
                <ArrowLeftIcon className="text-gray-500 w-5 h-5" />
              </button>
              <div className="w-full">
                {/* Title Input */}
                <input 
                  type="text" 
                  value={product.name}
                  onChange={(e) => setProduct({...product, name: e.target.value})}
                  className="text-xl font-bold text-gray-900 w-full bg-transparent border-b border-transparent hover:border-gray-300 focus:border-indigo-500 focus:outline-none transition-colors placeholder-gray-400"
                  placeholder="Product Name"
                />
                {/* SKU Input - New Field */}
                <div className="flex items-center mt-1">
                  <span className="text-xs font-semibold text-gray-400 mr-2 tracking-wide">SKU:</span>
                  <input 
                    type="text" 
                    value={product.sku}
                    onChange={(e) => setProduct({...product, sku: e.target.value})}
                    className="text-xs font-mono text-gray-600 bg-gray-50 rounded px-2 py-0.5 border border-transparent focus:bg-white focus:border-indigo-300 focus:outline-none w-48"
                    placeholder="Enter SKU..."
                  />
                </div>
              </div>
            </div>
            <div className="flex space-x-3 flex-shrink-0">
              <button 
                onClick={() => { setActiveTab('analysis'); handleAnalyze(); }}
                className="hidden md:flex items-center space-x-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors font-medium text-sm border border-purple-100"
              >
                <RobotIcon />
                <span>AI Audit</span>
              </button>
              <button 
                onClick={() => onSave(product)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium text-sm shadow-md shadow-gray-200"
              >
                <CheckIcon />
                <span>Save</span>
              </button>
              <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-gray-50/50">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Image & KPIs */}
            <div className="lg:col-span-2 space-y-6">
               
               {/* KPI Row */}
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Selling Price */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden group">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Selling Price</p>
                    <div className="flex items-baseline">
                      <span className="text-gray-400 text-sm font-medium mr-1">RM</span>
                      <input 
                        type="number" 
                        value={product.sellingPrice}
                        onChange={(e) => setProduct({...product, sellingPrice: parseFloat(e.target.value) || 0})}
                        className="text-2xl font-bold text-gray-900 w-full focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Total Cost */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Cost</p>
                    <p className="text-2xl font-bold text-gray-600 mt-0.5">
                      <span className="text-sm font-medium text-gray-400 mr-1 align-top">RM</span>
                      {snapshot.totalCosts.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  {/* Breakeven - New Logic */}
                  <div className={`p-4 rounded-xl border shadow-sm ${product.sellingPrice < snapshot.breakevenPrice ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${product.sellingPrice < snapshot.breakevenPrice ? 'text-red-600' : 'text-gray-400'}`}>Breakeven (保本)</p>
                     <p className={`text-2xl font-bold mt-0.5 ${product.sellingPrice < snapshot.breakevenPrice ? 'text-red-600' : 'text-gray-900'}`}>
                      <span className="text-sm font-medium opacity-60 mr-1 align-top">RM</span>
                      {snapshot.breakevenPrice > 99999 ? 'N/A' : snapshot.breakevenPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  {/* Net Margin */}
                  <div className={`p-4 rounded-xl border shadow-sm ${snapshot.netMargin < 15 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${snapshot.netMargin < 15 ? 'text-red-600' : 'text-emerald-600'}`}>Net Margin</p>
                    <p className={`text-2xl font-bold mt-0.5 ${snapshot.netMargin < 15 ? 'text-red-700' : 'text-emerald-700'}`}>
                      {snapshot.netMargin.toFixed(1)}%
                    </p>
                  </div>
               </div>

               {/* Image & Cost Editor Split */}
               <div className="flex flex-col md:flex-row gap-6">
                 {/* Image Upload Area */}
                 <div className="w-full md:w-1/3 flex-shrink-0">
                    <div 
                      className="group relative w-full aspect-square bg-white rounded-xl border border-gray-200 hover:border-indigo-400 transition-colors cursor-pointer overflow-hidden flex items-center justify-center shadow-sm"
                      onClick={triggerFileUpload}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                      
                      {product.imageUrl ? (
                        <>
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium">
                            <PhotoIcon className="w-5 h-5 mr-2"/> Change Image
                          </div>
                        </>
                      ) : (
                        <div className="text-center p-4">
                          <CameraIcon className="w-10 h-10 text-gray-300 mx-auto mb-2 group-hover:text-indigo-400 transition-colors" />
                          <p className="text-sm text-gray-500 font-medium group-hover:text-indigo-500">Upload Product Image</p>
                          <p className="text-xs text-gray-400 mt-1">Click to browse</p>
                        </div>
                      )}
                    </div>
                    {/* Volume Input moved below Image */}
                    <div className="mt-4 bg-white p-3 rounded-xl border border-gray-200 shadow-sm">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Monthly Volume</label>
                      <div className="flex items-center">
                        <input 
                          type="number" 
                          value={product.monthlyVolume}
                          onChange={(e) => setProduct({...product, monthlyVolume: parseInt(e.target.value) || 0})}
                          className="text-lg font-bold text-gray-900 w-full focus:outline-none bg-transparent"
                        />
                        <span className="text-xs text-gray-400 font-medium">Units</span>
                      </div>
                    </div>
                 </div>

                 {/* Cost Structure Editor */}
                 <div className="flex-grow bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden self-start">
                    <div className="px-5 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                      <h2 className="font-semibold text-gray-800 text-sm">Line Items (JSON)</h2>
                      <div className="flex space-x-2">
                        {/* Cost Trend Sparkline */}
                        {product.priceHistory && product.priceHistory.length > 1 && (
                            <div className="w-24 h-6">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={product.priceHistory}>
                                        <Line type="monotone" dataKey="cost" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                        <button onClick={addCostItem} className="text-xs flex items-center text-indigo-600 hover:text-indigo-800 font-medium transition-colors">
                            <PlusIcon className="mr-1 w-3 h-3"/> Add Cost
                        </button>
                      </div>
                    </div>
                    
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar bg-white">
                      {product.costs.length === 0 && (
                          <div className="p-8 text-center text-gray-400 text-sm">
                            No cost items added yet. Click "+ Add Cost" to start.
                          </div>
                      )}
                      {product.costs.map((cost) => (
                        <div key={cost.id} className="grid grid-cols-[minmax(160px,2.5fr)_2fr_1.2fr_auto] gap-4 px-5 py-3 border-b border-dashed border-gray-100 items-center hover:bg-gray-50 transition-colors group">
                          {/* Category */}
                          <div>
                             <select 
                              value={cost.category}
                              onChange={(e) => handleCostChange(cost.id, 'category', e.target.value)}
                              className="w-full text-xs font-medium bg-gray-100 border border-transparent hover:border-gray-300 rounded-lg py-2 px-3 text-gray-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                            >
                              {Object.entries(COST_LABELS).map(([key, label]) => (
                                <option key={key} value={key}>{label}</option>
                              ))}
                            </select>
                          </div>

                          {/* Name */}
                          <div>
                            <input 
                              type="text" 
                              value={cost.name}
                              onChange={(e) => handleCostChange(cost.id, 'name', e.target.value)}
                              className="w-full font-medium text-sm text-gray-700 border-b border-transparent focus:border-indigo-500 focus:outline-none bg-transparent placeholder-gray-400 py-1 transition-colors"
                              placeholder="Description..."
                            />
                          </div>

                          {/* Value + Unit */}
                          <div className="flex items-center justify-end">
                             <div className="relative w-full max-w-[100px]">
                                <input 
                                  type="number" 
                                  value={cost.value}
                                  onChange={(e) => handleCostChange(cost.id, 'value', parseFloat(e.target.value))}
                                  className="w-full text-right font-mono text-sm font-bold text-gray-900 border-b border-gray-200 focus:border-indigo-500 focus:outline-none bg-transparent py-1 pr-8"
                                />
                                <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 pointer-events-none">
                                    {cost.type === CostType.FIXED ? 'RM' : '%'}
                                </span>
                             </div>
                          </div>
                          
                          {/* Delete */}
                          <button onClick={() => removeCostItem(cost.id)} className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-50">
                            <TrashIcon className="w-4 h-4"/>
                          </button>
                        </div>
                      ))}
                    </div>
                 </div>
               </div>

               <FinancialVisuals snapshot={snapshot} />
            </div>

            {/* Right Column: AI Analysis */}
            <div className="lg:col-span-1">
               <div className="bg-white rounded-xl shadow-lg border border-purple-100 overflow-hidden sticky top-6">
                 <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4">
                   <h2 className="text-white font-bold flex items-center text-sm">
                     <RobotIcon className="mr-2 w-4 h-4"/> Senior CFO Partner
                   </h2>
                 </div>
                 <div className="p-6">
                   {isAnalyzing ? (
                     <div className="space-y-4 animate-pulse">
                       <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                       <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                       <div className="h-20 bg-gray-100 rounded"></div>
                     </div>
                   ) : aiAnalysis ? (
                     <div className="prose prose-sm prose-purple text-gray-700 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        {aiAnalysis.split('\n').map((line, i) => (
                          <p key={i} className={`mb-3 text-sm leading-relaxed ${line.startsWith('#') || line.includes('**') ? 'font-bold text-gray-900' : ''}`}>
                            {line.replace(/^#+\s/, '').replace(/\*\*/g, '')}
                          </p>
                        ))}
                     </div>
                   ) : (
                     <div className="text-center text-gray-500 py-8">
                       <p className="text-sm mb-4">I'll analyze your cost structure and find the profit leaks.</p>
                       <button 
                         onClick={() => { setActiveTab('analysis'); handleAnalyze(); }}
                         className="w-full px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors border border-indigo-100"
                       >
                         Ask CFO Opinion
                       </button>
                     </div>
                   )}
                 </div>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};