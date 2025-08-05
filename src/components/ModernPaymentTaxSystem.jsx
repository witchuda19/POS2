import React, { useState, useEffect } from 'react';
import {
  CreditCard, Check, QrCode, Wallet, X
} from 'lucide-react';

const paymentChannels = [
  {
    id: 'creditcard',
    name: 'บัตรเครดิต/เดบิต',
    description: 'รองรับ Visa, Mastercard, JCB',
    icon: CreditCard,
    color: 'from-blue-500 to-purple-600'
  },
  {
    id: 'promptpay',
    name: 'พร้อมเพย์',
    description: 'สแกน QR Code เพื่อชำระ',
    icon: QrCode,
    color: 'from-green-500 to-emerald-600'
  },
  {
    id: 'cash',
    name: 'เงินสด',
    description: 'รับเงินสดจากลูกค้า',
    icon: Wallet,
    color: 'from-gray-500 to-gray-700'
  },
  {
    id: 'mixed',
    name: 'เงินสด + โอน',
    description: 'ชำระบางส่วนด้วยเงินสดและโอนที่เหลือ',
    icon: Wallet,
    color: 'from-yellow-500 to-orange-600'
  }
];

const ModernPaymentTaxSystem = ({ totalAmount, cartItems, onClose, onFinish }) => {
  const [channel, setChannel] = useState('');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const netAmount = parseFloat((totalAmount * 1.07).toFixed(2));

  const formatCurrency = (amt) =>
    new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amt);

  // คิดยอดโอนอัตโนมัติเมื่อพิมพ์เงินสด
  useEffect(() => {
    if (channel === 'mixed') {
      const cash = parseFloat(cashAmount || 0);
      const remaining = Math.max(0, netAmount - cash);
      setTransferAmount(Number(remaining.toFixed(2))); // ✅ ค่าจะถูกต้องเป๊ะ

    }
  }, [cashAmount, channel, netAmount]);

  const handleConfirm = async () => {
    if (!channel) return alert('เลือกช่องทางชำระเงิน');

    if (channel === 'cash' && (!receivedAmount || parseFloat(receivedAmount) < netAmount)) {
      return alert('รับเงินมาน้อยกว่ายอดสุทธิ');
    }

    if (channel === 'mixed') {
      const cash = parseFloat(cashAmount || 0);
      const transfer = parseFloat(transferAmount || 0);
      const totalPaid = cash + transfer;
      if (totalPaid < netAmount) return alert('ยอดชำระยังไม่ครบ');
    }

    setIsProcessing(true);
    await new Promise((res) => setTimeout(res, 1000));

const receiptData = {
  id: `TXN${Date.now()}`,
  date: new Date().toLocaleString('th-TH'),
  items: cartItems,
  total: Number(totalAmount.toFixed(2)), // ปัดไว้ให้เรียบร้อย
  tax: Number((totalAmount * 0.07).toFixed(2)),
  grandTotal: Number((totalAmount * 1.07).toFixed(2)),
  paymentMethod: channel,
  received:
    channel === 'cash'
      ? Number(parseFloat(receivedAmount).toFixed(2))
      : channel === 'mixed'
      ? {
          cash: Number(parseFloat(cashAmount || 0).toFixed(2)),
          transfer: Number(parseFloat(transferAmount || 0).toFixed(2)),
          total: Number((parseFloat(cashAmount || 0) + parseFloat(transferAmount || 0)).toFixed(2))
        }
      : null
};

   onFinish(receiptData);
   onClose();
 
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg text-sm relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl"
        >
          <X />
        </button>

        <h2 className="text-lg font-bold mb-4">💳 ชำระเงิน</h2>

        <div className="mb-4">
          <div className="text-sm font-semibold">ยอดสุทธิ (รวม VAT):</div>
          <div className="text-2xl font-bold text-blue-600">{formatCurrency(netAmount)}</div>
        </div>

        <div className="space-y-3 mb-4">
          <label className="block text-sm font-semibold text-gray-700">
            วิธีการชำระเงิน
          </label>
          <div className="grid grid-cols-1 gap-3">
            {paymentChannels.map((ch) => {
              const Icon = ch.icon;
              return (
                <div
                  key={ch.id}
                  onClick={() => {
                    setChannel(ch.id);
                    setReceivedAmount('');
                    setCashAmount('');
                    setTransferAmount('');
                  }}
                  className={`p-4 border-2 rounded-xl cursor-pointer transition ${
                    channel === ch.id ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-200 hover:shadow'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${ch.color} flex items-center justify-center mr-4`}>
                      <Icon className="text-white w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">{ch.name}</div>
                      <div className="text-sm text-gray-500">{ch.description}</div>
                    </div>
                    {channel === ch.id && (
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center ml-2">
                        <Check size={14} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {channel === 'cash' && (
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-semibold text-gray-700">
              รับเงินมา (บาท)
            </label>
            <input
              type="number"
              value={receivedAmount}
              onChange={(e) => setReceivedAmount(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              placeholder="เช่น 100"
            />
            {receivedAmount && (
              <p className="text-green-600 font-semibold">
                เงินทอน: {formatCurrency(receivedAmount - netAmount)}
              </p>
            )}
          </div>
        )}

        {channel === 'mixed' && (
          <div className="space-y-2 mb-4">
            <label className="block text-sm font-semibold text-gray-700">
              รับเงินสด (บาท)
            </label>
            <input
              type="number"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              placeholder="เช่น 300"
            />

            <label className="block text-sm font-semibold text-gray-700">
              โอนเงิน (บาท)
            </label>
            <input
              type="number"
              value={transferAmount}
              readOnly
              className="w-full px-3 py-2 border rounded bg-gray-100"
              placeholder="ระบบจะคำนวณให้อัตโนมัติ"
            />

             {(cashAmount || transferAmount) && (
      <>
        <p className="text-green-600 font-semibold">
          รวมชำระ: {formatCurrency(parseFloat(cashAmount || 0) + parseFloat(transferAmount || 0))}
        </p>
        <p className="text-green-700 font-semibold">
          เงินทอน: {formatCurrency(
            (parseFloat(cashAmount || 0) + parseFloat(transferAmount || 0)) - netAmount
          )}
        </p>
      </>
    )}
  </div>
        )}

        <button
          onClick={handleConfirm}
          disabled={!channel || isProcessing}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
        >
          {isProcessing ? 'กำลังประมวลผล...' : 'ชำระเงิน'}
        </button>
      </div>
    </div>
  );
};

export default ModernPaymentTaxSystem;
