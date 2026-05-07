package com.expense.auth;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType
) {
}
