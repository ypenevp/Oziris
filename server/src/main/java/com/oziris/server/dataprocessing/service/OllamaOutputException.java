package com.oziris.server.dataprocessing.service;

public class OllamaOutputException extends RuntimeException {
    private final boolean incomplete;

    public OllamaOutputException(String message, boolean incomplete) {
        super(message);
        this.incomplete = incomplete;
    }

    public boolean isIncomplete() {
        return incomplete;
    }
}
