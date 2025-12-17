namespace ProjectWeb.Models
{
    public class InventorySetupViewModel
    {
        public IEnumerable<ProjectWeb.Data.Category> Categories { get; set; }
        public IEnumerable<ProjectWeb.Data.Supplier> Suppliers { get; set; }
    }
}
