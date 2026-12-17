package com.eouser.eouserplay;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.graphics.Color;

public class MainActivity extends Activity {
    private static final int REQUEST_NOTIFICATIONS = 4102;
    private WebView webView;
    private boolean permissionRequestPending = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(15, 15, 35));
        getWindow().setNavigationBarColor(Color.rgb(9, 11, 26));
        createNotificationChannel();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(9, 11, 26));
        webView.setLayerType(WebView.LAYER_TYPE_HARDWARE, null);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(true);
        webView.addJavascriptInterface(new NotificationBridge(), "EoUserAndroid");
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                "eouserplay_invites",
                "Convites do EoUserPlay",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Avisos quando EoUser liberar uma partida.");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    private class NotificationBridge {
        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT < 33) {
                    notifyWebPermission(true);
                    return;
                }
                if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
                    notifyWebPermission(true);
                    return;
                }
                if (!permissionRequestPending) {
                    permissionRequestPending = true;
                    requestPermissions(
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        REQUEST_NOTIFICATIONS
                    );
                }
            });
        }
    }

    private void notifyWebPermission(boolean granted) {
        if (webView != null) {
            String script = "window.onNotificationPermissionResult && window.onNotificationPermissionResult(" + granted + ")";
            webView.post(() -> webView.evaluateJavascript(script, null));
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_NOTIFICATIONS) {
            permissionRequestPending = false;
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            notifyWebPermission(granted);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("EoUserAndroid");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
