const {app,BrowserWindow,shell}=require('electron');
const {nativeImage}=require('electron');
const icon=nativeImage.createFromDataURL('data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 32 32"><rect width="32" height="32" fill="#08090B"/><path d="M6 26L16 5l10 21h-5l-5-11-5 11z" fill="#B91C1C"/><rect x="14" y="21" width="4" height="5" fill="#E89B35"/></svg>'));
const HOME='https://universal-gaming.github.io/Project-Extinction-/';
function allowed(url){try{const u=new URL(url);return u.origin===new URL(HOME).origin&&u.pathname.startsWith('/Project-Extinction-/')}catch{return false}}
function external(url){if(/^https?:\/\//i.test(url))shell.openExternal(url)}
function open(){const win=new BrowserWindow({icon,width:1280,height:800,minWidth:360,minHeight:480,backgroundColor:'#08090b',autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});win.webContents.setWindowOpenHandler(({url})=>{external(url);return {action:'deny'}});win.webContents.on('will-navigate',(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});win.webContents.on('will-redirect',(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});win.loadURL(HOME)}
app.whenReady().then(open);app.on('window-all-closed',()=>app.quit());