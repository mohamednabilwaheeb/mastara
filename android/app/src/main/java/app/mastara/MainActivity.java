package app.mastara;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.database.Cursor;
import android.provider.DocumentsContract;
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
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayDeque;
import org.json.JSONArray;
import org.json.JSONObject;

/** غلاف بسيط حوالين الصفحة: فتح ملف الرسم، وحفظ Excel و IFC في التنزيلات. */
public class MainActivity extends Activity {
  private static final int PICK = 7, TREE = 8;
  private static final String SITE = "https://mohamednabilwaheeb.github.io/mastara/";
  private InputStream part;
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
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
          .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(i, PICK); } catch (Exception e) { picker = null; return false; }
        return true;
      }
    });
    if (state == null || web.restoreState(state) == null) web.loadUrl("file:///android_asset/www/index.html");
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    super.onActivityResult(code, result, data);
    if (code == TREE) { if (result == RESULT_OK && data != null && data.getData() != null) listTree(data.getData()); return; }
    if (code != PICK || picker == null) return;
    Uri[] out = null;
    if (result == RESULT_OK && data != null) {
      if (data.getClipData() != null) {
        out = new Uri[data.getClipData().getItemCount()];
        for (int i = 0; i < out.length; i++) out[i] = data.getClipData().getItemAt(i).getUri();
      } else if (data.getData() != null) out = new Uri[]{data.getData()};
    }
    picker.onReceiveValue(out);
    picker = null;
  }

  /** أسماء كل ملفات الفولدر اللي اختاره المستخدم. القراءة بس، من غير أي تعديل. */
  private void listTree(Uri tree) {
    Toast.makeText(this, "بجمع ملفات الفولدر…", Toast.LENGTH_SHORT).show();
    new Thread(() -> {
      JSONArray all = new JSONArray();
      ArrayDeque<String[]> q = new ArrayDeque<>();
      q.add(new String[]{DocumentsContract.getTreeDocumentId(tree), ""});
      while (!q.isEmpty() && all.length() < 4000) {
        String[] d = q.poll();
        Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, d[0]);
        try (Cursor c = getContentResolver().query(kids, new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_SIZE, DocumentsContract.Document.COLUMN_LAST_MODIFIED}, null, null, null)) {
          while (c != null && c.moveToNext()) {
            String id = c.getString(0), name = c.getString(1);
            if (name == null) continue;
            if (DocumentsContract.Document.MIME_TYPE_DIR.equals(c.getString(2))) q.add(new String[]{id, d[1] + name + "/"});
            else all.put(new JSONObject().put("n", name).put("s", c.getLong(3)).put("m", c.getLong(4)).put("p", d[1] + name).put("u", DocumentsContract.buildDocumentUriUsingTree(tree, id).toString()));
          }
        } catch (Exception e) { /* فولدر ما اتفتحش، نكمل الباقي */ }
      }
      final String js = "window.mastaraFolder(" + JSONObject.quote(all.toString()) + ")";
      runOnUiThread(() -> web.evaluateJavascript(js, null));
    }).start();
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.mastaraBack?String(window.mastaraBack()):'false'", v -> { if (v == null || !v.contains("true")) moveTaskToBack(true); });
  }

  /** رقم آخر نسخة على الموقع. بنقرا رقم بس، وما بنبعتش أي حاجة من عند المستخدم. */
  private void checkUpdate() {
    new Thread(() -> {
      HttpURLConnection c = null;
      try {
        c = (HttpURLConnection) new URL(SITE + "version.json").openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(8000);
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new java.io.IOException("http");
        byte[] b = new byte[512];
        int n = 0, r;
        try (InputStream in = c.getInputStream()) { while (n < b.length && (r = in.read(b, n, b.length - n)) > 0) n += r; }
        final int no = new JSONObject(new String(b, 0, n, "UTF-8")).getInt("no");
        final long mine = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
        runOnUiThread(() -> web.evaluateJavascript(no > mine ? "window.mastaraUpdate&&window.mastaraUpdate(" + no + ")" : "window.mastaraLatest&&window.mastaraLatest(1)", null));
      } catch (Exception e) { runOnUiThread(() -> web.evaluateJavascript("window.mastaraLatest&&window.mastaraLatest(-1)", null)); }
      finally { if (c != null) c.disconnect(); }
    }).start();
  }

  private class Saver {
    /** ملف من ملفات البرنامج نفسه، عشان القراءة تشتغل في مسار منفصل والشاشة ما تقفش. */
    @JavascriptInterface public String asset(String name) {
      if (name == null || !name.matches("[A-Za-z0-9]+\\.js")) return "";
      try (InputStream in = getAssets().open("www/" + name)) {
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        return o.toString("UTF-8");
      } catch (Exception e) { return ""; }
    }
    @JavascriptInterface public void check() { checkUpdate(); }
    @JavascriptInterface public void update() {
      runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(SITE + "Mastara.apk?t=" + System.currentTimeMillis()))); } catch (Exception e) { Toast.makeText(MainActivity.this, "مفيش متصفح على الجهاز يفتح رابط التنزيل", Toast.LENGTH_LONG).show(); } });
    }
    @JavascriptInterface public void folder() {
      runOnUiThread(() -> { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), TREE); } catch (Exception e) { Toast.makeText(MainActivity.this, "الجهاز ده مش بيفتح فولدر. استخدم «اختار لوحات»", Toast.LENGTH_LONG).show(); } });
    }
    @JavascriptInterface public int open(String uri) {
      try {
        if (part != null) part.close();
        Uri u = Uri.parse(uri);
        if (!"content".equals(u.getScheme())) return -1;
        part = getContentResolver().openInputStream(u);
        return part == null ? -1 : 1;
      } catch (Exception e) { part = null; return -1; }
    }
    @JavascriptInterface public String part() {
      try {
        byte[] b = new byte[786432];
        int n = 0, r;
        while (n < b.length && (r = part.read(b, n, b.length - n)) > 0) n += r;
        if (n == 0) { part.close(); part = null; return ""; }
        return Base64.encodeToString(b, 0, n, Base64.NO_WRAP);
      } catch (Exception e) { return ""; }
    }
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
