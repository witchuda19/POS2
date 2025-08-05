import React, { useState, useRef, useEffect } from 'react';
import {
  BarChart3,
  ScanLine,
  Check,
  FileText,
  Receipt,
  X
} from 'lucide-react';
import ModernPaymentTaxSystem from './ModernPaymentTaxSystem';
import TaxInvoiceForm from './TaxInvoiceForm';
import TaxInvoicePrintPage from './TaxInvoicePrintPage';
import ReturnSection from './ReturnPage'; // ปรับ path ให้ตรงตามที่จัดเก็บ






const POSSystem = () => {
  const [cartItems, setCartItems] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [products, setProducts] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const barcodeInputRef = useRef(null);
  const [cartSearchQuery, setCartSearchQuery] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [confirmTransfer, setConfirmTransfer] = useState(false);
  const [showModernPayment, setShowModernPayment] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
const [printedReceiptData, setPrintedReceiptData] = useState(null);
const [showTaxForm, setShowTaxForm] = useState(false);
const [taxInvoiceData, setTaxInvoiceData] = useState(null);
const vatIncluded = taxInvoiceData?.customer?.vatIncluded || false;
const [currentUser, setCurrentUser] = useState({ username: 'Users01' });
const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');










const formatCurrency = (amt) =>
  new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amt);




  const itemsPerPage = 15;
  const cartItemsPerPage = 8;
  const [currentPage, setCurrentPage] = useState(1);
  const [cartPage, setCartPage] = useState(1);


  const paginatedCartItems = cartItems.slice(
    (cartPage - 1) * cartItemsPerPage,
    cartPage * cartItemsPerPage
  );

// ✅ ต้องมาก่อน
const filteredProducts = products.filter(p =>
  (selectedCategory === 'ทั้งหมด' || (p.category || '').trim() === selectedCategory.trim()) &&
  p.name.toLowerCase().includes(searchQuery.toLowerCase())
);


