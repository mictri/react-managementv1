import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function CoderTaskChart({ filteredData, activeCoders }) {
    const today = new Date();

    // 1. Quét toàn bộ danh sách Coder
    const chartData = activeCoders.map(coderName => {
        const activeTasks = filteredData.filter(item =>
            item.coder === coderName &&
            (item.status === 'working' || item.status === 'đang làm việc')
        );

        // TRƯỜNG HỢP 1: Coder không có dự án đang chạy -> Thanh rỗng
        if (activeTasks.length === 0) {
            return {
                coderName: coderName,
                projectName: 'đang đợi dự án mới',
                progress: 0,
                color: 'transparent',
                displayLabel: 'đang đợi dự án mới',
                labelColor: '#94a3b8' // Chữ màu xám nhạt cho người trống task
            };
        }

        const latestTask = activeTasks.sort((a, b) => new Date(b.coderStartDate1) - new Date(a.coderStartDate1))[0];

        // TRƯỜNG HỢP 2: LỖI THIẾU NGÀY -> Đẩy full thanh 100%, đổi nền xám đậm
        if (!latestTask.coderStartDate1 || !latestTask.deliveryDate) {
            return {
                coderName: coderName,
                projectName: latestTask.orderName,
                progress: 100,
                color: '#64748b', // YÊU CẦU 2: Mã màu xám đậm (Slate-600) cho thanh bị lỗi
                displayLabel: `${latestTask.orderName} | Chưa nhập ngày`,
                labelColor: '#868800ff' // Chữ trắng trên nền xám đậm cho dễ đọc
            };
        }

        const start = new Date(latestTask.coderStartDate1);
        const delivery = new Date(latestTask.deliveryDate);

        const totalDuration = (delivery - start) / (1000 * 60 * 60 * 24);
        const timeElapsed = (today - start) / (1000 * 60 * 60 * 24);

        let progressPercent = 0;
        if (totalDuration > 0) {
            progressPercent = Math.min(100, Math.max(0, Math.round((timeElapsed / totalDuration) * 100)));
        }

        // Phân cấp màu sắc thanh tiến độ
        let barColor = '#3b82f6'; // 1-30%
        if (progressPercent > 30 && progressPercent <= 60) {
            barColor = '#10b981'; // 31-60%
        } else if (progressPercent > 60 && progressPercent <= 90) {
            barColor = '#f59e0b'; // 61-90%
        } else if (progressPercent > 90) {
            barColor = '#ef4444'; // 91-100%
        }

        return {
            coderName: coderName,
            projectName: latestTask.orderName,
            progress: progressPercent === 0 ? 3 : progressPercent, // Giữ min 3% để thanh không biến mất
            color: barColor,
            // YÊU CẦU 1: Chuỗi thông tin hiển thị sát bên phải thanh màu
            displayLabel: `${latestTask.orderName} (${progressPercent}%) - Hạn: ${latestTask.deliveryDate}`,
            labelColor: '#eab308' // YÊU CẦU 1: Mã màu vàng đậm (Yellow-500) cực kỳ nổi bật
        };
    });

    return (
        <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '25px', height: `${Math.max(400, chartData.length * 45)}px`, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 5px 0', color: '#1e293b' }}>Tiến Độ Dự Án</h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>Dữ liệu được tính: từ ngày đơn hàng về cho tới ngày giao hàng.</p>

            <ResponsiveContainer width="100%" height="92%">
                {/* Nới biên phải rộng ra (right: 320) để chữ dài đứng sau thanh không bị tràn lề màn hình */}
                <BarChart data={chartData} layout="vertical" margin={{ left: 30, right: 320, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tickFormatter={(val) => `${val}%`} stroke="#94a3b8" />
                    <YAxis dataKey="coderName" type="category" stroke="#475569" tick={{ fontSize: 13, fontWeight: '600' }} />

                    <Tooltip formatter={(value, name, props) => [`${value}%`, `Dự án: ${props.payload.projectName}`]} />

                    <Bar dataKey="progress" barSize={22} radius={[4, 4, 4, 4]} background={{ fill: '#f8fafc', radius: 4 }}>
                        {chartData.map((entry, index) => (
                            <Cell
                                key={`cell-${index}`}
                                fill={entry.color}
                                stroke={entry.color === 'transparent' ? '#cbd5e1' : 'none'}
                                strokeDasharray={entry.color === 'transparent' ? '3 3' : 'none'}
                            />
                        ))}

                        {/* ĐIỀU CHỈNH QUAN TRỌNG: Đổi về position="right" để chữ đứng ngay sau thanh và lấy màu động */}
                        <LabelList
                            dataKey="displayLabel"
                            position="right"
                            offset={12}
                            content={(props) => {
                                const { x, y, width, value, index } = props;
                                const item = chartData[index];
                                if (!item) return null;

                                return (
                                    <text
                                        x={x + width + 10}
                                        y={y + 15}
                                        fill={item.labelColor}
                                        fontSize={12}
                                        fontWeight="600"
                                        style={{ fontFamily: 'sans-serif' }}
                                    >
                                        {value}
                                    </text>
                                );
                            }}
                        />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}