package com.gymcrest.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        WebView webView = getBridge().getWebView();
        // The web view multiplies text by the phone's font-size setting (often 110–130%), which made text and
        // sections bigger than on the website and pushed screens past their edges. Keep it the size it was designed at.
        webView.getSettings().setTextZoom(100);
        // Phone apps don't show scrollbars; the page's own scrollbars are hidden in CSS (html.native-app)
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
    }
}
