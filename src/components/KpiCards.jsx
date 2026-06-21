import React from 'react';

export default function KpiCards({ filteredData }) {
    const totalTasks = filteredData.length;
    const completedTasks = filteredData.filter(item => item.status === '完了').length;

    // Tính tổng số giờ làm việc của Coder (Cột BU từ API)
    const totalHours = filteredData.reduce((sum, item) => sum + (Number(item.totalHoursCoder) || 0), 0);

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '25px', justifyContent: 'center' }}>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderLeft: '5px solid #3b82f6' }}>
                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Tổng số đơn hàng</p>
                <h3 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#1e293b' }}>{totalTasks.toLocaleString()}</h3>
            </div>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderLeft: '5px solid #10b981' }}>
                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Đơn hàng đã hoàn thành (完了)</p>
                <h3 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#10b981' }}>{completedTasks.toLocaleString()}</h3>
            </div>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderLeft: '5px solid #f59e0b' }}>
                <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>Tổng số giờ Coder làm</p>
                <h3 style={{ fontSize: '28px', margin: '5px 0 0 0', color: '#f59e0b' }}>{totalHours.toFixed(1)}h</h3>
            </div>
        </div>
    );
}