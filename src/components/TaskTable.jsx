import React, { useState } from 'react';

export default function TaskTable({ filteredData }) {
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 50;

    // SẮP XẾP: Dự án có ngày giao hàng mới nhất (gần ngày hiện tại nhất) lên đầu
    const sortedData = [...filteredData].sort((a, b) => {
        if (!a.deliveryDate) return 1;
        if (!b.deliveryDate) return -1;
        return new Date(b.deliveryDate) - new Date(a.deliveryDate);
    });

    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = sortedData.slice(indexOfFirstRow, indexOfLastRow);
    const totalPages = Math.ceil(sortedData.length / rowsPerPage);

    return (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Danh Sách Dự Án (Mới nhất xếp trước)</h3>

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            <th style={{ padding: '12px', color: '#64748b' }}>NO.</th>
                            <th style={{ padding: '12px', color: '#64748b' }}>Tên Dự Án</th>
                            <th style={{ padding: '12px', color: '#64748b' }}>Ngày Giao Hàng</th>
                            <th style={{ padding: '12px', color: '#64748b' }}>Tổng Giờ</th>
                            <th style={{ padding: '12px', color: '#64748b' }}>Trạng Thái</th>
                            <th style={{ padding: '12px', color: '#64748b' }}>Coder</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRows.map((item, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '12px', fontWeight: '500' }}>{item.no}</td>
                                <td style={{ padding: '12px' }}>{item.orderName}</td>
                                <td style={{ padding: '12px', fontWeight: '600', color: '#334155' }}>
                                    {item.deliveryDate || "---"}
                                </td>
                                <td style={{ padding: '12px' }}>{item.totalHoursCoder}h</td>
                                <td style={{ padding: '12px' }}>
                                    <span style={{
                                        padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600',
                                        backgroundColor: item.status === '完了' ? '#dcfce7' : '#fee2e2',
                                        color: item.status === '完了' ? '#15803d' : '#b91c1c'
                                    }}>
                                        {item.status || "N/A"}
                                    </span>
                                </td>
                                <td style={{ padding: '12px', color: '#0f172a', fontWeight: '500' }}>{item.coder}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* THANH PHÂN TRANG */}
            {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '20px' }}>
                    <button
                        disabled={currentPage === 1}
                        onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ behavior: 'smooth' }); }}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                    >
                        Trước
                    </button>
                    <span style={{ color: '#475569', fontSize: '14px' }}>Trang {currentPage} / {totalPages}</span>
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ behavior: 'smooth' }); }}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
                    >
                        Sau
                    </button>
                </div>
            )}
        </div>
    );
}