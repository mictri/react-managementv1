import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

export default function CoderChart({ filteredData, uniqueCoders, currentMonthFilter }) {
    // Lấy tháng đang lọc từ bộ lọc (Ví dụ: "2026-06")
    const targetMonthStr = currentMonthFilter || '2026-06';

    const validStatuses = ['check(qc)', 'work:done', '完了', 'up:done', 'check(qc):done'];

    // Mảng lưu trữ danh sách các lỗi dữ liệu để hiển thị dưới biểu đồ
    const dataErrors = [];

    // Hàm chuyển đổi các kiểu ngày về chuỗi "YYYY-MM" để so sánh
    const getYearMonthStr = (dateStr) => {
        if (!dateStr) return "";
        return dateStr.toString().replace(/\//g, '-').substring(0, 7).trim();
    };

    const chartData = uniqueCoders.map(coderName => {
        let totalStandard = 0;
        let totalActual = 0;

        // Lọc tác vụ của từng coder
        const coderTasks = filteredData.filter(item => item.coder === coderName);

        coderTasks.forEach(task => {
            const statusStr = task.status ? task.status.toString().trim().toLowerCase() : "";
            const isValidStatus = validStatuses.includes(statusStr) ||
                statusStr.includes('done') ||
                statusStr.includes('完了') ||
                statusStr.includes('qc');
            if (!isValidStatus) return;

            // Trích xuất tháng của các mốc thời gian
            const monthU = getYearMonthStr(task.coderEndDate1);       // Tháng kết thúc đợt 1 (Cột U)
            const monthAD = getYearMonthStr(task.coderStartDate2);    // Tháng bắt đầu đợt 2 (Cột AD)
            const delivStr = getYearMonthStr(task.deliveryDate);      // Tháng giao hàng (Cột J)

            // --- YÊU CẦU 1: KIỂM TRA ĐỒNG THỜI S, U VÀ Y ---
            if (!task.coderStartDate1 || !task.coderEndDate1) {
                dataErrors.push(`Coder [${coderName}] - Đơn [${task.orderName || 'N/A'}]: Trống START DATE (S) hoặc FINISHED DATE (U).`);
            } else if (task.month1Hours === undefined || task.month1Hours === null || task.month1Hours === "") {
                dataErrors.push(`Coder [${coderName}] - Đơn [${task.orderName || 'N/A'}]: Chưa nhập dữ liệu CODER DUR(h) (Y).`);
            }

            // Xác định các biến số giờ thô
            const stdH = Number(task.totalHoursOrder) || 0; // Cột H
            const durY = Number(task.month1Hours) || 0;      // Cột Y
            const durAH = Number(task.month2Hours) || 0;    // Cột AH

            // --- YÊU CẦU 2 & 3: KIỂM TRA ĐƠN VẮT THÁNG (Cột U thuộc tháng trước, ví dụ Tháng 5) ---
            const isUInPreviousMonth = (monthU !== "" && monthU < targetMonthStr);

            if (isUInPreviousMonth) {
                // Yêu cầu 2: Kiểm tra trống cột AD, AE và cột AH
                if (!task.coderStartDate2 || !task.coderEndDate2) {
                    dataErrors.push(`Coder [${coderName}] - Đơn [${task.orderName || 'N/A'}]: Trống START DATE NEXT MONTH (AD) hoặc FINISHED DATE NEXT MONTH (AE).`);
                } else if (task.month2Hours === undefined || task.month2Hours === null || task.month2Hours === "") {
                    dataErrors.push(`Coder [${coderName}] - Đơn [${task.orderName || 'N/A'}]: Chưa nhập dữ liệu CODER REAL DUR(h) (NEXT MONTH) (AH).`);
                }

                // Yêu cầu 3 (vế 2): Nếu có thông tin tháng tiếp theo (AD) trùng với tháng đang lọc (Tháng 6)
                if (monthAD === targetMonthStr) {
                    totalStandard += Math.max(0, stdH - durY); // Tiêu chuẩn = H - Y
                    totalActual += durAH;                     // Thực tế = AH
                }
                // Yêu cầu 3 (vế 1): Nếu cột U thuộc tháng 5, và bộ lọc đang xem là tháng 6 -> Bỏ qua không cộng dồn.
                return;
            }

            // --- YÊU CẦU 4: NẾU CỘT U THUỘC CHÍNH THÁNG ĐANG LỌC (Ví dụ Tháng 6) ---
            if (monthU === targetMonthStr) {
                // Nếu là đơn vắt từ tháng này sang tháng sau (có khai báo AD)
                if (task.coderStartDate2) {
                    totalStandard += durY; // Tháng đầu chốt bao nhiêu tính bấy nhiêu chuẩn
                    totalActual += durY;   // Thực tế lấy ở cột Y
                } else {
                    // Đơn hàng bình thường nằm trọn trong tháng
                    totalStandard += stdH;
                    totalActual += durY;
                }
            }
            // Trường hợp dự phòng nếu không nhập U nhưng có ngày giao hàng trùng tháng lọc
            else if (delivStr === targetMonthStr && !task.coderEndDate1) {
                totalStandard += stdH;
                totalActual += durY ? durY : (Number(task.totalHoursCoder) || 0);
            }
        });

        return {
            name: coderName,
            "Công số tiêu chuẩn (H)": Math.round(totalStandard * 10) / 10,
            "Công số thực tế": Math.round(totalActual * 10) / 10
        };
    })
        .filter(item => item["Công số tiêu chuẩn (H)"] > 0 || item["Công số thực tế"] > 0);

    // Hàm đổi màu chữ "Công số thực tế" thành màu xanh lá trong bảng chú thích (Legend)
    const renderLegendText = (value) => {
        if (value === "Công số thực tế") {
            return <span style={{ color: '#10b981', fontWeight: '700', marginLeft: '5px' }}>{value}</span>;
        }
        return <span style={{ color: '#475569', fontWeight: '500' }}>{value}</span>;
    };

    return (
        <div style={{ marginBottom: '25px' }}>
            {/* KHU VỰC BIỂU ĐỒ */}
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', height: '420px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Thống Kê Công Số (Tháng xem dữ liệu: {targetMonthStr})</h3>

                <ResponsiveContainer width="100%" height="90%">
                    <BarChart data={chartData} margin={{ top: 15, right: 10, left: -10, bottom: 15 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                            dataKey="name"
                            tick={{ fill: '#475569', fontWeight: '600', fontSize: 10 }}
                            interval={0}
                            angle={-25}
                            textAnchor="end"
                            height={50}
                        />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(value, name) => [`${value} giờ`, name]} />

                        <Legend formatter={renderLegendText} wrapperStyle={{ paddingTop: 10 }} />

                        {/* Đưa Công số thực tế xuống sau để hiển thị bên PHẢI */}
                        <Bar dataKey="Công số thực tế" fill="#10b981" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => {
                                const isOvertime = entry["Công số thực tế"] > entry["Công số tiêu chuẩn (H)"];
                                return <Cell key={`cell-${index}`} fill={isOvertime ? '#f97316' : '#10b981'} />;
                            })}
                        </Bar>
                        {/* THAY ĐỔI VỊ TRÍ: Đưa Công số tiêu chuẩn (H) lên trước để nằm bên TRÁI */}
                        <Bar dataKey="Công số tiêu chuẩn (H)" fill="#3b82f6" radius={[4, 4, 0, 0]} />


                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* --- YÊU CẦU 5: NỘI DUNG THÔNG BÁO DÒNG GHI CHÚ BÁO LỖI DƯỚI CHART --- */}
            {dataErrors.length > 0 && (
                <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#fff1f2', borderRadius: '8px', border: '1px solid #fecdd3' }}>
                    <h4 style={{ margin: '0 0 8px 0', color: '#e11d48', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        ⚠️ Phát hiện dòng thiếu dữ liệu trên Google Sheets ({targetMonthStr}):
                    </h4>
                    <div style={{ maxHeight: '120px', overflowY: 'auto', fontSize: '12px', color: '#9f1239', lineHeight: '1.6' }}>
                        {/* Loại bỏ trùng lặp thông báo lỗi nếu có */}
                        {[...new Set(dataErrors)].map((errorMsg, idx) => (
                            <div key={idx} style={{ marginBottom: '4px' }}>
                                • {errorMsg}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}