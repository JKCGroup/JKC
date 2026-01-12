import React from 'react';
import { GlobalSettings } from '../types';
import { CogIcon, ArrowUpIcon } from './Icons'; // Reusing icons

interface SettingsProps {
  settings: GlobalSettings;
  onUpdate: (newSettings: GlobalSettings) => void;
  onClearData: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onUpdate, onClearData }) => {

  const handleChange = (field: keyof GlobalSettings, value: any) => {
    onUpdate({ ...settings, [field]: value });
  };

  const handleExport = () => {
    // Simulated Export
    const csvContent = "data:text/csv;charset=utf-8,SKU,Name,Price,Volume\nJKC-001,Chair,599,500";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "jkc_inventory_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Control Center</h1>
      <p className="text-gray-500 mb-8">Manage global financial variables and system data.</p>

      <div className="grid gap-8">
        
        {/* Global Financial Variables */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                    <CogIcon className="mr-2 w-5 h-5 text-gray-500" />
                    Global Cost Variables
                </h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">RMB to MYR Exchange Rate</label>
                    <div className="flex items-center">
                        <span className="text-gray-400 mr-2 text-sm">1 RMB =</span>
                        <input 
                            type="number" 
                            value={settings.exchangeRateRMB}
                            onChange={(e) => handleChange('exchangeRateRMB', parseFloat(e.target.value))}
                            className="flex-1 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
                        />
                        <span className="text-gray-400 ml-2 text-sm">MYR</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Updates all COGS calculations linked to sourcing.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Default Packaging Cost</label>
                    <div className="flex items-center">
                        <span className="text-gray-400 mr-2 text-sm">RM</span>
                        <input 
                            type="number" 
                            value={settings.defaultPackagingCost}
                            onChange={(e) => handleChange('defaultPackagingCost', parseFloat(e.target.value))}
                            className="flex-1 bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
                        />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Applied to new products automatically.</p>
                </div>

                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        checked={settings.enableSST}
                        onChange={(e) => handleChange('enableSST', e.target.checked)}
                        className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label className="ml-2 text-sm font-medium text-gray-900">Enable SST Calculation (Sales Tax)</label>
                </div>
            </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">Data Management</h3>
            </div>
            <div className="p-6 flex flex-col md:flex-row gap-4">
                <button 
                    onClick={handleExport}
                    className="flex-1 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-100 hover:bg-indigo-100 transition-colors flex items-center justify-center"
                >
                    <ArrowUpIcon className="w-5 h-5 mr-2" />
                    Export to CSV
                </button>
                <button 
                    onClick={() => { if(window.confirm('Are you sure? This will wipe all current data.')) onClearData() }}
                    className="flex-1 px-4 py-3 bg-white text-red-600 rounded-lg font-bold border border-red-200 hover:bg-red-50 transition-colors"
                >
                    Reset System Data
                </button>
            </div>
        </div>
        
      </div>
    </div>
  );
};