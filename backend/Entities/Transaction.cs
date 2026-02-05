using System;

namespace backend.Entities
{
    public class Transaction
    {
        public int Id { get; set; }
        
        // Thông tin user
        public int UserId { get; set; }
        public User? User { get; set; }
        
        // Thông tin giao dịch PayOS
        public long OrderCode { get; set; }
        public int Amount { get; set; } // Số tiền VNĐ
        public int DiamondAmount { get; set; } // Số kim cương nhận được
        public string Description { get; set; } = string.Empty;
        
        // Trạng thái
        public string Status { get; set; } = "PENDING"; // PENDING, PAID, CANCELLED, EXPIRED
        public string PaymentMethod { get; set; } = "PayOS"; // PayOS, Manual, etc.
        
        // Thông tin PayOS
        public string? PayOSTransactionCode { get; set; }
        public string? PayOSReference { get; set; }
        
        // Timestamps
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? PaidAt { get; set; }
        public DateTime? CancelledAt { get; set; }
        
        // Metadata
        public string? Note { get; set; }
    }
}