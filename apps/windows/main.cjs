const {app,BrowserWindow,shell,Menu,nativeImage}=require('electron');
const icon=nativeImage.createFromDataURL('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 32 32"><rect width="32" height="32" fill="#08090B"/><path d="M6 26L16 5l10 21h-5l-5-11-5 11z" fill="#B91C1C"/><rect x="14" y="21" width="4" height="5" fill="#E89B35"/></svg>'));
const HOME='https://universal-gaming.github.io/Project-Extinction-/';
function allowed(url){try{const u=new URL(url),h=u.hostname;return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(h==='universalgaming.us'||h.endsWith('.universalgaming.us')||h==='universal-gaming.github.io')}catch{return false}}
function external(url){try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))shell.openExternal(u.href).catch(()=>{})}catch{}}
function open(){
 const win=new BrowserWindow({icon,width:1280,height:800,minWidth:360,minHeight:480,backgroundColor:'#08090b',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
 const wc=win.webContents;
 wc.setWindowOpenHandler(({url})=>{if(allowed(url))wc.loadURL(url).catch(()=>{});else external(url);return {action:'deny'}});
 for(const event of ['will-navigate','will-redirect'])wc.on(event,(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});
 wc.session.setPermissionRequestHandler((_w,_p,callback)=>callback(false));
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Navigate',submenu:[
 {label:'Back',accelerator:'Alt+Left',click:()=>{if(wc.navigationHistory.canGoBack())wc.navigationHistory.goBack()}},
 {label:'Forward',accelerator:'Alt+Right',click:()=>{if(wc.navigationHistory.canGoForward())wc.navigationHistory.goForward()}},
 {label:'Home',accelerator:'Alt+Home',click:()=>win.loadURL(HOME)},
 {label:'Refresh',accelerator:'Ctrl+R',click:()=>wc.reload()},
 {label:'Fullscreen',accelerator:'F11',click:()=>win.setFullScreen(!win.isFullScreen())}, {label:'GPU diagnostics',click:async()=>{const result=await wc.executeJavaScript('(async()=>({webgpu:!!navigator.gpu,adapter:!!(await navigator.gpu?.requestAdapter()),controllers:Array.from(navigator.getGamepads?.()||[]).filter(Boolean).length}))()').catch(()=>({webgpu:false}));require('electron').dialog.showMessageBox(win,{message:'Graphics diagnostics',detail:JSON.stringify(result,null,2)})}}]}]));
 const mapURL=url=>{try{const u=new URL(url);return u.hostname==='universal-gaming.github.io'&&u.pathname.toLowerCase().startsWith('/ugn-project-extintion-map/')}catch{return false}};
 let automatic=false;
 function sync(_event,url){if(mapURL(url)){if(!win.isFullScreen()){automatic=true;win.setFullScreen(true)}}else if(automatic){automatic=false;win.setFullScreen(false)}}
 wc.on('did-navigate',sync);wc.on('did-navigate-in-page',sync);
 win.on('enter-full-screen',()=>win.setMenuBarVisibility(false));win.on('leave-full-screen',()=>{automatic=false;win.setMenuBarVisibility(true)});
 win.loadURL(HOME);
}
app.whenReady().then(open);app.on('window-all-closed',()=>app.quit());
