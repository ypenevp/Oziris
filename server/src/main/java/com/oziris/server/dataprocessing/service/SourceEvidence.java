package com.oziris.server.dataprocessing.service;

import java.util.*;

public final class SourceEvidence {
    private static final int TARGET_CHARS = 360;

    private SourceEvidence() {}

    public static Map<String, String> excerpts(String text) {
        Map<String, String> excerpts = new LinkedHashMap<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(text.length(), start + TARGET_CHARS);
            if (end < text.length()) {
                int minimum = start + TARGET_CHARS / 2;
                int line = text.lastIndexOf('\n', end);
                int sentence = text.lastIndexOf(". ", end);
                int space = text.lastIndexOf(' ', end);
                if (line >= minimum) end = line + 1;
                else if (sentence >= minimum) end = sentence + 1;
                else if (space >= minimum) end = space + 1;
                if (text.length() - end < 40) end = text.length();
            }
            String excerpt = text.substring(start, end);
            if (excerpt.replaceAll("(?U)\\s+", " ").strip().length() >= 20)
                excerpts.put("E" + (excerpts.size() + 1), excerpt);
            else if (!excerpts.isEmpty())
                excerpts.computeIfPresent("E" + excerpts.size(), (key, value) -> value + excerpt);
            start = end;
        }
        return Collections.unmodifiableMap(excerpts);
    }

    public static String numbered(Map<String, String> excerpts) {
        StringBuilder result = new StringBuilder();
        excerpts.forEach((id, text) -> result.append('[').append(id).append("] ").append(text).append('\n'));
        return result.toString();
    }
}
