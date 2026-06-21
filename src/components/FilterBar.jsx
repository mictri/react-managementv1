import React from 'react';

export default function FilterBar({
    uniqueCoders, selectedCoder, setSelectedCoder,
    startDate, setStartDate, endDate, setEndDate
}) {
    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '25px', background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>Lọc theo Coder</label>
                <select
                    value={selectedCoder}
                    onChange={e => setSelectedCoder(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                >
                    <option value="">Tất cả</option>
                    {uniqueCoders.map(coder => <option key={coder} value={coder}>{coder}</option>)}
                </select>
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>Từ ngày (Giao hàng)</label>
                <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
            </div>

            <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#475569' }}>Đến ngày (Giao hàng)</label>
                <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    style={{ padding: '9px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
                />
            </div>
        </div>
    );
}