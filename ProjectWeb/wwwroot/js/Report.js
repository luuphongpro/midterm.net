$(document).ready(() => {
    // --- Set default date = last 7 days ---
    const today = new Date().toISOString().split("T")[0];
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

    $("#startDate").val(lastWeek);
    $("#endDate").val(today);

    // --- Load statistics lần đầu ---
    loadStatistics();

    // --- Apply filter button ---
    $("#btnApplyFilter").click(() => {
        loadStatistics(); // Lấy giá trị startDate & endDate mới trong loadStatistics
    });

    // --- Reset filter button ---
    $("#btnResetFilter").click(() => {
        $("#startDate").val(lastWeek);
        $("#endDate").val(today);
        loadStatistics();
    });
});

// --- Hàm loadStatistics() như trước ---
async function loadStatistics() {
    const start = $("#startDate").val() || null;
    const end = $("#endDate").val() || null;

    const res = await fetch(`/Order/GetStatistics?start=${start}&end=${end}`);
    if (!res.ok) {
        console.error("Failed to load statistics");
        return;
    }

    const stats = await res.json();

    // Hiển thị các KPI
    $("#kpiTotalSales").text(`${stats.totalSalesAmount.toLocaleString()} USD`);
    $("#kpiTotalSalesPercent").text(
        (stats.totalSalesAmountChangePercent >= 0 ? "+" : "") + stats.totalSalesAmountChangePercent + "%"
    );
    setPercentColor("#kpiTotalSalesPercent", stats.totalSalesAmountChangePercent);

    $("#kpiTotalProducts").text(`${stats.totalProductSales} Items`);
    $("#kpiTotalProductsPercent").text(
        (stats.totalProductSalesChangePercent >= 0 ? "+" : "") + stats.totalProductSalesChangePercent + "%"
    );
    setPercentColor("#kpiTotalProductsPercent", stats.totalProductSalesChangePercent);

    $("#kpiTotalCustomers").text(`${stats.totalCustomers} Persons`);
    $("#kpiTotalCustomersPercent").text(
        (stats.totalCustomersChangePercent >= 0 ? "+" : "") + stats.totalCustomersChangePercent + "%"
    );
    setPercentColor("#kpiTotalCustomersPercent", stats.totalCustomersChangePercent);

    $("#kpiProfit").text(`${stats.netProfit.toLocaleString()} USD`);
    $("#kpiProfitPercent").text(
        (stats.netProfitChangePercent >= 0 ? "+" : "") + stats.netProfitChangePercent + "%"
    );
    setPercentColor("#kpiProfitPercent", stats.netProfitChangePercent);
}

// --- Hàm đổi màu phần trăm ---
function setPercentColor(el, val) {
    if (val >= 0) $(el).addClass("text-success").removeClass("text-danger");
    else $(el).addClass("text-danger").removeClass("text-success");
}
