function showAddModal() {
    $("#UserId").val("");
    $("#Username").val("");
    $("#Password").val("");
    $("#FullName").val("");
    $("#Role").val("staff");

    $(".modal-title").text("Thêm User");
    new bootstrap.Modal("#userModal").show();
}

function editUser(id, username, fullname, role) {
    $("#UserId").val(id);
    $("#Username").val(username);
    $("#Password").val("");     // không hiển thị password
    $("#FullName").val(fullname);
    $("#Role").val(role);

    $(".modal-title").text("Sửa User");
    new bootstrap.Modal("#userModal").show();
}

$("#userForm").on("submit", async function (e) {
    e.preventDefault();

    const user = {
        UserId: $("#UserId").val() || 0,
        Username: $("#Username").val(),
        Password: $("#Password").val(),
        FullName: $("#FullName").val(),
        Role: $("#Role").val()
    };

    const res = await fetch("/User/Save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
    });

    if (res.ok) location.reload();
    else alert("Lưu thất bại!");
});

async function deleteUser(id) {
    if (!confirm("Bạn có chắc muốn xóa user này?")) return;

    const res = await fetch(`/User/Delete/${id}`, { method: "DELETE" });

    if (res.ok) location.reload();
}
