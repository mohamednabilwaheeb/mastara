package app.mastara;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** غلاف بسيط حوالين الصفحة: فتح ملف الرسم، وحفظ Excel و IFC في التنزيلات. */
public class MainActivity extends Activity {
  private static final int PICK = 7;
  private WebView web;
  private ValueCallback<Uri[]> picker;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    web.addJavascriptInterface(new Saver(), "AndroidSave");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        return !"file".equals(r.getUrl().getScheme());
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(i, PICK); } catch (Exception e) { picker = null; return false; }
        return true;
      }
    });
    if (state == null || web.restoreState(state) == null) web.loadUrl("file:///android_asset/www/index.html");
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    super.onActivityResult(code, result, data);
    if (code != PICK || picker == null) return;
    picker.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
    picker = null;
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.mastaraBack?String(window.mastaraBack()):'false'", v -> { if (v == null || !v.contains("true")) moveTaskToBack(true); });
  }

  private class Saver {
    @JavascriptInterface public void save(String name, String type, String b64) {
      String msg;
      try {
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        String safe = name.replaceAll("[\\\\/:*?\"<>|]", " ");
        if (Build.VERSION.SDK_INT >= 29) {
          ContentValues c = new ContentValues();
          c.put(MediaStore.Downloads.DISPLAY_NAME, safe);
          c.put(MediaStore.Downloads.MIME_TYPE, type);
          Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c);
          try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(bytes); }
          msg = "اتحفظ في التنزيلات: " + safe;
        } else {
          File f = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), safe);
          try (FileOutputStream o = new FileOutputStream(f)) { o.write(bytes); }
          msg = "اتحفظ في: " + f.getPath();
        }
      } catch (Exception e) { msg = "الحفظ ما تمش: " + e.getMessage(); }
      final String t = msg;
      runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_LONG).show());
    }
  }
}
