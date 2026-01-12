import React, { useState, useMemo } from 'react';
import { Supplier, PurchaseOrder, ProductData, GlobalSettings, POStatus, POLineItem } from '../types';
import { PlusIcon, ShoppingCartIcon, BuildingOfficeIcon, TruckIcon, CheckIcon, XMarkIcon } from './Icons';

interface ProcurementProps {
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  products: ProductData[];
  settings: GlobalSettings;
  onAddSupplier: (supplier: Supplier) => void;
  onAddPO: (po: PurchaseOrder) => void;
  onReceivePO: (poId: string) => void;
}

export const Procurement: React.FC<ProcurementProps> = ({ 
  suppliers, purchaseOrders, products, settings, onAddSupplier, onAddPO, onReceivePO 
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'suppliers'>('orders');
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);
  
  // PO Form State
  const [poForm, setPoForm] = useState<{
    supplierId: string;
    shippingCost: number;
    exchangeRate: number;
    items: { sku: string; qty: number; rmbPrice: number }[]
  }>({
    supplierId: '',
    shippingCost: 0,
    exchangeRate: settings.exchangeRateRMB,
    items: []
  });

  const getStatusColor = (status: POStatus) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-600';
      case 'Ordered': return 'bg-amber-100 text-amber-700';
      case 'Shipped': return 'bg-blue-100 text-blue-700';
      case 'Received': return 'bg-emerald-100 text-emerald-700';
    }
  };

  const handleAddItemToPO = () => {
    setPoForm({ ...poForm, items: [...poForm.items, { sku: '', qty: 0, rmbPrice: 0 }] });
  };

  const updatePOItem = (index: number, field: string, value: any) => {
    const newItems = [...poForm.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setPoForm({ ...poForm, items: newItems });
  };

  const handleSubmitPO = () => {
    const supplier = suppliers.find(s => s.id === poForm.supplierId);
    if (!supplier) return;

    const lineItems: POLineItem[] = poForm.items.map(item => {
        const prod = products.find(p => p.sku === item.sku);
        return {
            sku: item.sku,
            productName: prod ? prod.name : 'Unknown Product',
            quantity: Number(item.qty),
            unitPriceExFactory: Number(item.rmbPrice)
        };
    });

    const itemTotalRMB = lineItems.reduce((acc, item) => acc + (item.quantity * item.unitPriceExFactory), 0);
    const itemTotalMYR = itemTotalRMB * poForm.exchangeRate;
    const totalAmountMYR = itemTotalMYR + Number(poForm.shippingCost);

    const newPO: PurchaseOrder = {
        id: `PO-${Date.now().toString().substr(-6)}`,
        supplierId: supplier.id,
        supplierName: supplier.name,
        date: new Date().toLocaleDateString(),
        status: 'Ordered',
        exchangeRate: poForm.exchangeRate,
        shippingCostMYR: Number(poForm.shippingCost),
        items: lineItems,
        totalAmountMYR: totalAmountMYR
    };

    onAddPO(newPO);
    setIsPOModalOpen(false);
    setPoForm({ supplierId: '', shippingCost: 0, exchangeRate: settings.exchangeRateRMB, items: [] });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fade-in h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Procurement</h1>
          <p className="text-gray-500">Manage suppliers and incoming stock.</p>
        </div>
        <div className="flex space-x-3">
             <div className="bg-white rounded-lg p-1 flex border border-gray-200">
                <button 
                    onClick={() => setActiveTab('orders')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    Purchase Orders
                </button>
                <button 
                    onClick={() => setActiveTab('suppliers')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'suppliers' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    Suppliers
                </button>
             </div>
             <button 
                onClick={() => setIsPOModalOpen(true)}
                className="flex items-center space-x-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium shadow-md transition-colors"
             >
                 <PlusIcon />
                 <span>New Purchase Order</span>
             </button>
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">PO #</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Supplier</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Items</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Total (MYR)</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {purchaseOrders.map((po) => (
                            <tr key={po.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-mono text-sm font-medium text-indigo-600">{po.id}</td>
                                <td className="px-6 py-4 text-sm font-bold text-gray-900">{po.supplierName}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{po.date}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(po.status)}`}>
                                        {po.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right text-sm text-gray-600">
                                    {po.items.reduce((acc, i) => acc + i.quantity, 0)} units
                                </td>
                                <td className="px-6 py-4 text-right text-sm font-bold text-gray-900">
                                    RM {po.totalAmountMYR.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </td>
                                <td className="px-6 py-4 text-center">
                                    {po.status === 'Ordered' || po.status === 'Shipped' ? (
                                        <button 
                                            onClick={() => { if(confirm('Receive this order? This will update Cost History.')) onReceivePO(po.id) }}
                                            className="text-xs font-bold text-emerald-600 hover:text-emerald-800 border border-emerald-200 px-3 py-1 rounded bg-emerald-50 hover:bg-emerald-100 transition-colors"
                                        >
                                            Receive Stock
                                        </button>
                                    ) : (
                                        <span className="text-gray-300 text-xs">-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {purchaseOrders.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-20">
                    <TruckIcon className="w-12 h-12 mb-2 opacity-20" />
                    <p>No purchase orders yet.</p>
                </div>
            )}
        </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {suppliers.map(supplier => (
                  <div key={supplier.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
                      <div className="flex items-start justify-between mb-4">
                          <div className="bg-indigo-50 p-3 rounded-full">
                              <BuildingOfficeIcon className="w-6 h-6 text-indigo-600" />
                          </div>
                          <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-500">{supplier.currency}</span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">{supplier.name}</h3>
                      <p className="text-sm text-gray-500 mb-6 flex items-center">
                          <span className="mr-2">📍 {supplier.location}</span>
                      </p>
                      
                      <div className="mt-auto pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                          <div>
                              <p className="text-xs text-gray-400 uppercase font-bold">Total Orders</p>
                              <p className="text-lg font-bold text-gray-900">{purchaseOrders.filter(p => p.supplierId === supplier.id).length}</p>
                          </div>
                          <div>
                              <p className="text-xs text-gray-400 uppercase font-bold">Terms</p>
                              <p className="text-sm font-medium text-gray-700 truncate">{supplier.paymentTerms}</p>
                          </div>
                      </div>
                  </div>
              ))}
              <button 
                onClick={() => alert("Add Supplier feature coming next sprint!")}
                className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-6 text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors"
              >
                  <PlusIcon className="w-8 h-8 mb-2" />
                  <span className="font-bold">Add New Supplier</span>
              </button>
          </div>
      )}

      {/* New PO Modal */}
      {isPOModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-900">Create Purchase Order</h2>
                    <button onClick={() => setIsPOModalOpen(false)} className="text-gray-400 hover:text-gray-600"><XMarkIcon /></button>
                </div>
                
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                            <select 
                                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm"
                                value={poForm.supplierId}
                                onChange={(e) => setPoForm({...poForm, supplierId: e.target.value})}
                            >
                                <option value="">Select Supplier...</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.currency})</option>)}
                            </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Exchange Rate (RMB to MYR)</label>
                             <input 
                                type="number" 
                                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm"
                                value={poForm.exchangeRate}
                                onChange={(e) => setPoForm({...poForm, exchangeRate: parseFloat(e.target.value)})}
                             />
                        </div>
                    </div>

                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">Line Items</label>
                            <button onClick={handleAddItemToPO} className="text-xs text-indigo-600 font-bold hover:underline">+ Add SKU</button>
                        </div>
                        <div className="space-y-3">
                            {poForm.items.map((item, idx) => (
                                <div key={idx} className="flex gap-3 items-center bg-gray-50 p-2 rounded-lg border border-gray-200">
                                    <select 
                                        className="flex-grow bg-white border border-gray-300 rounded p-1.5 text-sm"
                                        value={item.sku}
                                        onChange={(e) => updatePOItem(idx, 'sku', e.target.value)}
                                    >
                                        <option value="">Select SKU...</option>
                                        {products.map(p => <option key={p.sku} value={p.sku}>{p.name} ({p.sku})</option>)}
                                    </select>
                                    <input 
                                        type="number" placeholder="Qty"
                                        className="w-20 bg-white border border-gray-300 rounded p-1.5 text-sm"
                                        value={item.qty || ''}
                                        onChange={(e) => updatePOItem(idx, 'qty', e.target.value)}
                                    />
                                    <div className="relative w-28">
                                        <span className="absolute left-2 top-1.5 text-gray-400 text-xs">¥</span>
                                        <input 
                                            type="number" placeholder="Price"
                                            className="w-full bg-white border border-gray-300 rounded p-1.5 pl-5 text-sm"
                                            value={item.rmbPrice || ''}
                                            onChange={(e) => updatePOItem(idx, 'rmbPrice', e.target.value)}
                                        />
                                    </div>
                                    <div className="w-24 text-right text-xs font-bold text-gray-600">
                                        RM {((item.rmbPrice || 0) * poForm.exchangeRate + (poForm.shippingCost / (poForm.items.reduce((a, b) => a + Number(b.qty), 0) || 1))).toFixed(2)}/u
                                    </div>
                                    <button 
                                        onClick={() => {
                                            const newItems = poForm.items.filter((_, i) => i !== idx);
                                            setPoForm({...poForm, items: newItems});
                                        }}
                                        className="text-gray-400 hover:text-red-500"
                                    >
                                        <XMarkIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Est. Logistics Cost (MYR)</label>
                        <input 
                            type="number" 
                            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm"
                            value={poForm.shippingCost}
                            onChange={(e) => setPoForm({...poForm, shippingCost: parseFloat(e.target.value)})}
                        />
                        <p className="text-xs text-gray-400 mt-1">This will be allocated across all units to calculate landed cost.</p>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
                    <button 
                        onClick={() => setIsPOModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmitPO}
                        disabled={!poForm.supplierId || poForm.items.length === 0}
                        className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Create Order
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};