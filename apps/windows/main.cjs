const {app,BrowserWindow,shell,Menu,nativeImage,dialog}=require('electron');
const path=require('node:path');
const fs=require('node:fs');
const {HOME,allowed,isMapUrl}=require('./navigation.cjs');
const {attachLoadRecovery}=require('./recovery.cjs');
app.setName('Project Extinction Preview');
const previewData=path.join(app.getPath('appData'),'Project Extinction Preview');
fs.mkdirSync(previewData,{recursive:true});
app.setPath('userData',previewData);
app.setAppUserModelId('us.universalgaming.extinction.preview');
const icon=nativeImage.createFromPath(require('node:path').join(__dirname,'icon.png'));
function external(url){try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))shell.openExternal(u.href).catch(()=>{})}catch{}}
function open(){
 const win=new BrowserWindow({icon,width:1280,height:800,minWidth:360,minHeight:480,backgroundColor:'#08090b',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
 const wc=win.webContents;
 const recovery=attachLoadRecovery({window:win,dialog,home:HOME,isAllowed:allowed});
 wc.setWindowOpenHandler(({url})=>{if(allowed(url))void recovery.load(url);else external(url);return {action:'deny'}});
 for(const event of ['will-navigate','will-redirect'])wc.on(event,(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});
 wc.session.setPermissionRequestHandler((_w,_p,callback)=>callback(false));
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Navigate',submenu:[
 {label:'Back',accelerator:'Alt+Left',click:()=>{if(wc.navigationHistory.canGoBack())wc.navigationHistory.goBack()}},
 {label:'Forward',accelerator:'Alt+Right',click:()=>{if(wc.navigationHistory.canGoForward())wc.navigationHistory.goForward()}},
 {label:'Home',accelerator:'Alt+Home',click:()=>{void recovery.load(HOME)}},
 {label:'Refresh',accelerator:'Ctrl+R',click:()=>wc.reload()},
 {label:'Fullscreen',accelerator:'F11',click:()=>win.setFullScreen(!win.isFullScreen())}, {label:'GPU diagnostics',click:async()=>{const result=await wc.executeJavaScript('(async()=>({webgpu:!!navigator.gpu,adapter:!!(await navigator.gpu?.requestAdapter()),controllers:Array.from(navigator.getGamepads?.()||[]).filter(Boolean).length}))()').catch(()=>({webgpu:false}));require('electron').dialog.showMessageBox(win,{message:'Graphics diagnostics',detail:JSON.stringify(result,null,2)})}}]}]));
 const mapURL=isMapUrl;
 let automatic=false;
 function sync(_event,url){if(mapURL(url)){if(!win.isFullScreen()){automatic=true;win.setFullScreen(true)}}else if(automatic){automatic=false;win.setFullScreen(false)}}
 wc.on('did-navigate',sync);wc.on('did-navigate-in-page',sync);
 win.on('enter-full-screen',()=>win.setMenuBarVisibility(false));win.on('leave-full-screen',()=>{automatic=false;win.setMenuBarVisibility(true)});
 void recovery.load(HOME);
}
app.whenReady().then(open);app.on('window-all-closed',()=>app.quit());
