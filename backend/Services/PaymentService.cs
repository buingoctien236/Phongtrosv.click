using backend.Data;
using backend.Entities;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public interface IPaymentService
    {
        Task<Transaction> CreateTransactionAsync(int userId, long orderCode, int amount, int diamondAmount, string description);
        Task<bool> CompletePaymentAsync(long orderCode, string? transactionCode = null, string? reference = null);
        Task<Transaction?> GetTransactionByOrderCodeAsync(long orderCode);
    }

    public class PaymentService : IPaymentService
    {
        private readonly DataContext _context;
        private readonly ILogger<PaymentService> _logger;
        private const decimal DIAMOND_RATE = 40.00m; // 1 diamond = 40 VNĐ

        public PaymentService(DataContext context, ILogger<PaymentService> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Tạo transaction pending
        /// </summary>
        public async Task<Transaction> CreateTransactionAsync(
            int userId, 
            long orderCode, 
            int amount, 
            int diamondAmount, 
            string description)
        {
            var transaction = new Transaction
            {
                UserId = userId,
                OrderCode = orderCode,
                Amount = amount,
                DiamondAmount = diamondAmount,
                Description = description,
                Status = "PENDING",
                CreatedAt = DateTime.UtcNow
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();

            _logger.LogInformation(" Created transaction: OrderCode={OrderCode}, User={UserId}, Amount={Amount}, Diamonds={Diamonds}",
                orderCode, userId, amount, diamondAmount);

            return transaction;
        }

        /// <summary>
        /// Hoàn tất thanh toán và cộng diamond cho user
        /// </summary>
        public async Task<bool> CompletePaymentAsync(long orderCode, string? transactionCode = null, string? reference = null)
        {
            using var dbTransaction = await _context.Database.BeginTransactionAsync();
            
            try
            {
                // Tìm transaction
                var transaction = await _context.Transactions
                    .Include(t => t.User)
                    .FirstOrDefaultAsync(t => t.OrderCode == orderCode);

                if (transaction == null)
                {
                    _logger.LogWarning(" Transaction not found: OrderCode={OrderCode}", orderCode);
                    return false;
                }

                // Kiểm tra trạng thái
                if (transaction.Status == "PAID")
                {
                    _logger.LogWarning(" Transaction already paid: OrderCode={OrderCode}", orderCode);
                    return true; // Đã thanh toán rồi
                }

                if (transaction.User == null)
                {
                    _logger.LogError(" User not found for transaction: OrderCode={OrderCode}", orderCode);
                    return false;
                }

                // Cộng diamond cho user
                transaction.User.Diamond += transaction.DiamondAmount;
                
                // Cập nhật transaction
                transaction.Status = "PAID";
                transaction.PaidAt = DateTime.UtcNow;
                transaction.PayOSTransactionCode = transactionCode;
                transaction.PayOSReference = reference;

                await _context.SaveChangesAsync();
                await dbTransaction.CommitAsync();

                _logger.LogInformation(" Payment completed: OrderCode={OrderCode}, User={Username}, +{Diamonds} diamonds, Total={Total}",
                    orderCode, transaction.User.Username, transaction.DiamondAmount, transaction.User.Diamond);

                return true;
            }
            catch (Exception ex)
            {
                await dbTransaction.RollbackAsync();
                _logger.LogError(ex, " Error completing payment: OrderCode={OrderCode}", orderCode);
                return false;
            }
        }

        /// <summary>
        /// Lấy thông tin transaction theo orderCode
        /// </summary>
        public async Task<Transaction?> GetTransactionByOrderCodeAsync(long orderCode)
        {
            return await _context.Transactions
                .Include(t => t.User)
                .FirstOrDefaultAsync(t => t.OrderCode == orderCode);
        }

        /// <summary>
        /// Tính số diamond từ số tiền VNĐ  2
        /// </summary>
        public static int CalculateDiamonds(int amountVND)
        {
            return (int)(amountVND / DIAMOND_RATE);
        }
    }
}