package com.oziris.server.rule.model;
public record Deadline(String description, String type, String date, Integer month, Integer day, String field, Integer offsetDays) {}
