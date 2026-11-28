package com.oziris.server.datacollection.service;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.datacollection.model.SourceDocument;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.jsoup.Connection;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class GovernmentSourceClient {
    private static final String AGENT = "OzirisMVP";
    private static final int MAX_BYTES = 32 * 1024 * 1024;
    private static final Set<String> HOSTS = Set.of("asp.government.bg", "www.asp.government.bg",
            "iisda.government.bg");
    private final Map<String, List<RobotRule>> robots = new HashMap<>();

    public void startRun() { robots.clear(); }

    public SourceDocument fetch(String url, SourceCategory category) throws IOException {
        Connection.Response response = request(URI.create(url), true);
        byte[] bytes = response.bodyAsBytes();
        String type = Optional.ofNullable(response.contentType()).orElse("").toLowerCase(Locale.ROOT);
        String title, text;
        if (type.contains("pdf") || url.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            try (var pdf = Loader.loadPDF(bytes)) {
                title = Optional.ofNullable(pdf.getDocumentInformation().getTitle()).filter(t -> !t.isBlank())
                        .orElse(URI.create(url).getPath().replaceFirst(".*/", ""));
                text = new PDFTextStripper().getText(pdf);
            }
        } else if (type.contains("html")) {
            Document page = response.parse();
            title = page.title();
            Element content = page.selectFirst("main, article, [role=main], #content, .page-content");
            if (content == null || content.text().length() < 100) content = page.body();
            content.select("script,style,nav,header,footer,aside,form,noscript").remove();
            text = content.wholeText();
        } else {
            throw new IOException("Unsupported document type");
        }
        text = text.replace(String.valueOf((char) 0), "").replaceAll("[ \t]+", " ").replaceAll("\n{3,}", "\n\n").strip();
        if (text.length() < 80) throw new IOException("Document has no usable text (OCR not supported)");
        if (title == null || title.isBlank()) title = url;
        return new SourceDocument(url, category, title.substring(0, Math.min(500, title.length())),
                type.substring(0, Math.min(150, type.length())), bytes, text);
    }

    public List<String> discover(String catalogUrl, boolean legislation) throws IOException {
        Document page = request(URI.create(catalogUrl), true).parse();
        Set<String> result = new LinkedHashSet<>();
        for (Element anchor : page.select("a[href]")) {
            try {
                URI uri = URI.create(anchor.absUrl("href").split("#", 2)[0]);
                validateUri(uri);
                String path = uri.getPath().toLowerCase(Locale.ROOT);
                String label = anchor.text().toLowerCase(Locale.ROOT);
                boolean legalPdf = legislation && path.endsWith(".pdf") &&
                        (label.contains("социално подпомагане") || label.contains("семейни помощи")
                                || label.contains("хората с увреждания"));
                boolean service = !legislation && "iisda.government.bg".equals(uri.getHost())
                        && path.matches("/adm_services/services/service_provision/[0-9]+/?");
                if (legalPdf || service) result.add(uri.toASCIIString());
            } catch (IllegalArgumentException ignored) {
            }
        }
        return List.copyOf(result);
    }

    private Connection.Response request(URI uri, boolean checkRobots) throws IOException {
        for (int redirects = 0; redirects < 5; redirects++) {
            validateUri(uri);
            if (checkRobots && !allowed(uri)) throw new IOException("Disallowed by robots.txt: " + uri.getHost());
            try {
                Thread.sleep(800);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                throw new IOException("Collection interrupted", ex);
            }
            Connection.Response response = Jsoup.connect(uri.toASCIIString()).userAgent(AGENT)
                    .timeout(30000).maxBodySize(MAX_BYTES + 1).followRedirects(false)
                    .ignoreContentType(true).ignoreHttpErrors(true).execute();
            int status = response.statusCode();
            if (status >= 300 && status < 400 && response.hasHeader("Location")) {
                uri = uri.resolve(response.header("Location"));
                continue;
            }
            if (!checkRobots && status == 404) return response;
            if (status != 200) throw new IOException("HTTP " + status + " from " + uri.getHost());
            if (response.bodyAsBytes().length > MAX_BYTES) throw new IOException("Document exceeds size limit");
            return response;
        }
        throw new IOException("Too many redirects");
    }

    private void validateUri(URI uri) {
        if (!"https".equalsIgnoreCase(uri.getScheme()) || !HOSTS.contains(uri.getHost())
                || uri.getUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)
                || uri.getFragment() != null || uri.toASCIIString().length() > 2048)
            throw new IllegalArgumentException("Source URL is not allowed");
    }

    private boolean allowed(URI uri) throws IOException {
        List<RobotRule> rules = robots.get(uri.getHost());
        if (rules == null) {
            var response = request(URI.create("https://" + uri.getHost() + "/robots.txt"), false);
            rules = response.statusCode() == 404 ? List.of() : parseRobots(response.body());
            robots.put(uri.getHost(), rules);
        }
        String path = uri.getRawPath() + (uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery());
        return rules.stream().filter(rule -> rule.matches(path))
                .max(Comparator.comparingInt(RobotRule::length).thenComparing(RobotRule::allow))
                .map(RobotRule::allow).orElse(true);
    }

    private List<RobotRule> parseRobots(String text) {
        List<RobotRule> generic = new ArrayList<>(), specific = new ArrayList<>();
        List<String> agents = new ArrayList<>();
        boolean directives = false, specificGroup = false;
        for (String line : text.split("\\R")) {
            String clean = line.split("#", 2)[0].trim();
            if (clean.isEmpty() || !clean.contains(":")) continue;
            String[] pair = clean.split(":", 2);
            String key = pair[0].trim().toLowerCase(Locale.ROOT), value = pair[1].trim();
            if (key.equals("user-agent")) {
                if (directives) agents.clear();
                directives = false;
                agents.add(value.toLowerCase(Locale.ROOT));
                if (agents.contains(AGENT.toLowerCase(Locale.ROOT))) specificGroup = true;
            } else if (key.equals("allow") || key.equals("disallow")) {
                directives = true;
                if (value.isEmpty()) continue;
                RobotRule rule = new RobotRule(value, key.equals("allow"));
                if (agents.contains(AGENT.toLowerCase(Locale.ROOT))) specific.add(rule);
                else if (agents.contains("*")) generic.add(rule);
            }
        }
        return specificGroup ? specific : generic;
    }

    private record RobotRule(String path, boolean allow) {
        int length() { return path.replace("*", "").replace("$", "").length(); }
        boolean matches(String value) {
            boolean end = path.endsWith("$");
            String prefix = end ? path.substring(0, path.length()-1) : path;
            String regex = Arrays.stream(prefix.split("\\*", -1)).map(Pattern::quote)
                    .reduce((a,b) -> a + ".*" + b).orElse("");
            return Pattern.compile("^" + regex + (end ? "$" : ".*")).matcher(value).matches();
        }
    }
}
