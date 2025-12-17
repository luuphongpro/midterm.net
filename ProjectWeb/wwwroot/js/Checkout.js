var CART = JSON.parse(sessionStorage.getItem("CART")) || [];
document.addEventListener("DOMContentLoaded", () => {

    renderOrderItems();

    // 🎯 Xử lý nút back (cancel)
    const backBtn = document.getElementById("headerBackBtn");
    if (backBtn) {
        backBtn.addEventListener("click", showCancelConfirm);
    }

    updateHeaderButton();

    $(".payment-option").on("click", function () {
        $(".payment-option").removeClass("active");
        $(this).addClass("active");
        const val = $(this).data("value");
        $("#selectedPayment").val(val);
        console.log("Selected payment:", val);
    });
    $("#confirmPayment").on("click", function (e) {
        console.log("Submit payment:", $("#selectedPayment").val());
    });

});

// 🧮 Hiển thị danh sách đơn hàng
function renderOrderItems() {
    const container = document.getElementById("order-list");
    if (!container) return;

    if (!CART.length) {
        container.innerHTML = `<p class="text-muted">No item selected</p>`;
        return;
    }

    container.innerHTML = CART.map(item => `
    <div class="d-flex align-items-center justify-content-between border-bottom py-2">
      <div class="d-flex align-items-center">
        <img src="${item.ImageURL}" alt="${item.ProductName}" class="rounded me-3" width="56" height="56">
        <div>
          <div class="fw-semibold">${item.ProductName}</div>
        </div>
      </div>
      <div class="text-end">
        <div class="small text-muted">x${item.qty}</div>
        <div class="fw-semibold">${item.Price} đ</div>
      </div>
    </div>
  `).join("");

    document.getElementById("subtotal").textContent = getSubtotal().toFixed(2) + " đ";
}
function getSubtotal() {
    return CART.reduce((sum, item) => sum + item.Price * item.qty, 0);
}

// 💬 Xác nhận hủy giao dịch
function showCancelConfirm() {
    const overlay = document.getElementById("cancelConfirm");
    if (!overlay) return;
    overlay.classList.remove("d-none");

    const yesBtn = document.getElementById("confirmYes");
    const noBtn = document.getElementById("confirmNo");

    yesBtn.onclick = () => {
        overlay.classList.add("d-none");
        window.location.href = "/CheckoutStatus?status=failed";
    };
    noBtn.onclick = () => overlay.classList.add("d-none");
}

function updateHeaderButton() {
    const headerMenuBtn = document.getElementById("headerMenuBtn");
    if (!headerMenuBtn) return;

    const currentPage = window.location.pathname.toLowerCase();

    // nếu URL có /checkout (hoặc /payment/checkout)
    if (currentPage.includes("/checkout")) {
        headerMenuBtn.id = "headerBackBtn";
        headerMenuBtn.innerHTML = `<i class="fa fa-arrow-left"></i>`;
        headerMenuBtn.removeAttribute("data-bs-toggle");
        headerMenuBtn.removeAttribute("data-bs-target");
        headerMenuBtn.onclick = showCancelConfirm;
    } else {
        headerMenuBtn.id = "headerMenuBtn";
        headerMenuBtn.innerHTML = `<i class="fa fa-bars"></i>`;
        headerMenuBtn.setAttribute("data-bs-toggle", "offcanvas");
        headerMenuBtn.setAttribute("data-bs-target", "#menuSidebar");
        headerMenuBtn.onclick = null;
    }
}
$("#chooseCustomerBtn").click(() => {
    $("#customerModal").modal("show");

});

// Tìm khách
$("#searchCustomerBtn").click(async () => {
    const keyword = $("#customerSearch").val();

    const res = await fetch(`/Customer/Search?keyword=${keyword}`);
    const data = await res.json();

    let html = "";
    data.forEach(c => {
        html += `
        <tr>
            <td>${c.name}</td>
            <td>${c.phone}</td>
            <td><button class="btn btn-sm btn-primary" onclick="selectCustomer(${c.id}, '${c.name}')">Chọn</button></td>
        </tr>`;
    });

    $("#customerList").html(html);
});

// Chọn khách
function selectCustomer(id, name) {
    $("#customerId").val(id);
    $("#customerNameView").text(name);
    $("#customerModal").modal("hide");
    checkCustomerSelected();
}

// Tạo khách mới
$("#createCustomerBtn").click(async () => {
    const name = $("#newCustomerName").val();
    const phone = $("#newCustomerPhone").val();

    const res = await fetch("/Customer/Create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone })
    });

    const data = await res.json();

    selectCustomer(data.id, data.name);
});
// Khi nhan Confirm payment
$("#confirmPayment").on("click", async function (e) {
    e.preventDefault();

    if (CART.length === 0) {
        alert("Giỏ hàng trống!");
        return;
    }

    const order = {
        customerId: $("#customerId").val(),
        paymentMethod: $("#selectedPayment").val(),
        items: CART.map(p => ({
            productId: p.ProductId,
            quantity: p.qty,
            price: p.Price
        })),
        promoCode: $("#promoCode").val() || null
    };

    let res = await fetch("/Order/Create", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(order)
    });

    if (!res.ok) {
        alert("Tạo đơn hàng thất bại!");
        return;
    }

    let data = await res.json();
    alert("✅ Đặt hàng thành công, Order ID: " + data.orderId);

    sessionStorage.removeItem("CART");
    window.location.href = "/Home";
});
function checkCustomerSelected() {
    const customerId = parseInt($("#customerId").val());
    console.log("Customer ID:", customerId);
    if (customerId > 0) {
        $("#confirmPayment").prop("disabled", false);
    } else {
        $("#confirmPayment").prop("disabled", true);
    }
}

// Gọi khi load page
$(document).ready(function () {
    checkCustomerSelected();
});
let discountValue = 0;

$("#applyPromo").on("click", function () {
    const code = $("#promoCode").val().trim();
    const subtotal = getSubtotal(); // hàm bạn đã có khi tính giỏ hàng

    if (!code) {
        alert("Vui lòng nhập mã!");
        return;
    }

    $.ajax({
        url: "Promotion/Apply",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            code: code,
            subtotal: subtotal
        }),
        success: function (res) {
            discountValue = res.discount;
            $("#discount").text("-" + discountValue.toFixed(2));
            updateTotal();
            alert(res.message);
        },
        error: function (xhr) {
            alert(xhr.responseJSON?.message || "Mã không hợp lệ!");
        }
    });
});

function updateTotal() {
    const subtotal = getSubtotal();
    const serviceFee = 4.88;
    const tax = 12.67;

    const total = subtotal + serviceFee + tax - discountValue;
    $("#total").text("$" + total.toFixed(2));
}
