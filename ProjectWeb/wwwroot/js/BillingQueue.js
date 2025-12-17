document.addEventListener("DOMContentLoaded", () => {
    // const orders = [
    //     {
    //         name: "Mike",
    //         table: "04",
    //         type: "Dine In",
    //         time: "10:00 AM",
    //         items: ["Beef Crowich", "Grains Pan Bread", "Cheezy Sourdough", "Sliced Black Forest"],
    //         status: "On Kitchen Hand",
    //         total: 4,
    //     },
    //     {
    //         name: "Billie",
    //         table: "04",
    //         type: "Dine In",
    //         time: "10:00 AM",
    //         items: ["Beef Crowich", "Cereal Cream Donut", "Cheezy Sourdough"],
    //         status: "All Done",
    //         total: 6,
    //     },
    //     {
    //         name: "Richard",
    //         table: "04",
    //         type: "Dine In",
    //         time: "10:00 AM",
    //         items: ["Beef Crowich", "Cereal Cream Donut", "Cheezy Sourdough"],
    //         status: "On Kitchen Hand",
    //         total: 6,
    //     },
    //     {
    //         name: "Sharon",
    //         table: "04",
    //         type: "Dine In",
    //         time: "10:00 AM",
    //         items: ["Beef Crowich", "Cereal Cream Donut", "Cheezy Sourdough"],
    //         status: "On Kitchen Hand",
    //         total: 6,
    //     },
    //     {
    //         name: "Daniel",
    //         table: "08",
    //         type: "Take Away",
    //         time: "10:30 AM",
    //         items: ["Avocado Toast", "Latte"],
    //         status: "All Done",
    //         total: 2,
    //     },
    // ];
    async function loadOrders() {
        const res = await fetch("/Order/Today");
        const orders = await res.json();
        renderOrders(orders);
    }
    loadOrders();
    const container = document.getElementById("trackOrderContainer");
    const btnLeft = document.getElementById("scrollLeft");
    const btnRight = document.getElementById("scrollRight");

    function renderOrders(list) {
        container.innerHTML = list.map(order => `
        <div class="track-card">
            <div class="d-flex justify-content-between align-items-center mb-1">
                <div class="name fw-bold">${order.customerName || "Walk-in Buyer"}</div>
                <span class="status ${order.status === "Completed" ? "done" : "pending"}">
                    ${order.status}
                </span>
            </div>

            <small>${order.time}</small>

            <ul class="mt-2 mb-1 small text-muted">
                ${order.items.slice(0, 3).map(i => `<li>${i}</li>`).join("")}
            </ul>

            <a href="/Order/Detail/${order.id}" class="see-more">View Detail</a>

            <div class="mt-2 small text-muted">
                ${order.totalItems} items · ₫${order.totalAmount.toLocaleString()}
            </div>
        </div>
    `).join("");

        updateScrollButtons();
    }


    function updateScrollButtons() {
        const maxScroll = container.scrollWidth - container.clientWidth;
        const scrollLeft = container.scrollLeft;

        btnLeft.disabled = scrollLeft <= 0;
        btnRight.disabled = scrollLeft >= maxScroll - 5;
    }

    container.addEventListener("scroll", updateScrollButtons);

    btnLeft.addEventListener("click", () => {
        container.scrollBy({ left: -250, behavior: "smooth" });
        setTimeout(updateScrollButtons, 400);
    });

    btnRight.addEventListener("click", () => {
        container.scrollBy({ left: 250, behavior: "smooth" });
        setTimeout(updateScrollButtons, 400);
    });

    document.getElementById("searchOrder").addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase();
        const filtered = orders.filter(
            (o) => o.name.toLowerCase().includes(q) || o.table.toLowerCase().includes(q)
        );
        renderOrders(filtered);
    });

    async function loadPaymentSummary() {
        const res = await fetch("/Order/Report-Today");
        const data = await res.json();

        const map = {
            cash: { count: 0, total: 0 },
            card: { count: 0, total: 0 },
            "bank_transfer": { count: 0, total: 0 },
            "e-wallet": { count: 0, total: 0 }
        };

        data.forEach(x => {
            map[x.method].count = x.count;
            map[x.method].total = x.total;
        });

        document.getElementById("cash-count").innerText = `${map.cash.count} giao dịch`;
        document.getElementById("cash-total").innerText = `${map.cash.total.toLocaleString()} đ`;

        document.getElementById("card-count").innerText = `${map.card.count} giao dịch`;
        document.getElementById("card-total").innerText = `${map.card.total.toLocaleString()} đ`;

        document.getElementById("bank-count").innerText = `${map.bank_transfer.count} giao dịch`;
        document.getElementById("bank-total").innerText = `${map.bank_transfer.total.toLocaleString()} đ`;

        document.getElementById("ewallet-count").innerText = `${map["e-wallet"].count} giao dịch`;
        document.getElementById("ewallet-total").innerText = `${map["e-wallet"].total.toLocaleString()} đ`;

        const total = Object.values(map).reduce((a, b) => a + b.total, 0);
        document.getElementById("total-revenue").innerText = `${total.toLocaleString()} đ`;
    }
    // gọi khi load trang
    loadPaymentSummary();

});
