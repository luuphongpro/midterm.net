using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ProjectWeb.Data;

[Table("products")]
[Index("Barcode", Name = "UQ__products__C16E36F8F1F124D0", IsUnique = true)]
public partial class Product
{
    [Key]
    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("category_id")]
    public int? CategoryId { get; set; }

    [Column("supplier_id")]
    public int? SupplierId { get; set; }

    [Column("product_name")]
    [StringLength(100)]
    public string ProductName { get; set; } = null!;

    [Column("barcode")]
    [StringLength(50)]
    [Unicode(false)]
    public string? Barcode { get; set; }

    [Column("price", TypeName = "decimal(10)")]
    public decimal Price { get; set; }

    [Column("unit")]
    [StringLength(20)]
    public string? Unit { get; set; }

    [Column("created_at", TypeName = "datetime")]
    public DateTime? CreatedAt { get; set; }

    [Column("imageURL")]
    [StringLength(200)]
    public string? ImageURL { get; set; }
    
    [ForeignKey(nameof(CategoryId))]
    public virtual Category? Category { get; set; }

    [ForeignKey(nameof(SupplierId))]
    public virtual Supplier? Supplier { get; set; }
}
