using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    public async Task SendAsync(string toEmail, string subject, string htmlBody)
    {
        var email = new MimeMessage();
        email.From.Add(MailboxAddress.Parse(_config["Smtp:Email"]));
        email.To.Add(MailboxAddress.Parse(toEmail));
        email.Subject = subject;

        email.Body = new TextPart("html")
        {
            Text = htmlBody
        };

        using var smtp = new SmtpClient();
        await smtp.ConnectAsync(
            _config["Smtp:Host"],
            int.Parse(_config["Smtp:Port"] ?? throw new ArgumentNullException("Smtp:Port", "Smtp:Port configuration is missing")),
            SecureSocketOptions.StartTls
        );

        await smtp.AuthenticateAsync(
            _config["Smtp:Email"],
            _config["Smtp:Passkey"]
        );

        await smtp.SendAsync(email);
        await smtp.DisconnectAsync(true);
    }
}
