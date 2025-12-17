document.addEventListener("DOMContentLoaded", () => {
    const searchBtn = document.getElementById("searchBtn");

    if (searchBtn) {
        searchBtn.addEventListener("click", () => {
            const startDate = document.getElementById("startDate").value;
            const endDate = document.getElementById("endDate").value;
            const startTime = document.getElementById("startTime").value;
            const endTime = document.getElementById("endTime").value;

            console.log(`Searching from ${startDate} ${startTime} to ${endDate} ${endTime}`);
            // TODO: Thêm logic lọc dữ liệu thật ở đây
        });
    }
});
function formatMoney(v) {
    return Number(v).toLocaleString("vi-VN") + " ₫";
}

async function loadOrders() {
    const start = document.getElementById("startDate").value || null;
    const end = document.getElementById("endDate").value || null;

    const url = `/Order/GetOrders?start=${start}&end=${end}`;

    const res = await fetch(url);
    if (!res.ok) {
        console.error("Failed to fetch orders");
        return;
    }

    const orders = await res.json();
    renderTable(orders);
}

// Apply Filter
$("#btnApplyFilter").on("click", function () {
    loadOrders();
});
loadOrders();
// Reset Filter
$("#btnResetFilter").on("click", function () {
    $("#startDate").val("");
    $("#endDate").val("");
    $("#filterSearch").val(""); // nếu có ô search thì reset luôn
    loadOrders();
});
function renderTable(orders) {
    const tbody = document.getElementById("orderTableBody");
    tbody.innerHTML = "";

    if (!orders.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-3">No orders found</td>
            </tr>`;
        return;
    }

    orders.forEach((o, idx) => {
        tbody.innerHTML += `
        <tr>
            <td>${idx + 1}</td>
            <td>${new Date(o.orderDate).toLocaleString()}</td>
            <td>${o.customer?.name ?? "Guest"}</td>
            <td><span class="status badge-status ${o.status ? "paid" : "unpaid"}">${o.status}</span></td>
            <td>${o.totalAmount} USD</td>
            <td><span class="">${getPaymentMethodName(o.payments[0].paymentMethod)}</span></td>
            <td><a href="/Order/Detail/${o.orderId}" class="text-primary text-decoration-none">Detail</a></td>
        </tr>
        `;
    });
}
function getPaymentMethodName(method) {
    switch (method) {
        case 'cash':
            return 'Tiền mặt';
        case 'card':
            return 'Thẻ';
        case 'bank_transfer':
            return 'Chuyển khoản';
        case 'e-wallet':
            return 'Ví điện tử';
        default:
            return method; // fallback
    }
}

document.getElementById("searchBtn").addEventListener("click", loadOrders);

// Load on first page open
loadOrders();


