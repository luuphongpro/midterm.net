using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace ProjectWeb.Data;

[Table("promotions")]
[Index("PromoCode", Name = "UQ__promotio__C07E2315B0B131BA", IsUnique = true)]
public partial class Promotion
{
    [Key]
    [Column("promo_id")]
    public int PromoId { get; set; }

    [Column("promo_code")]
    [StringLength(50)]
    [Unicode(false)]
    public string PromoCode { get; set; } = null!;

    [Column("description")]
    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [Column("discount_type")]
    [StringLength(20)]
    [Unicode(false)]
    public string DiscountType { get; set; } = null!;

    [Column("discount_value", TypeName = "decimal(10, 2)")]
    public decimal DiscountValue { get; set; }

    [Column("start_date")]
    public DateTime StartDate { get; set; }

    [Column("end_date")]
    public DateTime EndDate { get; set; }

    [Column("min_order_amount", TypeName = "decimal(10, 2)")]
    public decimal? MinOrderAmount { get; set; }

    [Column("usage_limit")]
    public int? UsageLimit { get; set; }

    [Column("used_count")]
    public int? UsedCount { get; set; }

    [Column("status")]
    [StringLength(20)]
    [Unicode(false)]
    public string? Status { get; set; }
}
