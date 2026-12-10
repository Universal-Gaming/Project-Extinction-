const {app,BrowserWindow,shell}=require('electron');
const HOME='https://universal-gaming.github.io/Project-Extinction-/';
function allowed(url){try{const u=new URL(url);return u.origin===new URL(HOME).origin&&u.pathname.startsWith('/Project-Extinction-/')}catch{return false}}
function external(url){if(/^https?:\/\//i.test(url))shell.openExternal(url)}
function open(){const win=new BrowserWindow({width:1280,height:800,minWidth:360,minHeight:480,backgroundColor:'#08090b',autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});win.webContents.setWindowOpenHandler(({url})=>{external(url);return {action:'deny'}});win.webContents.on('will-navigate',(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});win.webContents.on('will-redirect',(e,url)=>{if(!allowed(url)){e.preventDefault();external(url)}});win.loadURL(HOME)}
app.whenReady().then(open);app.on('window-all-closed',()=>app.quit());