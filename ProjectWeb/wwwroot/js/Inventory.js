$(document).ready(async function () {
    const catRes = await fetch("/api/lookup/categories");
    const categories = await catRes.json();
    const $catSelect = $("#filterCategory");
    $catSelect.html('<option value="">All Categories</option>');
    categories.forEach(c => {
        $catSelect.append(`<option value="${c.categoryId}">${c.categoryName}</option>`);
    });

    // 🟢 Gọi API lấy nhà cung cấp
    const supRes = await fetch("/api/lookup/suppliers");
    const suppliers = await supRes.json();
    const $supSelect = $("#filterSupplier");
    $supSelect.html('<option value="">All Suppliers</option>');
    suppliers.forEach(s => {
        $supSelect.append(`<option value="${s.supplierId}">${s.name}</option>`);
    });

    // 🟢 Nút Apply và Reset
    $("#btnApplyFilter").click(function () {
        loadProducts(); // gọi hàm lọc sản phẩm
    });

    $("#btnResetFilter").click(function () {
        $("#filterSearch").val("");
        $("#filterCategory").val("");
        $("#filterSupplier").val("");
        loadProducts();
    });
    loadProducts();

    // Mở modal thêm sản phẩm
    $("#btnAddProduct").click(() => {
        const $catSelect = $("#categoryIdAdd");
        $catSelect.html('<option value="0">All Categories</option>');
        categories.forEach(c => {
            $catSelect.append(`<option value="${c.categoryId}">${c.categoryName}</option>`);
        });
        const $supSelect = $("#supplierIdAdd");
        $supSelect.html('<option value="0">All Suppliers</option>');
        suppliers.forEach(s => {
            $supSelect.append(`<option value="${s.supplierId}">${s.name}</option>`);
        });
        $("#productForm")[0].reset();
        $("#productId").val("");
        $(".modal-title").text("Add Product");
        $("#productModal").modal("show");
    });

    // Lưu sản phẩm (thêm hoặc sửa)
    $("#productForm").on("submit", async function (e) {
        e.preventDefault();
        $("#productModal #formAlert").addClass("d-none");

        const showFormError = (message) => {
            $("#productModal #formAlert").text(message).removeClass("d-none");
        };

        const product = {
            productId: $("#productId").val(),
            productName: $("#productName").val(),
            barcode: $("#barcode").val(),
            price: parseFloat($("#price").val()),
            unit: $("#unit").val(),
            categoryId: $("#categoryIdAdd").val(),
            supplierId: $("#supplierIdAdd").val(),
            imageURL: $("#imageURL").val(),
        };

        if (product.price < 0 || isNaN(product.price)) {
            showFormError("Vui lòng nhập giá tiền hợp lệ.");
            return;
        }
        if (product.supplierId == "0" || product.categoryId == "0") {
            showFormError("Vui lòng chọn nhà cung cấp và danh mục.");
            return;
        }

        const res = await fetch("/Product/Save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product),
        });

        if (res.ok) {
            $("#productModal").modal("hide");
            showSuccessModal("Thêm sản phẩm thành công!", "Thông tin sản phẩm đã được lưu lại.");
            loadProducts();
        } else {
            alert("Save failed!");
            console.error("Save product error:", await res.text());
        }
    });

    // Lọc dữ liệu
    $("#btnApplyFilter").click(() => loadProducts());
    $("#btnResetFilter").click(() => {
        $("#filterSearch").val("");
        $("#filterCategory").val("");
        $("#filterSupplier").val("");
        loadProducts();
    });

});

// Load danh sách sản phẩm
async function loadProducts() {
    const search = $("#filterSearch").val();
    const category = $("#filterCategory").val();
    const supplier = $("#filterSupplier").val();

    const res = await fetch(`/Product/GetProducts?search=${search}&category=${category}&supplier=${supplier}`);
    if (!res.ok) return console.error("Failed to load products");

    const products = await res.json();
    renderTable(products);
}

function renderTable(list) {
    const tbody = $("#productTableBody");
    tbody.empty();

    if (!list.length) {
        tbody.html(`<tr><td colspan="9" class="text-center text-muted">No products found</td></tr>`);
        return;
    }

    list.forEach((p, i) => {
        tbody.append(`
            <tr>
                <td>${i + 1}</td>
                <td><img src="${p.imageURL || '/images/no-image.png'}" width="60" class="rounded"></td>
                <td>${p.productName}</td>
                <td>${p.barcode || '-'}</td>
                <td>${p?.category?.categoryName || '-'}</td>
                <td>${p?.supplier?.name || '-'}</td>
                <td class="text-end">${p.price.toLocaleString()}</td>
                <td>${p.unit || '-'}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-warning me-1" onclick="editProduct(${p.productId})"><i class="fa fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.productId})"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `);
    });
}
async function editProduct(id) {
    const res = await fetch(`/Product/GetById/${id}`);
    const catRes = await fetch("/api/lookup/categories");
    const categories = await catRes.json();
    const $catSelect = $("#categoryIdEdit");
    $catSelect.html('<option value="">All Categories</option>');
    categories.forEach(c => {
        $catSelect.append(`<option value="${c.categoryId}">${c.categoryName}</option>`);
    });

    // 🟢 Gọi API lấy nhà cung cấp
    const supRes = await fetch("/api/lookup/suppliers");
    const suppliers = await supRes.json();
    const $supSelect = $("#supplierIdEdit");
    $supSelect.html('<option value="">All Suppliers</option>');
    suppliers.forEach(s => {
        $supSelect.append(`<option value="${s.supplierId}">${s.name}</option>`);
    });
    if (!res.ok) return alert("Failed to fetch product data");

    const p = await res.json();

    // ✅ Hiển thị dữ liệu vào form modal
    $("#productIdEdit").val(p.productId);
    $("#productNameEdit").val(p.productName);
    $("#barcodeEdit").val(p.barcode);
    $("#priceEdit").val(p.price);
    $("#unitEdit").val(p.unit);
    $("#categoryIdEdit").val(p.categoryId);
    $("#supplierIdEdit").val(p.supplierId);
    $("#imageURLEdit").val(p.imageURL);

    $("#productModalEdit").modal("show");
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    const res = await fetch(`/Product/Delete/${id}`, { method: "DELETE" });
    if (res.ok) {
        alert("Product deleted successfully!");
        loadProducts();
    } else {
        alert("Failed to delete product.");
    }
}
$("#btnSaveProduct").on("click", async () => {
    const product = {
        productId: $("#productIdEdit").val() || 0,
        productName: $("#productNameEdit").val(),
        barcode: $("#barcodeEdit").val(),
        price: parseFloat($("#priceEdit").val() || 0),
        unit: $("#unitEdit").val(),
        imageURL: $("#imageURLEdit").val(),
        categoryId: $("#categoryIdEdit").val(),
        supplierId: $("#supplierIdEdit").val()
    };

    const res = await fetch("/Product/Save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });

    if (res.ok) {
        $("#productModalEdit").modal("hide");
        showSuccessModal();
        loadProducts();
    } else {
        alert("Failed to save product");
        console.error("Save product error:", await res.text());
    }
});
function showSuccessModal(title = "Cập nhật sản phẩm thành công!", message = "Thông tin sản phẩm đã được lưu lại.") {
    const modal = new bootstrap.Modal(document.getElementById("editSuccessModal"));
    modal.show();
    $("#title_modal_notification").text(title);
    $("#message_modal_notification").text(message);
}

