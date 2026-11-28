package com.oziris.server.email.service;

import com.oziris.server.exception.custom.EmailDeliveryException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class EmailService {

    private static final Map<String, String> INLINE_IMAGES = Map.of(
            "clock-icon", "templates/images/email-clock.png"
    );

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String sender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void send(String recipient, String subject, String htmlBody) {
        MimeMessage message = mailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, MimeMessageHelper.MULTIPART_MODE_RELATED, StandardCharsets.UTF_8.name());
            helper.setFrom(sender);
            helper.setTo(recipient);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            addReferencedImages(helper, htmlBody);

            mailSender.send(message);
        } catch (MessagingException | MailException exception) {
            throw new EmailDeliveryException("Unable to send email", exception);
        }
    }

    private void addReferencedImages(MimeMessageHelper helper, String htmlBody) throws MessagingException {
        for (Map.Entry<String, String> image : INLINE_IMAGES.entrySet()) {
            if (htmlBody.contains("cid:" + image.getKey())) {
                helper.addInline(image.getKey(), new ClassPathResource(image.getValue()), "image/png");
            }
        }
    }
}
