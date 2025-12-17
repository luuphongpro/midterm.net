function showAddModal() {
    $("#SupplierId").val("");
    $("#SupplierName").val("");
    $("#Address").val("");
    $("#Phone").val("");
    $("#Email").val("");
    $(".modal-title").text("Thêm nhà cung cấp");
    new bootstrap.Modal("#supplierModal").show();
}

function editSupplier(id, name, address, phone, email) {
    $("#SupplierId").val(id);
    $("#SupplierName").val(name);
    $("#Address").val(address);
    $("#Phone").val(phone);
    $("#Email").val(email);
    $(".modal-title").text("Sửa nhà cung cấp");
    new bootstrap.Modal("#supplierModal").show();
}

$("#supplierForm").on("submit", async function (e) {
    e.preventDefault();
    const supplier = {
        SupplierId: $("#SupplierId").val() || 0,
        Name: $("#SupplierName").val(),
        Address: $("#Address").val(),
        Phone: $("#Phone").val(),
        Email: $("#Email").val(),
    };
    const res = await fetch("/Supplier/Save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplier),
    });
    if (res.ok) location.reload();
    else alert("Lưu thất bại!");
});

async function deleteSupplier(id) {
    if (confirm("Xóa nhà cung cấp này?")) {
        const res = await fetch(`/Supplier/Delete?id=${id}`, { method: "DELETE" });
        if (res.ok) location.reload();
    }
}