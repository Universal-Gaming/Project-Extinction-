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
 private final PageLoadState loadState=new PageLoadState(HOME);
 private LinearLayout recoveryPanel; private WebChromeClient chrome;
 static boolean allowed(String url){return PageLoadState.allowed(url);}
 private void hideFailure(){if(recoveryPanel!=null)recoveryPanel.setVisibility(View.GONE);web.setVisibility(View.VISIBLE);}
 private void load(String url){if(!loadState.start(url))return;hideFailure();web.loadUrl(url);}
 private void showFailure(){if(custom!=null)chrome.onHideCustomView();automatic=false;fullscreen(false);web.setVisibility(View.INVISIBLE);recoveryPanel.setVisibility(View.VISIBLE);}
 private void recoveryButton(String text,Runnable action){Button b=new Button(this);b.setText(text);b.setAllCaps(false);recoveryPanel.addView(b);b.setOnClickListener(v->action.run());}
 private void createRecoveryPanel(){recoveryPanel=new LinearLayout(this);recoveryPanel.setOrientation(LinearLayout.VERTICAL);recoveryPanel.setGravity(Gravity.CENTER);recoveryPanel.setBackgroundColor(0xff08090b);int p=(int)(24*getResources().getDisplayMetrics().density);recoveryPanel.setPadding(p,p,p,p);TextView message=new TextView(this);message.setText("This page could not be loaded.\nCheck your connection and try again.");message.setTextColor(0xffeeeeee);message.setTextSize(20);message.setGravity(Gravity.CENTER);recoveryPanel.addView(message);recoveryButton("Retry",()->load(loadState.retryUrl()));recoveryButton("Home",()->load(HOME));frame.addView(recoveryPanel,new FrameLayout.LayoutParams(-1,-1));recoveryPanel.setVisibility(View.GONE);}
 private void external(String url){try{Uri u=Uri.parse(url);if("https".equals(u.getScheme())||"http".equals(u.getScheme()))startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}}
 private boolean route(String url){if(allowed(url))return false;external(url);return true;}
 private void button(String label,Runnable action){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setMinWidth(0);b.setMinimumWidth(0);controls.addView(b,new LinearLayout.LayoutParams(0,-2,1));b.setOnClickListener(v->action.run());}
 private void fullscreen(boolean on){full=on;getWindow().getDecorView().setSystemUiVisibility(on?5894:0);bar.setVisibility(on?View.GONE:View.VISIBLE);}
 @Override public void onCreate(Bundle b){super.onCreate(b);
 root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xff08090b);bar=new LinearLayout(this);root.addView(bar);Button toggle=new Button(this);toggle.setText("☰");bar.addView(toggle);controls=new LinearLayout(this);bar.addView(controls,new LinearLayout.LayoutParams(0,-2,1));toggle.setOnClickListener(v->controls.setVisibility(controls.getVisibility()==View.VISIBLE?View.GONE:View.VISIBLE));root.setOnApplyWindowInsetsListener((v,insets)->{if(android.os.Build.VERSION.SDK_INT>=30){android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(i.left,i.top,i.right,i.bottom);}else v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});frame=new FrameLayout(this);root.addView(frame,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
 web=new WebView(this);frame.addView(web,new FrameLayout.LayoutParams(-1,-1));web.setBackgroundColor(0xff08090b);
 createRecoveryPanel();
 button("Back",()->{if(web.canGoBack())web.goBack();});button("Next",()->{if(web.canGoForward())web.goForward();});button("Home",()->load(HOME));button("Reload",()->{if(loadState.isFailed())load(loadState.retryUrl());else web.reload();});button("Full",()->fullscreen(true));button("GPU",()->web.evaluateJavascript("JSON.stringify({webgpu:!!navigator.gpu,controllers:Array.from(navigator.getGamepads?.()||[]).filter(Boolean).length})",result->new android.app.AlertDialog.Builder(this).setTitle("Graphics diagnostics").setMessage(result).setPositiveButton("OK",null).show()));
 WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(true);
 web.setWebViewClient(new WebViewClient(){
 @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap favicon){if(loadState.start(url))hideFailure();}
 @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(loadState.fail(r.getUrl().toString(),r.isForMainFrame()))showFailure();}
 @Override public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e){if(e.getStatusCode()>=400&&loadState.fail(r.getUrl().toString(),r.isForMainFrame()))showFailure();}
 @Override public void onPageFinished(WebView v,String url){if(loadState.isFailed()||!loadState.isCurrent(url))return;Uri u=Uri.parse(url);boolean map="universal-gaming.github.io".equals(u.getHost())&&u.getPath()!=null&&u.getPath().toLowerCase(Locale.ROOT).startsWith("/ugn-project-extintion-map/");if(map&&!full){automatic=true;fullscreen(true);}else if(!map&&automatic){automatic=false;fullscreen(false);}}
 @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String url=r.getUrl().toString();if(r.isForMainFrame()&&r.isRedirect()&&allowed(url))loadState.start(url);return r.isForMainFrame()&&route(url);}});
 chrome=new WebChromeClient(){
 @Override public boolean onCreateWindow(WebView v,boolean dialog,boolean gesture,Message msg){if(!gesture)return false;WebView popup=new WebView(MainActivity.this);popup.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView p,WebResourceRequest r){String url=r.getUrl().toString();if(allowed(url))load(url);else external(url);p.post(()->p.destroy());return true;}});((WebView.WebViewTransport)msg.obj).setWebView(popup);msg.sendToTarget();return true;}
 @Override public void onShowCustomView(View v,CustomViewCallback cb){if(custom!=null){cb.onCustomViewHidden();return;}custom=v;customCallback=cb;web.setVisibility(View.GONE);frame.addView(v,new FrameLayout.LayoutParams(-1,-1));fullscreen(true);}
 @Override public void onHideCustomView(){if(custom==null)return;frame.removeView(custom);custom=null;web.setVisibility(View.VISIBLE);fullscreen(false);customCallback.onCustomViewHidden();customCallback=null;}
 };web.setWebChromeClient(chrome);
 web.setDownloadListener((url,ua,cd,mime,len)->external(url));if(b!=null&&b.containsKey("recoveryUrl"))load(b.getString("recoveryUrl",HOME));else if(b==null||web.restoreState(b)==null)load(HOME);
 }
 @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);if(loadState.isFailed())b.putString("recoveryUrl",loadState.retryUrl());super.onSaveInstanceState(b);}
 @Override public void onBackPressed(){if(custom!=null){chrome.onHideCustomView();}else if(full)fullscreen(false);else if(web.canGoBack())web.goBack();else if(loadState.isFailed()&&!HOME.equals(loadState.retryUrl()))load(HOME);else super.onBackPressed();}
 @Override protected void onDestroy(){if(web!=null){web.stopLoading();frame.removeView(web);web.destroy();}super.onDestroy();}
}
