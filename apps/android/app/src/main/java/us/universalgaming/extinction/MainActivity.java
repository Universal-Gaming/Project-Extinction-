package us.universalgaming.extinction;
import android.app.Activity;
import android.os.Bundle;
import android.os.Message;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.view.*;
import android.widget.*;
import java.util.Locale;
public class MainActivity extends Activity {
 private WebView web; private LinearLayout root,bar; private FrameLayout frame; private View custom; private WebChromeClient.CustomViewCallback customCallback;
 private boolean full=false, automatic=false; private LinearLayout controls;
 private static final String HOME="https://universal-gaming.github.io/Project-Extinction-/";
 static boolean allowed(String url){try{java.net.URI u=new java.net.URI(url);String h=u.getHost();if(h==null)return false;h=h.toLowerCase(Locale.ROOT);return "https".equalsIgnoreCase(u.getScheme())&&u.getUserInfo()==null&&u.getPort()==-1&&(h.equals("universalgaming.us")||h.endsWith(".universalgaming.us")||h.equals("universal-gaming.github.io"));}catch(Exception e){return false;}}
 private void external(String url){try{Uri u=Uri.parse(url);if("https".equals(u.getScheme())||"http".equals(u.getScheme()))startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}}
 private boolean route(String url){if(allowed(url))return false;external(url);return true;}
 private void button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setMinWidth(0);b.setMinimumWidth(0);controls.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->action.run());}
 private void fullscreen(boolean on){full=on;getWindow().getDecorView().setSystemUiVisibility(on?5894:0);bar.setVisibility(on?View.GONE:View.VISIBLE);}
 @Override public void onCreate(Bundle b){super.onCreate(b);
 root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff08090b);bar=new LinearLayout(this);root.addView(bar);Button toggle=new Button(this);toggle.setText("☰");bar.addView(toggle);controls=new LinearLayout(this);bar.addView(controls,new LinearLayout.LayoutParams(0,-2,1));toggle.setOnClickListener(v->controls.setVisibility(controls.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE));root.setOnApplyWindowInsetsListener((v,insets)->{if(android.os.Build.VERSION.SDK_INT>=30){android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(i.left,i.top,i.right,i.bottom);}else v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});frame=new FrameLayout(this);root.addView(frame,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
 web=new WebView(this);frame.addView(web,new FrameLayout.LayoutParams(-1,-1));web.setBackgroundColor(0xff08090b);
 button("Back",()->{if(web.canGoBack())web.goBack();});button("Next",()->{if(web.canGoForward())web.goForward();});button("Home",()->web.loadUrl(HOME));button("Reload",()->web.reload());button("Full",()->fullscreen(true));button("GPU",()->web.evaluateJavascript("JSON.stringify({webgpu:!!navigator.gpu,controllers:Array.from(navigator.getGamepads?.()||[]).filter(Boolean).length})",result->new android.app.AlertDialog.Builder(this).setTitle("Graphics diagnostics").setMessage(result).setPositiveButton("OK",null).show()));
 WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(true);
 web.setWebViewClient(new WebViewClient(){@Override public void onPageFinished(WebView v,String url){Uri u=Uri.parse(url);boolean map="universal-gaming.github.io".equals(u.getHost())&&u.getPath()!=null&&u.getPath().toLowerCase(Locale.ROOT).startsWith("/ugn-project-extintion-map/");if(map&&!full){automatic=true;fullscreen(true);}else if(!map&&automatic){automatic=false;fullscreen(false);}} @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return r.isForMainFrame()&&route(r.getUrl().toString());}});
 web.setWebChromeClient(new WebChromeClient(){
 @Override public boolean onCreateWindow(WebView v,boolean dialog,boolean gesture,Message msg){if(!gesture)return false;WebView popup=new WebView(MainActivity.this);popup.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView p,WebResourceRequest r){String url=r.getUrl().toString();if(allowed(url))web.loadUrl(url);else external(url);p.post(()->p.destroy());return true;}});((WebView.WebViewTransport)msg.obj).setWebView(popup);msg.sendToTarget();return true;}
 @Override public void onShowCustomView(View v,CustomViewCallback cb){if(custom!=null){cb.onCustomViewHidden();return;}custom=v;customCallback=cb;web.setVisibility(View.GONE);frame.addView(v,new FrameLayout.LayoutParams(-1,-1));fullscreen(true);}
 @Override public void onHideCustomView(){if(custom==null)return;frame.removeView(custom);custom=null;web.setVisibility(View.VISIBLE);fullscreen(false);customCallback.onCustomViewHidden();customCallback=null;}
 });
 web.setDownloadListener((url,ua,cd,mime,len)->external(url));if(b==null||web.restoreState(b)==null)web.loadUrl(HOME);
 }
 @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);super.onSaveInstanceState(b);}
 @Override public void onBackPressed(){if(custom!=null){web.getWebChromeClient().onHideCustomView();}else if(full)fullscreen(false);else if(web.canGoBack())web.goBack();else super.onBackPressed();}
}