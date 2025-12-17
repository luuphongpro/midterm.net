function showAddCustomerModal() {
    $("#CustomerId").val("");
    $("#CustomerName").val("");
    $("#Phone").val("");
    $("#Email").val("");
    $("#Address").val("");

    $(".modal-title").text("Thêm khách hàng");
    new bootstrap.Modal("#customerModal").show();
}

function editCustomer(id, name, phone, email, address) {
    $("#CustomerId").val(id);
    $("#CustomerName").val(name);
    $("#Phone").val(phone);
    $("#Email").val(email);
    $("#Address").val(address);

    $(".modal-title").text("Sửa khách hàng");
    new bootstrap.Modal("#customerModal").show();
}

$("#customerForm").on("submit", async function (e) {
    e.preventDefault();

    const customer = {
        CustomerId: $("#CustomerId").val() || 0,
        Name: $("#CustomerName").val(),
        Phone: $("#Phone").val(),
        Email: $("#Email").val(),
        Address: $("#Address").val()
    };

    const res = await fetch("/Customer/Save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer)
    });

    if (res.ok) location.reload();
    else alert("Lưu khách hàng thất bại!");
});

async function deleteCustomer(id) {
    if (!confirm("Bạn có chắc muốn xóa khách hàng này?")) return;

    const res = await fetch(`/Customer/Delete?id=${id}`, { method: "DELETE" });
    if (res.ok) location.reload();
}
