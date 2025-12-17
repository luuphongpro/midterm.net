public class OrderRequest
{
    public int CustomerId { get; set; }
    public string PaymentMethod { get; set; }
    public List<OrderItemDto> Items { get; set; }
    public string? PromoCode { get; set; }

}

public class OrderItemDto
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}
public class PaymentReportDto
{
    public string Method { get; set; }
    public int Count { get; set; }
    public decimal Total { get; set; }
}

