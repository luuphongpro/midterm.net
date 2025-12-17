function showAddModal() {
    $("#promoId").val("");
    $("#promoCode").val("");
    $("#discountValue").val("");
    $("#minAmount").val("");
    $("#usageLimit").val("");
    $("#status").val("active");
    $("#promotionModal").modal("show");
}

function editPromotion(id) {
    fetch(`/Promotion/GetById?id=${id}`)
        .then(r => r.json())
        .then(p => {
            $("#promoId").val(p.promoId);
            $("#promoCode").val(p.promoCode);
            $("#discountType").val(p.discountType);
            $("#discountValue").val(p.discountValue);
            $("#startDate").val(p.startDate);
            $("#endDate").val(p.endDate);
            $("#minAmount").val(p.minOrderAmount);
            $("#usageLimit").val(p.usageLimit);
            $("#status").val(p.status);
            $("#promotionModal").modal("show");
        });
}

function savePromotion() {
    const data = {
        PromoId: $("#promoId").val() === "" ? 0 : parseInt($("#promoId").val()),
        PromoCode: $("#promoCode").val(),
        DiscountType: $("#discountType").val(),
        DiscountValue: parseFloat($("#discountValue").val()),
        StartDate: $("#startDate").val(),
        EndDate: $("#endDate").val(),
        MinOrderAmount: parseFloat($("#minAmount").val()) || 0,
        UsageLimit: parseInt($("#usageLimit").val()) || null,
        Status: $("#status").val(),
        UsedCount: 0
    };

    const url = data.PromoId === 0 ? "/Promotion/Create" : "/Promotion/Update";

    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    }).then(() => location.reload());
}


function deletePromotion(id) {
    if (!confirm("Xóa khuyến mãi này?")) return;

    fetch(`/Promotion/Delete?id=${id}`, { method: "POST" })
        .then(() => location.reload());
}
$("#btnApplyFilter").on("click", function () {
    const code = $("#filterCode").val();
    const type = $("#filterType").val();
    const url = new URL(window.location.href);
    if (code) url.searchParams.set("code", code);
    else url.searchParams.delete("code");
    if (type) url.searchParams.set("type", type);
    else url.searchParams.delete("type");
    window.location.href = url.toString();
});
$("#btnResetFilter").on("click", function () {
    window.location.href = "/Promotion";
});