package com.oziris.server.auth.service;

import com.oziris.server.exception.custom.EmailDeliveryException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
public class AuthEmailBuilder {

    @Value("${app.email.verification-expiration-minutes}")
    private long expirationMinutes;

    public String verificationSubject(String rawCode) {
        return rawCode + " is your Oziris code";
    }

    public String verificationBody(String rawCode) {
        String template = loadTemplate("templates/email-verification.html");
        return fillCode(template.replace("{{VERIFICATION_CODE}}", rawCode), rawCode);
    }

    public String passwordResetSubject(String rawCode) {
        return rawCode + " is your Oziris password reset code";
    }

    public String passwordResetBody(String rawCode) {
        String template = loadTemplate("templates/password-reset.html");
        return fillCode(template.replace("{{PASSWORD_RESET_CODE}}", rawCode), rawCode);
    }

    private String fillCode(String template, String rawCode) {
        String content = template.replace("{{EXPIRATION_MINUTES}}", String.valueOf(expirationMinutes));

        for (int i = 0; i < rawCode.length(); i++) {
            content = content.replace("{{CODE_DIGIT_" + (i + 1) + "}}", String.valueOf(rawCode.charAt(i)));
        }

        return content;
    }

    private String loadTemplate(String path) {
        try {
            return new String(new ClassPathResource(path).getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new EmailDeliveryException("Unable to load email template", ex);
        }
    }
}
