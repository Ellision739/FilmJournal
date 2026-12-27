'use strict';
let seq=0, pending=new Map(), checking=false, demo=false
function native(op,arg=''){
    const id=++seq
    return new Promise((resolve,reject)=>{
        pending.set(id,{resolve,reject})
        window.chrome.webview.postMessage({id,op,arg})
    })
}
window.chrome.webview.addEventListener('message',({data:m})=>{
    const p=pending.get(m.id)
    if(!p) return
    pending.delete(m.id)
    if(m.error) p.reject(Error(m.error))
    else p.resolve(m.answer)
})
window.addEventListener('error',e=> reportError(e.message+' '+e.filename+':'+e.lineno))
window.addEventListener('unhandledrejection',e=> reportError(e.reason.stack||e.reason))
function reportError(error){
    if(checking) native('check','FAIL '+error)
    else {clearTimeout(toastTimer);let m=document.querySelector('#toast'); m.textContent=String(error);m.className='error visible'}
}
