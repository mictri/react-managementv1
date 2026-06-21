import React, { useState, useEffect } from 'react';
import FilterBar from './components/FilterBar';
import KpiCards from './components/KpiCards';
import CoderChart from './components/CoderChart';
import CoderTaskChart from './components/CoderTaskChart';
import TaskTable from './components/TaskTable';

export default function App() {
  const [rawData, setRawData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCoder, setSelectedCoder] = useState('');

  // Hàm trợ giúp tự động tính toán tháng xem dữ liệu theo mốc ngày 10
  const getInitialFilterMonth = () => {
    const today = new Date();
    const day = today.getDate();

    // Nếu chưa đến ngày 10, lùi về 1 tháng trước
    if (day < 10) {
      today.setMonth(today.getMonth() - 1);
    }

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Đảm bảo định dạng 2 chữ số (VD: 06, 07)

    return `${year}-${month}`;
  };

  // Thay thế các dòng useState cũ bằng giá trị chạy tự động:
  const [startMonth, setStartMonth] = useState(getInitialFilterMonth());
  const [endMonth, setEndMonth] = useState(getInitialFilterMonth());

  const resignedCoders = ['Chưa giao', 'LienTTB', 'ThaiKM', 'HieuLT', 'DuyNA', 'PhuTG', 'ThoNM', 'NgocDT', 'HaVK', 'ThanhPD', 'TienHT', 'ToanMT', 'NamTLH', 'ThangCV', 'DungHT', 'UyenLTN', 'KhanhNQ'];

  useEffect(() => {
    window.handleGoogleSheetsData = (data) => {
      if (data && data.length > 0) {
        setRawData(data);
      }
      setLoading(false);
    };

    const YOUR_API_URL = "https://script.google.com/a/macros/foodconnection.vn/s/AKfycbxsNcfHON7V4aJLn7clCKDrdqF0BGVtplnr1SaOiO1dx6O8qWo7eCqO0fxiMblmehl9jQ/exec?callback=handleGoogleSheetsData";
    const script = document.createElement("script");
    script.src = YOUR_API_URL;
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (script) script.remove();
      delete window.handleGoogleSheetsData;
    };
  }, []);

  useEffect(() => {
    if (rawData.length === 0) return;
    let result = [...rawData];

    // 1. Lọc bỏ coder đã nghỉ
    result = result.filter(item => !resignedCoders.includes(item.coder));

    // 2. Lọc theo Dropdown Coder chọn riêng
    if (selectedCoder) {
      result = result.filter(item => item.coder === selectedCoder);
    }

    // 3. LỌC CHÍNH XÁC THEO THÁNG (Rút dữ liệu từ các cột ngày tháng để so khớp khoảng tháng được chọn)
    if (startMonth || endMonth) {
      result = result.filter(item => {
        // Lấy tháng của đơn hàng dựa trên ngày bắt đầu hoặc ngày giao hàng
        const dateStr = item.coderStartDate2 || item.coderStartDate1 || item.deliveryDate;
        if (!dateStr) return false;

        const itemMonth = dateStr.toString().substring(0, 7); // Trả về dạng "YYYY-MM"

        const matchStart = startMonth ? itemMonth >= startMonth : true;
        const matchEnd = endMonth ? itemMonth <= endMonth : true;
        return matchStart && matchEnd;
      });
    }

    setFilteredData(result);
  }, [selectedCoder, startMonth, endMonth, rawData]);

  const activeCoders = [...new Set(rawData.map(item => item.coder))]
    .filter(Boolean)
    .filter(coder => !resignedCoders.includes(coder));

  if (loading) {
    return <div style={{ padding: '50px', textAlign: 'center' }}><h3>Đang đồng bộ dữ liệu...</h3></div>;
  }

  return (
    <div style={{ padding: '30px', backgroundColor: '#f1f5f9', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ color: '#0f172a', marginBottom: '25px' }}>Bảng Quản Trị</h2>

        {/* THANH LỌC THÁNG MỚI */}
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
          <div>
            <label style={{ block: 'margin-bottom 5px', fontSize: '13px', fontWeight: '600' }}>Lọc theo Coder: </label>
            <select value={selectedCoder} onChange={e => setSelectedCoder(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="">Tất cả Coder</option>
              {activeCoders.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: '600' }}>Từ tháng: </label>
            <input type="month" value={startMonth} onChange={e => setStartMonth(e.target.value)} style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: '600' }}>Đến tháng: </label>
            <input type="month" value={endMonth} onChange={e => setEndMonth(e.target.value)} style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
        </div>

        <KpiCards filteredData={filteredData} />
        <CoderChart filteredData={filteredData} uniqueCoders={activeCoders} currentMonthFilter={startMonth} />
        <CoderTaskChart filteredData={filteredData} activeCoders={activeCoders} />
        <TaskTable filteredData={filteredData} />
      </div>
    </div>
  );
}