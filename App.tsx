import React, { useState } from 'react';
import { ProductData, CostCategory, CostType, ProductStatus, HistoryEntry, GlobalSettings, Supplier, PurchaseOrder } from './types';
import { Editor } from './components/Editor';
import { PlusIcon, EllipsisVerticalIcon, TrashIcon, ArchiveBoxIcon, ClockIcon, XMarkIcon, BoxIcon, CameraIcon } from './components/Icons';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { Procurement } from './components/Procurement';
import { Finance } from './components/Finance';

// Initial Mock Data - Removed Random Picsum URLs for Stability
const MOCK_PRODUCTS: ProductData[] = [
  {
    id: '1',
    sku: 'JKC-001-BLK',
    name: 'Ergonomic Desk Chair',
    sellingPrice: 599.00,
    stockLevel: 45, // Low Stock Example
    monthlyVolume: 500,
    imageUrl: 'https://picsum.photos/seed/jkc1/400/300', // Stable seed
    status: 'active',
    history: [],
    priceHistory: [{ date: '2023-10-01', cost: 180, source: 'Initial' }, { date: '2023-11-01', cost: 185, source: 'PO-101' }],
    costs: [
      { id: 'c1', name: 'Manufacturing (CN)', category: CostCategory.COGS, type: CostType.FIXED, value: 180.00 },
      { id: 'c2', name: 'Sea Freight', category: CostCategory.COGS, type: CostType.FIXED, value: 25.00 },
      { id: 'c3', name: 'Shopee Commission', category: CostCategory.PLATFORM, type: CostType.PERCENTAGE, value: 4.00 },
      { id: 'c4', name: 'Local Logistics', category: CostCategory.FULFILLMENT, type: CostType.FIXED, value: 15.50 },
      { id: 'c5', name: 'Ads Spend', category: CostCategory.MARKETING, type: CostType.PERCENTAGE, value: 15.00 },
    ]
  },
  {
    id: '2',
    sku: 'JKC-002-WHT',
    name: 'Wireless Mechanical Keyboard',
    sellingPrice: 289.00,
    stockLevel: 1200, // Healthy/Overstock Example
    monthlyVolume: 150,
    imageUrl: undefined, // Test Empty State Placeholder
    status: 'active',
    history: [],
    priceHistory: [],
    costs: [
      { id: 'c1', name: 'Unit Cost', category: CostCategory.COGS, type: CostType.FIXED, value: 110.00 },
      { id: 'c2', name: 'Packaging', category: CostCategory.COGS, type: CostType.FIXED, value: 5.00 },
      { id: 'c3', name: 'Platform Fees', category: CostCategory.PLATFORM, type: CostType.PERCENTAGE, value: 6.00 },
      { id: 'c4', name: 'Shipping', category: CostCategory.FULFILLMENT, type: CostType.FIXED, value: 8.50 },
      { id: 'c5', name: 'KOL Marketing', category: CostCategory.MARKETING, type: CostType.FIXED, value: 2000 / 1200 }, 
    ]
  }
];

