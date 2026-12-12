package us.universalgaming.extinction;

import java.net.URI;
import java.util.Locale;

/** Tracks only the trusted top-level page, never an image or iframe failure. */
final class PageLoadState {
    private String target;
    private boolean failed;

    PageLoadState(String home) { target = home; }

    static boolean allowed(String url) {
        try {
            URI u = new URI(url);
            String host = u.getHost();
            if (host == null) return false;
            host = host.toLowerCase(Locale.ROOT);
            return "https".equalsIgnoreCase(u.getScheme()) && u.getUserInfo() == null && u.getPort() == -1 &&
                (host.equals("universalgaming.us") || host.endsWith(".universalgaming.us") ||
                 host.equals("universal-gaming.github.io"));
        } catch (Exception ignored) { return false; }
    }

    boolean start(String url) {
        if (!allowed(url)) return false;
        target = url;
        failed = false;
        return true;
    }

    boolean fail(String url, boolean mainFrame) {
        if (!mainFrame || !allowed(url)) return false;
        // The WebView can still expose the old URL after a new load starts.
        // Only the current requested/redirected target may cover the page.
        if (!url.equals(target)) return false;
        target = url;
        failed = true;
        return true;
    }

    boolean isFailed() { return failed; }
    boolean isCurrent(String url) { return target.equals(url); }
    String retryUrl() { return target; }
}
