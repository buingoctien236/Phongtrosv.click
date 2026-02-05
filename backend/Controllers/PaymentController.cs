using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Net.payOS;
using Net.payOS.Types;
using backend.Services;
using System.Security.Claims;
using backend.Data;
using backend.Entities;
using Microsoft.EntityFrameworkCore;
namespace backend.Controllers
{
    [ApiController]
    [Route("api/payment")]
    public class PaymentController : ControllerBase
    {
        private readonly PayOS _payOS;
        private readonly IConfiguration _configuration;
        private readonly IPaymentService _paymentService;
        private readonly ILogger<PaymentController> _logger;
        private readonly DataContext _context;

        public PaymentController(
     IConfiguration configuration,
     IPaymentService paymentService,
     ILogger<PaymentController> logger,
     DataContext context)
        {
            _configuration = configuration;
            _paymentService = paymentService;
            _logger = logger;
            _context = context;

            _payOS = new PayOS(
                clientId: _configuration["PayOS:ClientId"]!,
                apiKey: _configuration["PayOS:ApiKey"]!,
                checksumKey: _configuration["PayOS:ChecksumKey"]!
            );

        }


        public class CreatePaymentRequest
        {
            public int Amount { get; set; }
            public string Description { get; set; } = string.Empty;
        }


        [Authorize]
        [HttpPost("create")]
        public async Task<IActionResult> CreatePayment([FromBody] CreatePaymentRequest request)
        {
            try
            {
                // Lấy userId từ JWT token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                {
                    return Unauthorized(new { error = "Vui lòng đăng nhập" });
                }

                int userId = int.Parse(userIdClaim.Value);
                string username = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";

                if (request.Amount < 2000)
                {
                    return BadRequest(new { error = "Số tiền thanh toán tối thiểu là 2,000 VNĐ" });
                }

                // Tính số diamond1
                int diamondAmount = PaymentService.CalculateDiamonds(request.Amount);


                long orderCode = DateTimeOffset.Now.ToUnixTimeMilliseconds();

                // gọi service tạo transaction
                await _paymentService.CreateTransactionAsync(
                    userId,
                    orderCode,
                    request.Amount,
                    diamondAmount,
                    request.Description
                );

                // goi payos 
                ItemData item = new ItemData(request.Description, 1, request.Amount);
                List<ItemData> items = new List<ItemData> { item };

                string baseUrl = "https://phongtrosv.click";

                PaymentData paymentData = new PaymentData(
                    //thong tin qr
                    orderCode: orderCode,
                    amount: request.Amount,
                    description: $" - User: {username}",
                    items: items,
                    cancelUrl: $"{baseUrl}/nap-tien?status=cancel&orderCode={orderCode}",
                    returnUrl: $"{baseUrl}/nap-tien?status=success&orderCode={orderCode}"
                );
                //goi
                CreatePaymentResult createPayment = await _payOS.createPaymentLink(paymentData);

                _logger.LogInformation(" Payment link created: User={Username}, OrderCode={OrderCode}, Amount={Amount}, Diamonds={Diamonds}",
                    username, orderCode, request.Amount, diamondAmount);

                return Ok(new
                {
                    success = true,
                    checkoutUrl = createPayment.checkoutUrl,
                    qrCode = createPayment.qrCode,
                    orderCode = orderCode,
                    amount = request.Amount,
                    diamondAmount = diamondAmount,
                    description = request.Description
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Error creating payment");
                return BadRequest(new
                {
                    success = false,
                    error = "Không thể tạo đơn thanh toán",
                    message = ex.Message
                });
            }
        }


        [HttpGet("check/{orderCode}")]
        public async Task<IActionResult> CheckPayment(long orderCode)
        {
            try
            {
                // Kiểm tra trong DB
                var transaction = await _paymentService.GetTransactionByOrderCodeAsync(orderCode);

                if (transaction == null)
                {
                    return NotFound(new { error = "Không tìm thấy đơn hàng" });
                }

                // Nếu đã thanh toán trong DB, trả về luôn
                if (transaction.Status == "PAID")
                {
                    return Ok(new
                    {
                        success = true,
                        status = "PAID",
                        amount = transaction.Amount,
                        diamondAmount = transaction.DiamondAmount,
                        paidAt = transaction.PaidAt
                    });
                }

                // Kiểm tra trên PayOS
                PaymentLinkInformation paymentInfo = await _payOS.getPaymentLinkInformation(orderCode);


                if (paymentInfo.status == "PAID" && transaction.Status != "PAID")
                {
                    var transactionCode = paymentInfo.transactions?.FirstOrDefault()?.reference;
                    await _paymentService.CompletePaymentAsync(orderCode, transactionCode);

                    _logger.LogInformation(" Auto-completed payment from check: OrderCode={OrderCode}", orderCode);
                }

                return Ok(new
                {
                    success = true,
                    status = paymentInfo.status,
                    amount = paymentInfo.amount,
                    diamondAmount = transaction.DiamondAmount,
                    amountPaid = paymentInfo.amountPaid,
                    transactions = paymentInfo.transactions
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, " Error checking payment: OrderCode={OrderCode}", orderCode);
                return BadRequest(new
                {
                    success = false,
                    error = "Không thể kiểm tra trạng thái thanh toán"
                });
            }
        }


        [HttpPost("webhook")]
        public async Task<IActionResult> PaymentWebhook([FromBody] WebhookType webhookData)
        {
            try
            {
                // Xác thực webhook từ PayOS
                WebhookData verifiedData = _payOS.verifyPaymentWebhookData(webhookData);

                _logger.LogInformation(" Webhook received: OrderCode={OrderCode}, Code={Code}, Desc={Desc}",
                    verifiedData.orderCode, webhookData.code, webhookData.desc);

                // Code "00" = Thanh toán thành công
                if (webhookData.code == "00")
                {
                    // Lấy transaction reference từ verifiedData
                    string? transactionCode = verifiedData.orderCode.ToString();
                    string? reference = verifiedData.reference;

                    bool success = await _paymentService.CompletePaymentAsync(
                        verifiedData.orderCode,
                        transactionCode,
                        reference
                    );

                    if (success)
                    {
                        _logger.LogInformation(" Diamonds added successfully via webhook: OrderCode={OrderCode}, Amount={Amount}",
                            verifiedData.orderCode, verifiedData.amount);
                    }
                    else
                    {
                        _logger.LogWarning(" Failed to process webhook: OrderCode={OrderCode}",
                            verifiedData.orderCode);
                    }
                }
                else
                {
                    _logger.LogWarning(" Webhook received with non-success code: {Code}, OrderCode={OrderCode}",
                        webhookData.code, verifiedData.orderCode);
                }

                return Ok(new { success = true, message = "Webhook processed" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, " Webhook error");
                return BadRequest(new { success = false, error = ex.Message });
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public async Task<IActionResult> GetAllTransactions()
        {
            try
            {
                var transactions = await _context.Transactions
                    .Include(t => t.User)
                    .OrderByDescending(t => t.CreatedAt)
                    .ToListAsync();

                return Ok(transactions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Error getting all transactions");
                return BadRequest(new { error = "Không thể lấy danh sách giao dịch" });
            }
        }
        [Authorize]
        [HttpGet("history")]
        public async Task<IActionResult> GetTransactionHistory()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                {
                    return Unauthorized();
                }

                int userId = int.Parse(userIdClaim.Value);

                var transactions = await _paymentService.GetTransactionByOrderCodeAsync(userId);

                return Ok(new { success = true, transactions });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "❌ Error getting transaction history");
                return BadRequest(new { error = "Không thể lấy lịch sử giao dịch" });
            }
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("stats")]
        public async Task<IActionResult> GetPaymentStats(
    [FromQuery] DateTime? from,
    [FromQuery] DateTime? to
)
        {
            var query = _context.Transactions
                .Where(t => t.Status == "PAID");

            if (from.HasValue)
                query = query.Where(t => t.CreatedAt >= from.Value);

            if (to.HasValue)
                query = query.Where(t => t.CreatedAt <= to.Value.AddDays(1).AddTicks(-1));

            var totalTransactions = await query.CountAsync();
            var totalAmount = await query.SumAsync(t => (decimal?)t.Amount) ?? 0;

            return Ok(new
            {
                totalTransactions,
                totalAmount
            });
        }
        [Authorize]
        [HttpGet("my")]
        public async Task<IActionResult> GetMyTransactions()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                {
                    return Unauthorized();
                }

                int userId = int.Parse(userIdClaim.Value);

                var transactions = await _context.Transactions
                    .Where(t => t.UserId == userId)
                    .OrderByDescending(t => t.CreatedAt)
                    .ToListAsync();

                return Ok(transactions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, " Error getting user transactions");
                return BadRequest(new { error = "Không thể lấy lịch sử giao dịch" });
            }
        }


    }
}