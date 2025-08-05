// ✅ ReturnSection.jsx — เพิ่ม input เมื่อเลือก "อื่นๆ"
import React, { useState } from 'react';

const ReturnSection = ({ currentUser }) => {
  const [receiptIdToSearch, setReceiptIdToSearch] = useState('');
  const [foundReceipt, setFoundReceipt] = useState(null);
  const [returnQuantities, setReturnQuantities] = useState({});
  const [returnReasons, setReturnReasons] = useState({});
  const [otherReasons, setOtherReasons] = useState({});
  const [showReturnBill, setShowReturnBill] = useState(false);
  const [returnBillData, setReturnBillData] = useState(null);

  const mockReceipts = {
    123456: {
      id: 123456,
      date: '2025-08-04',
      time: '14:30',
      cashier: 'พนักงาน A',
      items: [
        { id: 1, name: 'หัวเทียน NGK BPR6ES', quantity: 2, unit: 'หัว', price: 90, total: 180, image: '/images/spark_plug.jpg' },
        { id: 2, name: 'น้ำมันเครื่อง Castrol GTX 20W-50', quantity: 1, unit: 'ขวด', price: 180, total: 180, image: '/images/engine_oil.jpg' },
        { id: 3, name: 'ไส้กรองอากาศ Honda Wave', quantity: 1, unit: 'ชิ้น', price: 120, total: 120, image: '/images/air_filter.jpg' },
      ],
      total: 480,
      vat: 48,
      grandTotal: 528
    }
  };

  const reasonOptions = ['สินค้าชำรุด', 'ไม่ตรงที่สั่ง', 'ขนาดไม่พอดี', 'เปลี่ยนใจ', 'อื่นๆ'];

  const handleSearch = () => {
    const found = mockReceipts[receiptIdToSearch];
    if (found) {
      setFoundReceipt(found);
      const qty = {}, reasons = {}, others = {};
      found.items.forEach(i => {
        qty[i.id] = 0;
        reasons[i.id] = reasonOptions[0];
        others[i.id] = '';
      });
      setReturnQuantities(qty);
      setReturnReasons(reasons);
      setOtherReasons(others);
    } else {
      alert('ไม่พบใบเสร็จ');
      setFoundReceipt(null);
    }
  };

  const confirmReturn = () => {
    const items = foundReceipt.items.filter(i => returnQuantities[i.id] > 0).map(i => {
      const reason = returnReasons[i.id] === 'อื่นๆ' ? (otherReasons[i.id] || 'อื่นๆ') : returnReasons[i.id];
      return {
        ...i,
        returnQuantity: returnQuantities[i.id],
        reason,
        returnTotal: i.price * returnQuantities[i.id]
      };
    });

    if (items.length === 0) return alert('กรุณาเลือกรายการ');

    const total = items.reduce((sum, i) => sum + i.returnTotal, 0);
    const vat = +(total * 0.07).toFixed(2);
    const grand = +(total + vat).toFixed(2);

    setReturnBillData({
      returnId: 'R' + Date.now(),
      originalReceiptId: foundReceipt.id,
      date: new Date().toLocaleDateString('th-TH'),
      time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      items,
      total,
      vat,
      grandTotal: grand
    });
    setShowReturnBill(true);
  };

  return (
    <div className="w-full max-w-screen-xl mx-auto px-4">
      <h1 className="text-2xl font-bold text-blue-600 mb-4 flex items-center gap-2">
       ระบบคืนสินค้า
      </h1>

      <div className="bg-white p-6 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-3">ค้นหาใบเสร็จ</h2>
        <form className="flex gap-3 items-center flex-wrap" onSubmit={(e) => { e.preventDefault(); handleSearch(); }}>
          <input
            type="text"
            placeholder="กรอกเลขที่ใบเสร็จ (เช่น 123456)"
            value={receiptIdToSearch}
            onChange={(e) => setReceiptIdToSearch(e.target.value)}
            className="flex-1 px-4 py-2 border rounded min-w-[200px]"
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            ค้นหา
          </button>
        </form>
        <p className="text-sm text-gray-500 mt-2">ตัวอย่าง: 123456</p>
      </div>

      {foundReceipt && !showReturnBill && (
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">ใบเสร็จเลขที่: {foundReceipt.id}</h2>
          <p className="text-sm text-gray-600 mb-4">
            วันที่: {foundReceipt.date} เวลา: {foundReceipt.time} | พนักงาน: {foundReceipt.cashier}
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {foundReceipt.items.map((item) => (
              <div key={item.id} className="border border-gray-300 p-4 rounded">
                <img src={item.image} alt={item.name} className="h-32 w-full object-contain mb-3" />
                <h3 className="font-semibold text-gray-800 mb-1">{item.name}</h3>
                <p className="text-sm text-gray-500 mb-2">ซื้อ: {item.quantity} {item.unit} × ฿{item.price}</p>
                <input
                  type="number"
                  min={0}
                  max={item.quantity}
                  value={returnQuantities[item.id] || 0}
                  onChange={(e) => setReturnQuantities({ ...returnQuantities, [item.id]: +e.target.value })}
                  className="border rounded px-3 py-2 mb-2 w-full"
                  placeholder="จำนวนคืน"
                />
                <select
                  value={returnReasons[item.id]}
                  onChange={(e) => setReturnReasons({ ...returnReasons, [item.id]: e.target.value })}
                  className="border rounded px-3 py-2 mb-2 w-full"
                >
                  {reasonOptions.map((r) => <option key={r}>{r}</option>)}
                </select>
                {returnReasons[item.id] === 'อื่นๆ' && (
                  <input
                    type="text"
                    value={otherReasons[item.id] || ''}
                    onChange={(e) => setOtherReasons({ ...otherReasons, [item.id]: e.target.value })}
                    className="border rounded px-3 py-2 mb-2 w-full"
                    placeholder="ระบุเหตุผลอื่น ๆ"
                  />
                )}
                <div className="px-3 py-2 bg-gray-100 border rounded text-sm text-center">
                  รวมเงิน: ฿{(returnQuantities[item.id] || 0) * item.price}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3 mt-6">
            <button onClick={confirmReturn} className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
              ดำเนินการคืนสินค้า
            </button>
            <button onClick={() => window.location.reload()} className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700">
              เริ่มใหม่
            </button>
          </div>
        </div>
      )}

      {showReturnBill && returnBillData && (
        
        <div className="bg-white p-6 rounded shadow mt-6 print-area">
         <h2 className="text-xl font-bold text-black mb-4 text-center">ใบคืนสินค้า</h2>
          <p className="text-sm text-center text-gray-600 mb-2">เลขที่: {returnBillData.returnId}</p>
          <p className="text-sm text-center text-gray-600 mb-4">วันที่: {returnBillData.date} เวลา: {returnBillData.time}</p>

          {returnBillData.items.map((item) => (
            <div key={item.id} className="flex justify-between border-b py-2">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-500">
                  คืน: {item.returnQuantity} {item.unit} × ฿{item.price} | เหตุผล: {item.reason}
                </p>
              </div>
              <p className="font-bold">฿{item.returnTotal}</p>
            </div>
          ))}

          <div className="mt-4 border-t pt-3 text-right text-sm space-y-1">
            <p>รวม: ฿{returnBillData.total}</p>
            <p>VAT 7%: ฿{returnBillData.vat.toFixed(2)}</p>
            <p className="text-lg font-bold text-black-600">รวมคืน: ฿{returnBillData.grandTotal}</p>
          </div>

         <button
  onClick={() => window.print()}
  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 no-print"
>
พิมพ์ใบคืนสินค้า
</button>
</div>
        
      )}
    </div>
  );
};

export default ReturnSection;
