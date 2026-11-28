package com.oziris.server.datacollection.model;

import com.oziris.server.datacollection.entity.SourceCategory;
public record SourceDocument(String url, SourceCategory category, String title, String contentType,
                             byte[] originalContent, String text) {}