const MOCK_SUPPLIERS: Supplier[] = [
    { id: 's1', name: 'Guangzhou Furniture Co.', location: 'Guangzhou, CN', currency: 'RMB', paymentTerms: '30% Deposit' },
    { id: 's2', name: 'Shenzhen Tech Factory', location: 'Shenzhen, CN', currency: 'RMB', paymentTerms: '100% Prepay' }
];

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<string>('dashboard');
  const [products, setProducts] = useState<ProductData[]>(MOCK_PRODUCTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  
  // Inventory UI State
  const [inventoryTab, setInventoryTab] = useState<ProductStatus>('active');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [historyModalProduct, setHistoryModalProduct] = useState<ProductData | null>(null);
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    product: ProductData | null;
    type: 'archive' | 'delete' | null;
  }>({ isOpen: false, product: null, type: null });

  // Global Settings State
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({
    exchangeRateRMB: 0.65,
    defaultPackagingCost: 1.50,
    enableSST: false
  });

  // Utils
  const getCurrentUser = () => "John Doe (CFO)"; 
  const getTimestamp = () => new Date().toLocaleString();

  const createHistoryEntry = (action: string, details: string): HistoryEntry => ({
    id: Math.random().toString(36).substr(2, 9),
    timestamp: getTimestamp(),
    user: getCurrentUser(),
    action,
    details
  });

  const handleCreateProduct = () => {
    const newProduct: ProductData = {
      id: Math.random().toString(36).substr(2, 9),
      sku: 'NEW-SKU-000',
      name: 'New Product Line',
      sellingPrice: 0,
      stockLevel: 0,
      monthlyVolume: 0,
      status: 'active',
      history: [createHistoryEntry('Created', 'Initial draft created.')],
      priceHistory: [],
      costs: []
    };
    setProducts([...products, newProduct]);
    setActiveProductId(newProduct.id);
    setActivePage('inventory');
  };

  const handleEditProduct = (id: string) => {
    setActiveProductId(id);
    setOpenMenuId(null);
  };

  const handleSaveProduct = (updatedProduct: ProductData) => {
    const original = products.find(p => p.id === updatedProduct.id);
    
    if (original) {
      const logs: HistoryEntry[] = [...updatedProduct.history];
      
      if (original.sellingPrice !== updatedProduct.sellingPrice) {
        logs.push(createHistoryEntry('Update Price', `Changed Selling Price from RM ${original.sellingPrice} to RM ${updatedProduct.sellingPrice}`));
      }
      if (original.stockLevel !== updatedProduct.stockLevel) {
        logs.push(createHistoryEntry('Stock Adjustment', `Manual stock update to ${updatedProduct.stockLevel}`));
      }
      if (JSON.stringify(original.costs) !== JSON.stringify(updatedProduct.costs)) {
        logs.push(createHistoryEntry('Update Costs', 'Modified cost structure details.'));
      }

      updatedProduct.history = logs;
    }

    setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts(products.map(p => {
        if (p.id === productId) {
            const newStock = Math.max(0, p.stockLevel + delta);
            return {
                ...p,
                stockLevel: newStock,
                history: [
                    ...p.history, 
                    createHistoryEntry('Manual Adjustment', `Stock adjusted by ${delta > 0 ? '+' : ''}${delta}. New Level: ${newStock}`)
                ]
            };
        }
        return p;
    }));
  };

  const handleReceivePO = (poId: string) => {
    const po = purchaseOrders.find(p => p.id === poId);
    if (!po) return;

    // Update PO Status
    setPurchaseOrders(purchaseOrders.map(p => p.id === poId ? { ...p, status: 'Received' } : p));
    
    const updatedProducts = products.map(product => {
        const lineItem = po.items.find(i => i.sku === product.sku);
        if (lineItem) {
            // Calculate Landed Cost for this batch
            const totalQty = po.items.reduce((acc, i) => acc + i.quantity, 0);
            const freightPerUnit = po.shippingCostMYR / totalQty;
            const itemLandedCost = (lineItem.unitPriceExFactory * po.exchangeRate) + freightPerUnit;
            
            const newHistory = [
                ...(product.priceHistory || []), 
                { date: new Date().toISOString().split('T')[0], cost: itemLandedCost, source: po.id }
            ];

            return { 
                ...product, 
                stockLevel: product.stockLevel + lineItem.quantity, // Increment Stock
                priceHistory: newHistory,
                history: [...product.history, createHistoryEntry('PO Received', `Received ${lineItem.quantity} units from ${po.id}`)]
            };
        }
        return product;
    });

    setProducts(updatedProducts);
  };

  const handleNavigate = (page: string) => {
    setActivePage(page);
    if (page !== 'inventory') {
      setActiveProductId(null);
    }
  };

  const handleDeleteRequest = (product: ProductData) => {
    setOpenMenuId(null);
    const hasFinancials = product.monthlyVolume > 0 || product.costs.length > 0;
    setDeleteModalState({
      isOpen: true,
      product,
      type: hasFinancials ? 'archive' : 'delete'
    });
  };

  const confirmDeleteAction = () => {
    const { product, type } = deleteModalState;
    if (!product || !type) return;

    if (type === 'archive') {
      const archivedProduct: ProductData = {
        ...product,
        status: 'archived',
        history: [
          ...product.history,
          createHistoryEntry('Archived', 'Product moved to archive due to existing financial records.')
        ]
      };
      handleSaveProduct(archivedProduct);
    } else {
      setProducts(products.filter(p => p.id !== product.id));
    }
    setDeleteModalState({ isOpen: false, product: null, type: null });
  };

  const calculateQuickMargin = (product: ProductData) => {
    const revenue = product.sellingPrice;
    if (revenue === 0) return 0;
    let totalCosts = 0;
    product.costs.forEach(cost => {
      totalCosts += cost.type === CostType.FIXED ? cost.value : (cost.value / 100) * revenue;
    });
    return ((revenue - totalCosts) / revenue) * 100;
  };

  const filteredProducts = products.filter(p => p.status === inventoryTab);

  // Content Renderer
  const renderContent = () => {
    // Determine what to render based on page
    if (activePage === 'dashboard') {
        return <Dashboard products={products} />;
    }

    if (activePage === 'reports') {
        return <Reports products={products} />;
    }

    if (activePage === 'procurement') {
        return (
            <Procurement 
                suppliers={suppliers}
                purchaseOrders={purchaseOrders}
                products={products}
                settings={globalSettings}
                onAddSupplier={(s) => setSuppliers([...suppliers, s])}
                onAddPO={(po) => setPurchaseOrders([...purchaseOrders, po])}
                onReceivePO={handleReceivePO}
            />
        );
    }

    if (activePage === 'finance') {
        return <Finance />;
    }

    if (activePage === 'settings') {
        return (
            <Settings 
                settings={globalSettings} 
                onUpdate={setGlobalSettings} 
                onClearData={() => setProducts([])}
            />
        );
    }

    if (activePage === 'inventory') {
      return (
        <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in" onClick={() => setOpenMenuId(null)}>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Inventory Asset Manager</h1>
              <p className="text-gray-500">Track stock levels and unit economics.</p>
            </div>
            <button 
              onClick={handleCreateProduct}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-medium shadow-md shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
            >
              <PlusIcon />
              <span>Add Product</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center space-x-6 border-b border-gray-200 mb-8">
            <button 
              onClick={() => setInventoryTab('active')}
              className={`pb-3 text-sm font-medium transition-colors relative ${
                inventoryTab === 'active' 
                ? 'text-indigo-600 border-b-2 border-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Active Stock
            </button>
            <button 
              onClick={() => setInventoryTab('archived')}
              className={`pb-3 text-sm font-medium transition-colors relative ${
                inventoryTab === 'archived' 
                ? 'text-indigo-600 border-b-2 border-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Archived
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => {
              const margin = calculateQuickMargin(product);
              const isHealthy = margin >= 20;
              const isCritical = margin < 10;
              const isArchived = product.status === 'archived';
              
              return (
                <div 
                  key={product.id} 
                  className={`bg-white rounded-2xl shadow-sm border p-0 overflow-hidden transition-all duration-300 relative group ${isArchived ? 'opacity-75 grayscale border-gray-200' : 'border-gray-100 hover:shadow-xl'}`}
                >
                   {/* Kebab Menu */}
                   <div className="absolute top-3 right-3 z-20" onClick={(e) => e.stopPropagation()}>
                     <button 
                       onClick={() => setOpenMenuId(openMenuId === product.id ? null : product.id)}
                       className="p-1.5 rounded-full bg-white/80 backdrop-blur hover:bg-white text-gray-600 hover:text-gray-900 shadow-sm transition-colors"
                     >
                       <EllipsisVerticalIcon />
                     </button>
                     
                     {openMenuId === product.id && (
                       <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-30 animate-fade-in origin-top-right">
                         <button 
                           onClick={() => { handleEditProduct(product.id); }}
                           className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 flex items-center"
                         >
                           Edit Economics
                         </button>
                         <button 
                           onClick={() => { setHistoryModalProduct(product); setOpenMenuId(null); }}
                           className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 flex items-center"
                         >
                           View Logs
                         </button>
                         <div className="h-px bg-gray-100 my-1"></div>
                         <button 
                           onClick={() => handleDeleteRequest(product)}
                           className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                         >
                           {product.monthlyVolume > 0 || product.costs.length > 0 ? 'Archive' : 'Delete'}
                         </button>
                       </div>
                     )}
                   </div>

                  {/* Card Content */}
                  <div className="h-40 bg-gray-100 relative overflow-hidden flex items-center justify-center cursor-pointer" onClick={() => handleEditProduct(product.id)}>
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="text-gray-300 flex flex-col items-center">
                          <CameraIcon className="w-10 h-10 mb-1" />
                          <span className="text-xs font-medium">No Image</span>
                        </div>
                      )}
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-700 shadow-sm">
                        {product.sku}
                      </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-indigo-600 transition-colors truncate cursor-pointer" onClick={() => handleEditProduct(product.id)}>{product.name}</h3>
                    <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                      <span>RM {product.sellingPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${product.stockLevel < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {product.stockLevel} In Stock
                      </span>
                    </div>

                    {/* Quick Stock Adjustment */}
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg mb-4 border border-gray-200">
                        <span className="text-xs font-bold text-gray-400 uppercase">Stock Control</span>
                        <div className="flex items-center space-x-3">
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleAdjustStock(product.id, -1); }}
                                className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-200 shadow-sm hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors font-bold text-lg"
                            >
                                -
                            </button>
                            <span className="font-mono font-bold text-gray-900 w-8 text-center">{product.stockLevel}</span>
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleAdjustStock(product.id, 1); }}
                                className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-200 shadow-sm hover:bg-emerald-50 text-gray-600 hover:text-emerald-600 transition-colors font-bold text-lg"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100" onClick={() => handleEditProduct(product.id)}>
                      <div>
                        <p className="text-xs text-gray-400 uppercase font-semibold">Margin</p>
                        <p className={`text-xl font-bold ${isCritical ? 'text-red-500' : isHealthy ? 'text-emerald-500' : 'text-yellow-600'}`}>
                          {margin.toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase font-semibold">Asset Value</p>
                        <p className="text-xl font-bold text-gray-900">
                          RM {(product.stockLevel * product.sellingPrice).toLocaleString(undefined, { maximumFractionDigits: 0, notation: 'compact' })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-200 border-dashed mt-6">
              <div className="mx-auto h-12 w-12 text-gray-300">
                <BoxIcon className="w-12 h-12" />
              </div>
              <h3 className="mt-2 text-sm font-semibold text-gray-900">No products found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {inventoryTab === 'active' ? "Get started by adding a new product." : "No archived products yet."}
              </p>
            </div>
          )}
        </div>
      );
    }
    
    return null;
  };

  return (
    <Layout activePage={activePage} onNavigate={handleNavigate}>
      {renderContent()}

      {/* Delete Confirmation Modal */}
      {deleteModalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
            <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${deleteModalState.type === 'archive' ? 'bg-yellow-100' : 'bg-red-100'} mb-4`}>
              {deleteModalState.type === 'archive' ? <ArchiveBoxIcon className="h-6 w-6 text-yellow-600" /> : <TrashIcon className="h-6 w-6 text-red-600" />}
            </div>
            <h3 className="text-lg font-bold text-center text-gray-900 mb-2">
              {deleteModalState.type === 'archive' ? 'Archive Product?' : 'Delete Product?'}
            </h3>
            <p className="text-sm text-center text-gray-500 mb-6">
              {deleteModalState.type === 'archive' 
                ? `"${deleteModalState.product?.name}" has associated financial data. It will be moved to the archive and can be restored later.` 
                : `Are you sure you want to permanently delete "${deleteModalState.product?.name}"? This action cannot be undone.`}
            </p>
            <div className="flex space-x-3">
              <button 
                onClick={() => setDeleteModalState({ ...deleteModalState, isOpen: false })}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDeleteAction}
                className={`flex-1 px-4 py-2 text-white rounded-lg font-medium transition-colors ${deleteModalState.type === 'archive' ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-red-600 hover:bg-red-700'}`}
              >
                {deleteModalState.type === 'archive' ? 'Confirm Archive' : 'Delete Forever'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {historyModalProduct && (
        <div className="fixed inset-0 z-50 flex justify-end">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-gray-900/30 backdrop-blur-sm transition-opacity" onClick={() => setHistoryModalProduct(null)}></div>
           
           {/* Slide-over Panel */}
           <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto border-l border-gray-200 animate-slide-in-right">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <ClockIcon className="mr-2 text-indigo-600" /> 
                  Activity Log
                </h2>
                <button onClick={() => setHistoryModalProduct(null)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                  <XMarkIcon />
                </button>
              </div>

              <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-400 uppercase font-semibold">Product</p>
                <p className="font-bold text-gray-900">{historyModalProduct.name}</p>
                <p className="text-sm text-gray-500">{historyModalProduct.sku}</p>
              </div>

              <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-300 before:to-transparent">
                {historyModalProduct.history.length === 0 ? (
                  <p className="text-center text-gray-400 italic py-4">No recorded history.</p>
                ) : (
                  [...historyModalProduct.history].reverse().map((entry) => (
                    <div key={entry.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                       {/* Icon */}
                       <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-gray-100 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 absolute left-0 md:static">
                          <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></div>
                       </div>
                       
                       {/* Card */}
                       <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-lg border border-gray-100 shadow-sm ml-14 md:ml-0">
                          <div className="flex justify-between items-start mb-1">
                             <time className="font-mono text-xs text-gray-400">{entry.timestamp}</time>
                             <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{entry.user}</span>
                          </div>
                          <p className="text-sm font-bold text-gray-800">{entry.action}</p>
                          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{entry.details}</p>
                       </div>
                    </div>
                  ))
                )}
              </div>
           </div>
        </div>
      )}

      {/* Render Editor as Overlay if a product is selected */}
      {activeProductId && (() => {
          const product = products.find(p => p.id === activeProductId);
          if (product) {
            return (
              <Editor 
                product={product} 
                onSave={handleSaveProduct} 
                onBack={() => setActiveProductId(null)} 
              />
            );
          }
          return null;
      })()}

    </Layout>
  );
};

export default App;