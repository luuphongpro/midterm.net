document.addEventListener("DOMContentLoaded", () => {
    loadProducts();

    document.getElementById("btnApplyFilter").addEventListener("click", applyFilter);
    document.getElementById("btnResetFilter").addEventListener("click", resetFilter);
    document.getElementById("searchBox").addEventListener("input", debounce(loadProducts, 500));

    loadCategoriesAndSuppliers();
});

// Debounce để tránh spam request
function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

async function loadProducts() {
    const search = document.getElementById("searchBox").value || "";
    const start = document.getElementById("startDate").value || "";
    const end = document.getElementById("endDate").value || "";

    const res = await fetch(`/Product/GetProducts?search=${search}&start=${start}&end=${end}`);
    const products = await res.json();

    const tbody = document.getElementById("productTableBody");
    tbody.innerHTML = "";

    products.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.productId}</td>
                <td>${p.productName}</td>
                <td>${p.categoryName || ""}</td>
                <td>${p.supplierName || ""}</td>
                <td>${p.price.toLocaleString()} ₫</td>
                <td>${p.unit || ""}</td>
                <td>${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-warning" onclick="editProduct(${p.productId})">Sửa</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.productId})">Xóa</button>
                </td>
            </tr>
        `;
    });
}

function applyFilter() {
    loadProducts();
}

function resetFilter() {
    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";
    loadProducts();
}

async function showAddModal() {
    document.getElementById("productForm").reset();
    document.getElementById("ProductId").value = "";
    document.querySelector(".modal-title").innerText = "Thêm sản phẩm";
    new bootstrap.Modal("#productModal").show();
}

async function editProduct(id) {
    const res = await fetch(`/Product/GetById/${id}`);
    const p = await res.json();

    document.getElementById("ProductId").value = p.productId;
    document.getElementById("ProductName").value = p.productName;
    document.getElementById("Price").value = p.price;
    document.getElementById("Unit").value = p.unit || "";
    document.getElementById("CategoryId").value = p.categoryId || "";
    document.getElementById("SupplierId").value = p.supplierId || "";
    document.getElementById("Barcode").value = p.barcode || "";
    document.getElementById("ImageURL").value = p.imageURL || "";

    document.querySelector(".modal-title").innerText = "Sửa sản phẩm";
    new bootstrap.Modal("#productModal").show();
}

document.getElementById("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const product = {
        ProductId: +document.getElementById("ProductId").value || 0,
        ProductName: document.getElementById("ProductName").value,
        Price: parseFloat(document.getElementById("Price").value),
        Unit: document.getElementById("Unit").value,
        CategoryId: +document.getElementById("CategoryId").value || null,
        SupplierId: +document.getElementById("SupplierId").value || null,
        Barcode: document.getElementById("Barcode").value,
        ImageURL: document.getElementById("ImageURL").value
    };

    const res = await fetch("/Product/Save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });

    if (res.ok) {
        bootstrap.Modal.getInstance(document.getElementById("productModal")).hide();
        loadProducts();
    } else {
        alert("Lưu sản phẩm thất bại!");
    }
});

async function deleteProduct(id) {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    const res = await fetch(`/Product/Delete/${id}`, { method: "DELETE" });
    if (res.ok) loadProducts();
}

async function loadCategoriesAndSuppliers() {
    const [catRes, supRes] = await Promise.all([
        fetch("api/categories"), fetch("api/suppliers")
    ]);
    const [cats, sups] = await Promise.all([catRes.json(), supRes.json()]);

    const catSel = document.getElementById("CategoryId");
    const supSel = document.getElementById("SupplierId");

    cats.forEach(c => catSel.innerHTML += `<option value="${c.categoryId}">${c.categoryName}</option>`);
    sups.forEach(s => supSel.innerHTML += `<option value="${s.supplierId}">${s.name}</option>`);
}
