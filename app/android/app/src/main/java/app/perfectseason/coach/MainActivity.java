package app.perfectseason.coach;

import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    // Game background (navy), so nothing white shows while the game or the offline page loads.
    private static final int NAVY = Color.rgb(11, 18, 32);

    private boolean mainFailed = false;   // the game page itself (not an ad or an image) failed to load
    private boolean onOffline = false;    // the offline page (served from the app, https://localhost/...) is showing

    private static boolean local(String url) {
        return url != null && url.contains("localhost");
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().getDecorView().setBackgroundColor(NAVY);
        final WebView web = getBridge().getWebView();
        web.setBackgroundColor(NAVY);
        // Hidden until the game (or, without internet, our offline page) has loaded. Without this Android briefly shows
        // its own white "Webpage not available" page before Capacitor swaps in the offline page (errorPath).
        web.setAlpha(0f);
        getBridge().setWebViewClient(new BridgeWebViewClient(getBridge()) {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (!local(url)) {
                    mainFailed = false;
                    if (onOffline) view.setAlpha(0f);   // "Try again" from the offline page: hide until it loads or fails
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) mainFailed = true;
                super.onReceivedError(view, request, error);   // Capacitor loads the offline page
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (mainFailed && !local(url)) return;   // Android's own error page: stay hidden, the offline page follows
                onOffline = local(url);
                if (view.getAlpha() < 1f) view.animate().alpha(1f).setDuration(150).start();
            }
        });
        // Safety net: never leave the screen blank if no page-finished event arrives.
        web.postDelayed(() -> { if (web.getAlpha() < 1f) web.setAlpha(1f); }, 10000);
    }
}
