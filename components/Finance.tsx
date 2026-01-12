import React, { useState, useRef } from 'react';
import { PaymentVoucher, PaymentMethod, FundSource, VoucherCategory } from '../types';
import { BanknotesIcon, CameraIcon, DocumentArrowUpIcon, CheckIcon, PaperClipIcon } from './Icons';

export const Finance: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form State
  const [transactionDate, setTransactionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [payeeName, setPayeeName] = useState('');
  const [payeeBank, setPayeeBank] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [fundSource, setFundSource] = useState<FundSource | ''>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.OnlineTransfer);
  const [category, setCategory] = useState<VoucherCategory | ''>('');
  const [description, setDescription] = useState('');
  const [projectTag, setProjectTag] = useState('');

  // Image State
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [itemImage, setItemImage] = useState<string | null>(null);
  
  // Refs for hidden file inputs
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const itemInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setImage: (s: string | null) => void) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        // This includes "data:image/png;base64,..." prefix which is useful for preview
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getBase64Data = (dataUrl: string | null) => {
    if (!dataUrl) return "";
    return dataUrl.split(',')[1]; // Removes "data:image/xyz;base64," prefix for raw base64
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !fundSource || !category || !payeeName) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    const voucherData: PaymentVoucher = {
      transaction_date: transactionDate,
      payee_details: {
        name: payeeName,
        bank_info: payeeBank
      },
      payment_details: {
        amount: Number(amount),
        currency: 'MYR',
        payment_method: paymentMethod,
        fund_source: fundSource as FundSource
      },
      business_classification: {
        category: category as VoucherCategory,
        project_tag: projectTag,
        description: description
      },
      evidence: {
        receipt_image_path: getBase64Data(receiptImage),
        item_photo_path: getBase64Data(itemImage)
      }
    };

    try {
      // Simulate API Call to n8n
      // In a real app, replace this with fetch('YOUR_WEBHOOK_URL', ...)
      console.log("Submitting Voucher Payload:", voucherData);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Success Logic
      setSuccessMessage("Voucher submitted successfully to finance system.");
      
      // Reset Form
      setPayeeName('');
      setPayeeBank('');
      setAmount('');
      setFundSource('');
      setCategory('');
      setDescription('');
      setProjectTag('');
      setReceiptImage(null);
      setItemImage(null);
      
      setTimeout(() => setSuccessMessage(null), 3000);

    } catch (error) {
      console.error("Submission failed", error);
      alert("Failed to submit voucher. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatEnumLabel = (str: string) => {
    return str.replace(/([A-Z])/g, ' $1').trim();
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <BanknotesIcon className="w-8 h-8 mr-3 text-indigo-600"/>
          Payment Voucher Entry
        </h1>
        <p className="text-gray-500 mt-1">Record expenses, staff claims, and director advances for bookkeeping.</p>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center animate-fade-in">
          <CheckIcon className="w-5 h-5 mr-2" />
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section 1: Payment Details */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Payment Details</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Date</label>
                  <input 
                    type="date" 
                    required
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Amount (MYR)</label>
                   <div className="relative">
                     <span className="absolute left-3 top-2.5 text-gray-500 font-bold sm:text-sm">RM</span>
                     <input 
                      type="number" 
                      required
                      min="0"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(parseFloat(e.target.value))}
                      className="w-full pl-10 bg-white border border-gray-300 rounded-lg p-2.5 text-sm font-bold text-gray-900 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="0.00"
                    />
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fund Source (Who paid?)</label>
                  <select 
                    required
                    value={fundSource}
                    onChange={(e) => setFundSource(e.target.value as FundSource)}
                    className={`w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 ${fundSource === FundSource.DirectorAdvance ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-white'}`}
                  >
                    <option value="">Select Source...</option>
                    {Object.values(FundSource).map(fs => (
                      <option key={fs} value={fs}>{formatEnumLabel(fs)}</option>
                    ))}
                  </select>
                  {fundSource === FundSource.DirectorAdvance && (
                    <p className="text-xs text-amber-600 mt-1 font-medium">⚠️ Creates a 'Director Loan' liability entry.</p>
                  )}
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select 
                    required
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {Object.values(PaymentMethod).map(pm => (
                      <option key={pm} value={pm}>{formatEnumLabel(pm)}</option>
                    ))}
                  </select>
               </div>
             </div>
          </div>

          {/* Section 2: Payee Info */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Payee Information</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Payee Name</label>
                   <input 
                    type="text" 
                    required
                    value={payeeName}
                    onChange={(e) => setPayeeName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g. Tenaga Nasional, Ali Supplier"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Bank Info (Optional)</label>
                   <input 
                    type="text" 
                    value={payeeBank}
                    onChange={(e) => setPayeeBank(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Bank Name & Acc Number"
                  />
                </div>
             </div>
          </div>

          {/* Section 3: Classification */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Business Classification</h3>
             
             <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Expense Category</label>
                <select 
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VoucherCategory)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select Category...</option>
                  {Object.values(VoucherCategory).map(c => (
                    <option key={c} value={c}>{formatEnumLabel(c)}</option>
                  ))}
                </select>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Description / Memo</label>
                   <input 
                    type="text" 
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="What is this for?"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Project Tag (Optional)</label>
                   <input 
                    type="text" 
                    value={projectTag}
                    onChange={(e) => setProjectTag(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g. Black Friday 2024"
                  />
                </div>
             </div>
          </div>

        </div>

        {/* Right Column: Evidence & Submit */}
        <div className="space-y-8">
           
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Evidence</h3>
             
             {/* Receipt Upload */}
             <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Transfer Receipt</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={receiptInputRef}
                  className="hidden"
                  onChange={(e) => handleFileChange(e, setReceiptImage)}
                />
                <div 
                  onClick={() => receiptInputRef.current?.click()}
                  className={`w-full aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden ${receiptImage ? 'border-indigo-300 bg-gray-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}`}
                >
                   {receiptImage ? (
                     <img src={receiptImage} alt="Receipt" className="w-full h-full object-cover" />
                   ) : (
                     <div className="text-center p-4">
                        <DocumentArrowUpIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-xs text-gray-500 block">Click to upload Receipt</span>
                     </div>
                   )}
                </div>
                {receiptImage && (
                    <button type="button" onClick={() => setReceiptImage(null)} className="text-xs text-red-500 mt-1 hover:underline">Remove</button>
                )}
             </div>

             {/* Item Photo Upload */}
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product/Item Photo</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={itemInputRef}
                  className="hidden"
                  onChange={(e) => handleFileChange(e, setItemImage)}
                />
                <div 
                  onClick={() => itemInputRef.current?.click()}
                  className={`w-full aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden ${itemImage ? 'border-indigo-300 bg-gray-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}`}
                >
                   {itemImage ? (
                     <img src={itemImage} alt="Item" className="w-full h-full object-cover" />
                   ) : (
                     <div className="text-center p-4">
                        <CameraIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-xs text-gray-500 block">Click to upload Photo</span>
                     </div>
                   )}
                </div>
                {itemImage && (
                    <button type="button" onClick={() => setItemImage(null)} className="text-xs text-red-500 mt-1 hover:underline">Remove</button>
                )}
             </div>
           </div>

           {/* Submit Area */}
           <div className="sticky top-6">
             <button
               type="submit"
               disabled={isSubmitting}
               className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-1 ${isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
             >
                {isSubmitting ? (
                   <span className="flex items-center justify-center">
                     <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     Processing...
                   </span>
                ) : (
                   <span className="flex items-center justify-center">
                      Submit Voucher
                      <PaperClipIcon className="ml-2 w-5 h-5 opacity-50" />
                   </span>
                )}
             </button>
             <p className="text-center text-xs text-gray-400 mt-3">
               Data is sent securely to your private n8n webhook.
             </p>
           </div>
        </div>

      </form>
    </div>
  );
};