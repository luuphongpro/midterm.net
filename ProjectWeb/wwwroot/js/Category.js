function showAddCategoryModal() {
  $("#CategoryId").val("");
  $("#CategoryName").val("");
  $(".modal-title").text("Thêm thể loại");
  new bootstrap.Modal("#categoryModal").show();
}

function editCategory(id, name, desc) {
  $("#CategoryId").val(id);
  $("#CategoryName").val(name);
  $(".modal-title").text("Sửa thể loại");
  new bootstrap.Modal("#categoryModal").show();
}

$("#categoryForm").on("submit", async function (e) {
  e.preventDefault();
  const category = {
    CategoryId: $("#CategoryId").val() || 0,
    CategoryName: $("#CategoryName").val(),
  };
  const res = await fetch("/Category/Save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(category),
  });
  if (res.ok) location.reload();
  else alert("Lưu thất bại!");
});

async function deleteCategory(id) {
  if (confirm("Bạn có chắc muốn xóa thể loại này?")) {
    const res = await fetch(`/Category/Delete?id=${id}`, { method: "DELETE" });
    if (res.ok) location.reload();
  }
}