// ✅ ใช้ได้แล้ว
const paginatedProducts = filteredProducts.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);

  const addToCart = (product) => {
    const existingItem = cartItems.find(item => item.id === product.id);
    if (existingItem) {
      setCartItems(cartItems.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id, change) => {
    setCartItems(cartItems.map(item => {
      if (item.id === id) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const filteredCartItems = cartItems.filter(item =>
  item.name.toLowerCase().includes(cartSearchQuery.toLowerCase()) ||
  item.barcode.toLowerCase().includes(cartSearchQuery.toLowerCase())
);


  const removeFromCart = (id) => {
    setCartItems(cartItems.filter(item => item.id !== id));
  };

  const getTotalAmount = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const clearCart = () => {
    setCartItems([]);
    setReceivedAmount('');
  };

const handleBarcodeSubmit = (e) => {
  if (e.key === 'Enter') {
    const code = barcodeInput.trim().toLowerCase();
    if (code) {
      const product = products.find(p => p.barcode.toLowerCase() === code);
      if (product) {
        addToCart(product);
        setBarcodeInput('');
        setIsScanning(true);
        setTimeout(() => setIsScanning(false), 1000);
      } else {
        alert('ไม่พบสินค้าที่มีรหัส: ' + barcodeInput);
        setBarcodeInput('');
      }
    }
  }
};

const handleSearchSubmit = (e) => {
  if (e.key === 'Enter') {
    const query = searchQuery.trim().toLowerCase();
    const matchedProduct = products.find(p =>
      p.name.toLowerCase().includes(query) || p.barcode.toLowerCase().includes(query)
    );
    if (matchedProduct) {
      addToCart(matchedProduct);
      setSearchQuery('');
    } else {
      alert('ไม่พบสินค้า: ' + searchQuery);
    }
  }
};



  useEffect(() => {
    fetch('http://localhost:8000/api/products')
      .then(res => res.json())
      .then(data => {
        let productsData = data;
        if (!productsData || productsData.length === 0) {
          productsData = [
            { id: 1, name: 'น้ำมันเครื่อง Mobil Super 4T', category: 'น้ำมัน/จาระบี', price: 180, image: '', barcode: 'AG001', unit: 'ขวด' },
            { id: 2, name: 'หัวเทียน NGK CR7HSA',  category: 'อะไหล่', price: 90, image: '', barcode: 'AG002', unit: 'หัว' },
            { id: 3, name: 'กรองอากาศรถไถเล็ก', category: 'อะไหล่', price: 150, image: '', barcode: 'AG003', unit: 'ชิ้น' },
            { id: 4, name: 'ใบมีดรถตัดหญ้า', category: 'ใบมีด', price: 120, image: '', barcode: 'AG004', unit: 'ใบ' },
            { id: 5, name: 'สายพานเครื่องยนต์', category: 'สายพาน', price: 75, image: '', barcode: 'AG005', unit: 'เส้น' },
            { id: 6, name: 'ลูกปืนล้อ 6203ZZ', category: 'อะไหล่', price: 55, image: '', barcode: 'AG006', unit: 'ลูก' },
            { id: 7, name: 'แบตเตอรี่ 12V 9Ah', category: 'แบตเตอรี่', price: 490, image: '', barcode: 'AG007', unit: 'ลูก' },
            { id: 8, name: 'จาระบีหล่อลื่น', category: 'น้ำมัน/จาระบี', price: 65, image: '', barcode: 'AG008', unit: 'หลอด' },
            { id: 9, name: 'กรองน้ำมันเครื่อง', category: 'อะไหล่', price: 100, image: '', barcode: 'AG009', unit: 'ลูก' },
            { id: 10, name: 'น้ำมันเกียร์', category: 'น้ำมัน/จาระบี', price: 200, image: '', barcode: 'AG010', unit: 'ลิตร' },
            { id: 11, name: 'น้ำยาหล่อเย็นหม้อน้ำ', category: 'น้ำมัน/จาระบี', price: 160, image: '', barcode: 'AG011', unit: 'ขวด' },
            { id: 12, name: 'ปลั๊กหัวเทียน', category: 'อะไหล่', price: 45, image: '', barcode: 'AG012', unit: 'ชิ้น' }
          ];
          alert("โหลดสินค้าจากระบบไม่สำเร็จ ใช้สินค้าจำลองแทน");
        }

  

        const safeProducts = productsData.map(p => ({
  ...p,
  category: (p.category || '').trim(),
  image: p.image || '/images/default.png'
}));
setProducts(safeProducts);

      })
      .catch(err => {
        console.error('โหลดสินค้าล้มเหลว:', err);
        alert("โหลดสินค้าจากระบบล้มเหลว");

        setProducts([
          { id: 1, name: 'น้ำมันเครื่อง Mobil Super 4T', price: 180, image: '', barcode: 'AG001', unit: 'ขวด' },
          { id: 2, name: 'หัวเทียน NGK CR7HSA', price: 90, image: '', barcode: 'AG002', unit: 'หัว' },
          { id: 3, name: 'กรองอากาศรถไถเล็ก', price: 150, image: '', barcode: 'AG003', unit: 'ชิ้น' },
          { id: 4, name: 'ใบมีดรถตัดหญ้า', price: 120, image: '', barcode: 'AG004', unit: 'ใบ' },
          { id: 5, name: 'สายพานเครื่องยนต์', price: 75, image: '', barcode: 'AG005', unit: 'เส้น' },
          { id: 6, name: 'ลูกปืนล้อ 6203ZZ', price: 55, image: '', barcode: 'AG006', unit: 'ลูก' },
          { id: 7, name: 'แบตเตอรี่ 12V 9Ah', price: 490, image: '', barcode: 'AG007', unit: 'ลูก' },
          { id: 8, name: 'จาระบีหล่อลื่น', price: 65, image: '', barcode: 'AG008', unit: 'หลอด' },
          { id: 9, name: 'กรองน้ำมันเครื่อง', price: 100, image: '', barcode: 'AG009', unit: 'ลูก' },
          { id: 10, name: 'น้ำมันเกียร์', price: 200, image: '', barcode: 'AG010', unit: 'ลิตร' },
          { id: 11, name: 'น้ำยาหล่อเย็นหม้อน้ำ', price: 160, image: '', barcode: 'AG011', unit: 'ขวด' },
          { id: 12, name: 'ปลั๊กหัวเทียน', price: 45, image: '', barcode: 'AG012', unit: 'ชิ้น' }
        ].map(p => ({
          ...p,
          image: p.image || '/images/default.png'
        })));
      });
  }, []);

  useEffect(() => {
  if (showReceipt && lastReceipt) {
    setTimeout(() => {
      window.print();

      if (lastReceipt.paymentMethod === 'transfer') {
        setConfirmTransfer(true); // ✅ เปิด modal ยืนยันการโอน
      }

    }, 500);
  }
}, [showReceipt, lastReceipt]);


const generateReceipt = ({ payments } = {}) => {
  if (cartItems.length === 0) return;

  const total = getTotalAmount();
  const vatIncluded = taxInvoiceData?.customer?.vatIncluded || false;

  let tax, grandTotal;
  if (vatIncluded) {
    const totalExVat = Math.round(total / 1.07);
    tax = total - totalExVat;
    grandTotal = total;
  } else {
    tax = parseFloat((total * 0.07).toFixed(2));
    grandTotal = parseFloat((total + tax).toFixed(2));

  }

  let finalPayments = payments;

  // ✅ fallback สำหรับ modal เดิม (เงินสดหรือโอน)
  if (!finalPayments) {
    if (paymentMethod === 'cash') {
      finalPayments = [{ method: 'cash', amount: parseFloat(receivedAmount || 0) }];
    } else if (paymentMethod === 'transfer') {
      finalPayments = [{ method: 'transfer', amount: grandTotal }];
    }
  }

  const receiptData = {
    id: Date.now(),
    date: new Date().toLocaleString('th-TH'),
    items: [...cartItems],
    total,
    tax,
    grandTotal,
    vatIncluded,
    payments: finalPayments,
    seller: currentUser.username
  };

  setLastReceipt(receiptData);
  setShowReceipt(true);
  setReceivedAmount('');
  setCashAmount('');
  setTransferAmount('');
  clearCart();

};


 const menuItems = [
  { id: 'dashboard', name: 'ขายสินค้า', icon: BarChart3 },
  { id: 'return', name: 'คืนสินค้า', icon: FileText }
];


<nav className="flex-1 p-2">
  {menuItems.map((item) => {
    const IconComponent = item.icon;
    return (
      <button
        key={item.id}
        onClick={() => setActiveSection(item.id)} // ✅ เปลี่ยนตรงนี้
        className={`w-full flex items-center px-4 py-3 rounded ${
          activeSection === item.id
            ? 'bg-blue-600 text-white'
            : 'text-gray-300 hover:bg-slate-700'
        }`}
      >
        <IconComponent className="mr-3" size={20} />
        {item.name}
      </button>
    );
  })}
</nav>





 return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-slate-800 text-white flex flex-col">
        <div className="p-6 bg-slate-700">
  <h1 className="text-xl font-bold">สมบัติเกษตรยนต์</h1>
  <p className="text-sm text-gray-300 mt-1">ผู้ใช้งาน: {currentUser.username}</p>
</div>

        <nav className="flex-1 p-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
  key={item.id}
onClick={() => setActiveSection(item.id)}
  className={`w-full flex items-center px-4 py-3 rounded ${
    window.location.pathname === item.path ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-slate-700'
  }`}
>
  <IconComponent className="mr-3" size={20} />
  {item.name}
</button>

            );
          })}
        </nav>
      </div>


    {activeSection === 'dashboard' && (
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
          <div className="col-span-2">
            <h2 className="text-xl font-bold mb-2">สินค้า</h2>
            <div className="flex gap-2 mb-4">
              <input
               type="text"
               placeholder="ค้นหาสินค้า..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               onKeyDown={handleSearchSubmit}
               className="flex-1 px-4 py-2 border border-gray-300 rounded"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded">
                <option value="ทั้งหมด">ทั้งหมด</option>
                <option value="น้ำมัน/จาระบี">น้ำมัน/จาระบี</option>
                <option value="อะไหล่">อะไหล่</option>
                <option value="ใบมีด">ใบมีด</option>
                <option value="สายพาน">สายพาน</option>
                <option value="แบตเตอรี่">แบตเตอรี่</option>
</select>



     <button
        onClick={() => {
        barcodeInputRef.current?.focus();
        setIsScanning(true);
        setTimeout(() => setIsScanning(false), 1000);
        }}
       className={`px-4 py-2 rounded flex items-center ${
       isScanning ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
     >
       <ScanLine className="mr-2" />
       {isScanning ? 'กำลังสแกน...' : 'สแกน'}
     </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {paginatedProducts.map(product => (
                <div key={product.id} onClick={() => addToCart(product)} className="bg-white p-3 shadow rounded cursor-pointer hover:shadow-md">
                  <img src={product.image} alt={product.name} className="w-20 h-20 mx-auto object-contain" />
                  <div className="text-center text-sm font-semibold mt-2">{product.name}</div>
                  <div className="text-center text-xs text-gray-500">{product.barcode}</div>
                  <div className="text-center text-red-500 font-bold mt-1">฿{product.price} / {product.unit}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-4 gap-2">
              {Array.from({ length: Math.ceil(filteredProducts.length / itemsPerPage) }, (_, i) => (
                <button key={i} onClick={() => setCurrentPage(i + 1)} className={`px-3 py-1 rounded ${currentPage === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        

         

          {/* ตะกร้า */}
          <div>
            <h2 className="text-xl font-bold mb-2">Order</h2>
            <div className="bg-white p-4 rounded shadow h-[60vh] overflow-y-auto space-y-3">
              <input
                  type="text"
                  placeholder="ค้นหาในตะกร้า (ชื่อหรือรหัส)"
                  value={cartSearchQuery}
                  onChange={(e) => setCartSearchQuery(e.target.value)}
                  className="w-full px-3 py-1 border border-gray-300 rounded mb-3"
              />
              {filteredCartItems.slice((cartPage - 1) * cartItemsPerPage, cartPage * cartItemsPerPage).map(item => (
                <div key={item.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-sm text-gray-500">{item.quantity} × ฿{item.price}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.id, -1)} className="px-2 bg-red-500 text-white rounded">-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="px-2 bg-green-500 text-white rounded">+</button>
                    <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-600 ml-1">ลบ</button>
                  </div>
                </div>
              ))}
              {cartItems.length > cartItemsPerPage && (
                <div className="flex justify-center gap-2 pt-2">
                  {Array.from({ length: Math.ceil(cartItems.length / cartItemsPerPage) }, (_, i) => (
                    <button key={i} onClick={() => setCartPage(i + 1)} className={`px-2 py-1 text-xs rounded ${cartPage === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
              <button
              onClick={() => setShowModernPayment(true)}
              className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
             >
              เช็คบิล / ชำระเงิน
              </button>

            </div>
          </div>
          </div>
        </div>
        )}

 {activeSection === 'return' && (
  <ReturnSection currentUser={currentUser} />
)}


     {showReceipt && lastReceipt && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="print-area bg-white p-6 rounded-lg w-full max-w-md mx-auto text-sm print:text-xs print:fixed print:top-1/2 print:left-1/2 print:-translate-x-1/2 print:-translate-y-1/2">
      <h2 className="text-lg font-bold text-center mb-1">ใบเสร็จรับเงิน</h2>
      <h3 className="text-base font-bold text-center mb-1">ร้าน สมบัติเกษตรยนต์</h3>
      <p className="text-center text-gray-600 text-xs">โทร: 089-560-8118 | LINE: @sombat</p>
      <p className="text-center text-gray-600 text-xs mb-2">207 หมู่ 15 ต.เชียงดาว จ.เชียงใหม่</p>
      <p className="text-center text-gray-500 text-xs">เลขที่: {lastReceipt.id}</p>
      <p className="text-center text-gray-500 text-xs mb-4">{lastReceipt.date}</p>
      {lastReceipt.seller && (
  <p className="text-center text-gray-600 text-xs mb-4">
    ผู้ขาย: {lastReceipt.seller}
  </p>

)}

      <hr className="my-2 border-gray-300" />
      

      {lastReceipt.items.map(item => (
        <div key={item.id} className="flex justify-between items-start mb-2">
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="text-gray-500 text-xs">
              {item.quantity} {item.unit} × ฿{item.price}
            </p>
          </div>
          <div className="font-bold whitespace-nowrap">฿{item.quantity * item.price}</div>
        </div>
      ))}

      <hr className="my-2 border-gray-300" />

      <div className="text-sm mb-2 space-y-1">
        <div className="flex justify-between"><span>รวม:</span><span>฿{lastReceipt.total}</span></div>
        <div className="flex justify-between"><span>ภาษี (7%):</span><span>฿{lastReceipt.tax}</span></div>
        <div className="flex justify-between font-bold border-t pt-1 text-base">
  <span>ยอดรวมทั้งสิ้น:</span><span>฿{lastReceipt.grandTotal.toFixed(2)}</span>
</div>

        {/* ✅ แสดงเงินสด / QR ตามประเภทการชำระเงิน */}
       {lastReceipt.paymentMethod === 'cash' ? (
  <>
    <div className="flex justify-between"><span>รับเงิน:</span><span>฿{lastReceipt.received?.toFixed(2) || '0.00'}</span></div>
    <div className="flex justify-between text-green-600 font-semibold">
      <span>เงินทอน:</span>
      <span>฿{((lastReceipt.received || 0) - lastReceipt.grandTotal).toFixed(2)}</span>
    </div>
  </>
) : lastReceipt.paymentMethod === 'mixed' ? (
  <>
    <div className="flex justify-between"><span>เงินสด:</span><span>฿{lastReceipt.received.cash.toFixed(2)}</span></div>
    <div className="flex justify-between"><span>โอนเงิน:</span><span>฿{lastReceipt.received.transfer.toFixed(2)}</span></div>
    <div className="flex justify-between text-green-600 font-semibold">
      <span>เงินทอน:</span>
      <span>
         ฿{(
         parseFloat(lastReceipt.received.total.toFixed(2)) -
         parseFloat(lastReceipt.grandTotal.toFixed(2))
         ).toFixed(2)}
      </span>

    </div>
  </>
) : (
  <>
            <div className="flex justify-center my-4">
               <div className="flex justify-center my-4">
              <img 
                src={`${process.env.PUBLIC_URL}/images/qrcode.jpg`}
                alt="QR Code" 
                className="w-60 h-60 object-contain mx-auto" 
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYwIiBoZWlnaHQ9IjE2MCIgdmlld0JveD0iMCAwIDE2MCAxNjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNjAiIGhlaWdodD0iMTYwIiBmaWxsPSIjZjNmNGY2Ii8+CjxyZWN0IHg9IjQwIiB5PSI0MCIgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBzdHJva2U9IiM5Y2EzYWYiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIvPgo8dGV4dCB4PSI4MCIgeT0iODUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2YjczODAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiI+UVIgQ29kZTwvdGV4dD4KPC9zdmc+';
                  console.log('ไม่สามารถโหลดรูป QR code ได้');
                }}
              />
            </div>

            </div>
            <p className="text-center text-gray-600">โปรดชำระเงินโดยการสแกน QR Code ด้านบน</p>
          </>
        )}
      </div>

      <p className="text-center text-gray-600 mt-4">ขอบคุณที่ใช้บริการ 🙏</p>

      <div className="flex gap-2 mt-4 no-print">
  <button
    onClick={() => {
      window.print();
      setTimeout(() => {
        setPrintedReceiptData(lastReceipt); // ✅ ส่งข้อมูลใบเสร็จ
        setShowReceipt(false);              // ✅ ปิด popup ใบเสร็จ
        setShowSuccessPopup(true);          // ✅ แสดง popup ชำระเงินสำเร็จ
      }, 500); // ✅ รอ 0.5 วิ ให้ print เสร็จ
    }}
    className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
  >
    พิมพ์บิล
  </button>

  <button
    onClick={() => setShowReceipt(false)}
    className="flex-1 bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
  >
    ปิด
  </button>
</div>

    </div>


  </div>
)}


      {showPayment && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg text-sm relative">
      <button
        onClick={() => setShowPayment(false)}
        className="absolute top-2 right-2 text-gray-500 hover:text-red-500 text-xl"
      >
        ×
      </button>
      <h2 className="text-lg font-bold mb-4">💳 ชำระเงิน</h2>

      <label>
        <input
          type="radio"
          value="cash"
          checked={paymentMethod === 'cash'}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        <span className="ml-2">เงินสด</span>
      </label>
      <label className="ml-4">
        <input
          type="radio"
          value="transfer"
          checked={paymentMethod === 'transfer'}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        <span className="ml-2">โอนเงิน</span>
      </label>

      {paymentMethod === 'cash' && (
        <input
          type="number"
          value={receivedAmount}
          onChange={(e) => setReceivedAmount(e.target.value)}
          placeholder="รับเงินมา (บาท)"
          className="w-full px-3 py-2 mt-3 border rounded"
        />
      )}

      <div className="mt-4 space-y-1 border-t pt-3">
        <div className="flex justify-between"><span>รวม:</span><span>฿{getTotalAmount().toFixed(2)}</span></div>
        <div className="flex justify-between"><span>ภาษี (7%):</span><span>฿{lastReceipt.tax.toFixed(2)}</span></div>
        <div className="flex justify-between font-bold text-red-500">
          <span>รวมสุทธิ:</span><span>฿{(getTotalAmount() * 1.07).toFixed(2)}</span>
        </div>

        {paymentMethod === 'cash' && receivedAmount && (
  <div className="flex justify-between text-green-600 font-semibold">
    <span>เงินทอน:</span>
    <span>
      ฿{(
        Math.max(0, Math.round((lastReceipt.received - lastReceipt.grandTotal) * 100) / 100)
      ).toFixed(2)}
    </span>
  </div>
)}

      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => {
            generateReceipt();
            setShowPayment(false);
          }}
          className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          ✅ ยืนยันชำระเงิน
        </button>
        <button
          onClick={() => setShowPayment(false)}
          className="flex-1 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
        >
          ❌ ยกเลิก
        </button>
      </div>
    </div>
  </div>
)}

{confirmTransfer && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm text-center">
      <h2 className="text-lg font-bold mb-4 text-red-600">❗ ยืนยันการโอน</h2>
      <p className="text-sm text-gray-700 mb-6">คุณได้พิมพ์บิลแบบ "โอนเงิน"<br />กรุณาตรวจสอบหลักฐานการโอนก่อนกด "ยืนยัน"</p>
      <div className="flex gap-4">
        <button
          onClick={() => {
            setConfirmTransfer(false); // ✅ ปิด popup
            setShowReceipt(false); // ✅ ปิดใบเสร็จ
          }}
          className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          ✅ ยืนยันว่าโอนแล้ว
        </button>
        <button
          onClick={() => setConfirmTransfer(false)}
          className="flex-1 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
        >
          ปิดชั่วคราว
        </button>
      </div>
    </div>
  </div>
)}

{showModernPayment && (
  <ModernPaymentTaxSystem
    totalAmount={getTotalAmount()}
    cartItems={cartItems}
    onClose={() => setShowModernPayment(false)}
    onFinish={(receiptData) => {
      const finalReceipt = {
        ...receiptData,
        seller: currentUser.username  // ✅ เพิ่มชื่อผู้ขาย
      };
      console.log('✅ ส่งใบเสร็จ:', finalReceipt);
      setLastReceipt(finalReceipt); // ✅ ใช้อันเดียวพอ
      setShowReceipt(true);
      clearCart();
    }}
  />
)}



{showSuccessPopup && printedReceiptData && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
    <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl text-center">
      <div className="flex justify-center mb-4">
        <div className="bg-green-500 rounded-full w-14 h-14 flex items-center justify-center">
          <Check className="w-7 h-7 text-white" />
        </div>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">ชำระเงินสำเร็จ!</h2>
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
        <p className="text-green-800 text-2xl font-bold">
          {formatCurrency(printedReceiptData.grandTotal)}
        </p>
        <p className="text-sm text-green-600">หมายเลขรายการ: {printedReceiptData.id}</p>
      </div>

      <FileText className="w-10 h-10 text-gray-400 mx-auto mb-2" />
      <h3 className="text-lg font-semibold text-gray-800">ต้องการใบกำกับภาษีหรือไม่?</h3>
      <p className="text-gray-600 text-sm mb-4">สามารถใช้หักลดหย่อนภาษีได้</p>

      <div className="space-y-3">
        <button
  onClick={() => {
    setShowSuccessPopup(false);
    setShowTaxForm(true);
  }}
  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg"
>
  <div className="flex justify-center items-center gap-2">
    <Receipt className="w-5 h-5" />
    <span>ต้องการใบกำกับภาษี</span>
  </div>
</button>

        <button
          onClick={() => setShowSuccessPopup(false)}
          className="w-full bg-gradient-to-r from-gray-500 to-gray-600 text-white py-3 rounded-lg font-semibold hover:from-gray-600 hover:to-gray-700 shadow-lg"
        >
          <div className="flex justify-center items-center gap-2">
            <X className="w-5 h-5" />
            <span>ไม่ต้องการใบกำกับภาษี</span>
          </div>
        </button>
      </div>
    </div>
  </div>
)}

{showTaxForm && (
  <TaxInvoiceForm
    onCancel={() => setShowTaxForm(false)} // ✅ เปลี่ยนตรงนี้
    onConfirm={(data) => {
      setTaxInvoiceData({ customer: data, receipt: printedReceiptData });
      setShowTaxForm(false);
    }}
  />
)}

{taxInvoiceData && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center print:bg-transparent print:block">
    <div className="bg-white p-6 rounded-lg w-full max-w-4xl mx-auto print:w-full print:p-0 print:rounded-none print:shadow-none">
      <TaxInvoicePrintPage
        receipt={taxInvoiceData.receipt}
        taxInfo={taxInvoiceData.customer}
      />
      <div className="mt-4 flex justify-center gap-4 no-print">
        <button
          onClick={() => {
            window.print();
          }}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          🖨 พิมพ์ใบกำกับภาษี
        </button>
        <button
          onClick={() => setTaxInvoiceData(null)}
          className="bg-gray-400 text-white px-6 py-2 rounded hover:bg-gray-500"
        >
          ❌ ปิด
        </button>
      </div>
    </div>
  </div>
)}



    </div>

  );
};

export default POSSystem;
     