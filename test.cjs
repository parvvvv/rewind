const vm=require('node:vm'), assert=require('node:assert/strict'),fs=require('node:fs')
const elements={}, get=k=>elements[k]??={click(){this.onclick?.()}}
let output
const ctx=new Proxy({}, {get:()=>()=>{}})
const canvas={getContext:()=>ctx,toDataURL:()=>'data:image/jpeg;base64,AA=='}
const document={getElementById:get,querySelector:k=>k==='canvas'?canvas:get(k),createElement:get}
const env=vm.createContext({document,Image:class{},Blob,URL:{createObjectURL:b=>output=b},setTimeout:()=>1,clearInterval(){},navigator:{mediaDevices:{getDisplayMedia:async()=>{throw Error('cancel')}}}})
const run=code=>vm.runInContext(code,env)
run(fs.readFileSync('app.js','utf8'))
async function check(){
 get('steps').value='<example> & test'
 await get('start').onclick()
 assert.equal(get('steps').value,'<example> & test')
 run('for(let i=0;i<150;i++)pushFrame(200*i)')
 assert.equal(run('frames.length'),100)
 run('pushFrame(60000)')
 assert.equal(run('frames.length'),1)
 run('pushFrame(60200);freeze()')
 get('save').click();assert.equal(output,undefined)
 get('mark').click();get('save').click()
 const html=await output.text()
 assert(html.includes('&lt;example> &amp; test'))
 const buttons=[get('first'),get('second')]
 document.images=[{}];document.querySelectorAll=()=>buttons
 vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],{document,clearTimeout(){},setTimeout(){}})
 assert.equal(get('span').textContent,'0.2 s')
 buttons[0].onclick();assert.equal(get('span').textContent,'0.0 s')
 console.log('Passed cancellation, retention, marking, escaping and offline viewer checks')
}
check().catch(e=>{console.error(e);process.exitCode=1})
