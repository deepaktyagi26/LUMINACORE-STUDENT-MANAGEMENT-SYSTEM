package com.sms.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

  
    public void sendPasswordResetEmail(String toEmail, String token) {
        try {
            String resetLink = "http://localhost:5173/reset-password?token=" + token;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("LuminaCore — Password Reset Request");
            helper.setText(buildEmailHtml(resetLink), true);

            mailSender.send(message);
            log.info("Password reset email sent to: {}", toEmail);

        } catch (MessagingException e) {
            log.error("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
            throw new RuntimeException("Failed to send email. Please try again.");
        }
    }

    private String buildEmailHtml(String resetLink) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8"/>
              <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            </head>
            <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0;">
                <tr>
                  <td align="center">
                    <table width="520" cellpadding="0" cellspacing="0"
                           style="background:#ffffff;border-radius:20px;overflow:hidden;
                                  box-shadow:0 8px 32px rgba(0,0,0,0.10);">

                      <!-- Green top bar -->
                      <tr>
                        <td style="height:4px;background:linear-gradient(90deg,#059669,#10b981,#34d399);"></td>
                      </tr>

                      <!-- Header -->
                      <tr>
                        <td align="center" style="padding:36px 40px 24px;">
                          <table cellpadding="0" cellspacing="0">
                            <tr>
                              <td style="background:linear-gradient(135deg,#059669,#34d399);
                                         border-radius:14px;padding:12px;
                                         box-shadow:0 4px 14px rgba(16,185,129,0.35);">
                                <span style="font-size:24px;">🎓</span>
                              </td>
                              <td style="padding-left:14px;">
                                <div style="font-size:22px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">
                                  LuminaCore
                                </div>
                                <div style="font-size:12px;color:#64748b;font-weight:500;">
                                  Smart Learning Hub
                                </div>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>

                      <!-- Icon -->
                      <tr>
                        <td align="center" style="padding:0 40px 20px;">
                          <div style="width:68px;height:68px;
                                      background:linear-gradient(135deg,#d1fae5,#a7f3d0);
                                      border-radius:50%%;display:inline-flex;
                                      align-items:center;justify-content:center;
                                      font-size:28px;line-height:68px;">
                            🔑
                          </div>
                        </td>
                      </tr>

                      <!-- Body -->
                      <tr>
                        <td style="padding:0 40px 32px;">
                          <h2 style="margin:0 0 12px;font-size:22px;font-weight:800;
                                     color:#0f172a;text-align:center;letter-spacing:-0.5px;">
                            Password Reset Request
                          </h2>
                          <p style="margin:0 0 20px;font-size:14px;color:#475569;
                                    text-align:center;line-height:1.65;">
                            We received a request to reset your LuminaCore password.<br/>
                            Click the button below to set a new password.
                          </p>

                          <!-- Button -->
                          <table width="100%%" cellpadding="0" cellspacing="0">
                            <tr>
                              <td align="center" style="padding:8px 0 24px;">
                                <a href="%s"
                                   style="display:inline-block;
                                          background:linear-gradient(135deg,#047857,#10b981);
                                          color:#ffffff;text-decoration:none;
                                          font-size:15px;font-weight:700;
                                          padding:14px 36px;border-radius:12px;
                                          box-shadow:0 4px 20px rgba(16,185,129,0.4);
                                          letter-spacing:0.3px;">
                                  Reset My Password →
                                </a>
                              </td>
                            </tr>
                          </table>

                          <!-- Warning box -->
                          <div style="background:#fefce8;border:1px solid #fde68a;
                                      border-left:3px solid #f59e0b;
                                      border-radius:10px;padding:14px 16px;margin-bottom:20px;">
                            <p style="margin:0;font-size:12.5px;color:#92400e;line-height:1.6;">
                              ⏰ <strong>This link expires in 2 hours.</strong><br/>
                              If you didn't request a password reset, please ignore this email —
                              your account remains secure.
                            </p>
                          </div>

                          <!-- Manual link -->
                          <p style="margin:0;font-size:12px;color:#94a3b8;text-align:center;line-height:1.6;">
                            Button not working? Copy and paste this link:<br/>
                            <a href="%s" style="color:#10b981;word-break:break-all;">%s</a>
                          </p>
                        </td>
                      </tr>

                      <!-- Footer -->
                      <tr>
                        <td style="background:#f8fafc;border-top:1px solid #f1f5f9;
                                   padding:20px 40px;text-align:center;">
                          <p style="margin:0;font-size:11.5px;color:#94a3b8;line-height:1.6;">
                            This email was sent by <strong style="color:#059669;">LuminaCore</strong> — Smart Learning Hub<br/>
                            © 2024 LuminaCore. All rights reserved.
                          </p>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(resetLink, resetLink, resetLink);
    }
}
