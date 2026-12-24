// SPDX-License-Identifier: Apache-2.0
// Anchoris Labs 0.1 | https://anchoris.app/open-source
// Save as anchoris.mjs. Run: node anchoris.mjs
function kit(){
function check(ok,reason){if(!ok)throw Error(reason)}
function fields(o,names){check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join('|')===names.split(' ').sort().join('|'),'Unexpected or missing field')}
function bytes(s){check(typeof s==='string'&&s.trim()&&!/[\0-\x08\x0b-\x1f]/.test(s),'Invalid text');return encodeURIComponent(s).replace(/%../g,'x').length}
function validate(p){
 fields(p,'schemaVersion title maxBytes sources evidence')
 check(p.schemaVersion==='0.1'&&bytes(p.title)<=200&&Number.isInteger(p.maxBytes)&&p.maxBytes>0&&p.maxBytes<=48000,'Invalid pack header')
 check(Array.isArray(p.sources)&&p.sources.length>0&&p.sources.length<=100&&Array.isArray(p.evidence)&&p.evidence.length>0&&p.evidence.length<=200,'Invalid collection')
 const ids=new Set()
 for(const s of p.sources){
 fields(s,'id label');check(typeof s.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s.id)&&!ids.has(s.id)&&bytes(s.label)<=200&&!/[\\/\r\n]/.test(s.label),'Use unique IDs and short display labels');ids.add(s.id)
 }
 let used=0
 for(const e of p.evidence){fields(e,'sourceId location excerpt');check(ids.has(e.sourceId)&&bytes(e.location)<=120,'Unresolved citation');used+=bytes(e.excerpt)}
 check(used<=p.maxBytes,'Excerpt budget exceeded')
 return {used,remaining:p.maxBytes-used}
}
function render(p){
 validate(p)
 const literal=s=>s.split(/\r?\n/).map(line=>'    '+line).join('\n')
 return ['# Context pack',literal(p.title),...p.evidence.map(e=>literal(p.sources.find(s=>s.id===e.sourceId).label+' · '+e.location+'\n'+e.excerpt))].join('\n\n')
}
function parse(text,format){
 check(['md','csv','tsv'].includes(format)&&typeof text==='string'&&text.length<=2000000,'Expected small Markdown, CSV or TSV input')
 text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 if(format==='md')return text.split('\n').map((value,i)=>({line:i+1,value,heading:/^#{1,6} /.test(value)}))
 const sep=format==='csv'?',':'\t',rows=[]
 let row=[],val='',quoted=false,closed=false,line=1,start=1
 for(let i=0;i<text.length;i++){
 const c=text[i]
 if(quoted){if(c==='"'){if(text[i+1]==='"'){val+='"';i++}else{closed=true;quoted=false}}else{val+=c;if(c==='\n')line++}continue}
 if(c===sep||c==='\n'){row.push(val);val='';closed=false;if(c==='\n'){rows.push({line:start,row});row=[];start=++line}}
 else if(c==='"'&&!val&&!closed)quoted=true
 else{check(!closed&&c!=='"','Malformed cell');val+=c}
 }
 check(!quoted,'Unclosed quote')
 if(text&&!text.endsWith('\n'))rows.push({line:start,row:[...row,val]})
 return rows
}
function sumCents(rows,header){
 check(rows.length>1&&rows[0].row.filter(v=>v===header).length===1,'Missing or ambiguous header')
 const col=rows[0].row.indexOf(header)
 let total=0n
 for(const {row} of rows.slice(1)){check(row.length===rows[0].row.length&&/^-?\d{1,20}(\.\d{1,2})?$/.test(row[col]),'Invalid amount or row');const [whole,frac='']=row[col].split('.');total+=BigInt(whole+frac.padEnd(2,'0'))}
 return {cents:total.toString(),lines:rows.slice(1).map(r=>r.line)}
}
function score(expected,ranked,forbidden,k=5){
 check(Number.isInteger(k)&&k>0&&expected.length>0,'Invalid evaluation')
 const hits=new Set(ranked.slice(0,k)),truth=new Set(expected)
 return {recall:[...truth].filter(id=>hits.has(id)).length/truth.size,violations:[...new Set(ranked)].filter(id=>forbidden.includes(id))}
}
function inspectSkill(md){
 const h=md.replace(/\r\n/g,'\n').match(/^---\nname: ([a-z0-9]+(?:-[a-z0-9]+)*)\ndescription: ([^\n]+)\n---\n([\s\S]+)$/)
 check(h&&h[1].length<=64&&h[2].trim()&&h[3].trim(),'Expected simple name, description and instructions')
 return {name:h[1],description:h[2]}
}
return {validate,render,parse,sumCents,score,inspectSkill}
}
export const {validate,render,parse,sumCents,score,inspectSkill}=kit()
export const sample={
  "schemaVersion": "0.1",
  "title": "Atlas handoff",
  "maxBytes": 128,
  "sources": [
    {
      "id": "proposal",
      "label": "Sample signed proposal"
    },
    {
      "id": "discussion",
      "label": "Sample team discussion"
    }
  ],
  "evidence": [
    {
      "sourceId": "proposal",
      "location": "page 2",
      "excerpt": "Delivery on June 12 is confirmed."
    },
    {
      "sourceId": "discussion",
      "location": "message 4",
      "excerpt": "June 19 is proposed; no approval yet."
    }
  ]
}
function tests(){
 const assert=v=>{if(!v) throw Error('Check failed')}
 const rejects=fn=>{try{fn()}catch{return true}return false}
 assert(validate(sample).used===sample.evidence.reduce((n,e)=>n+Buffer.byteLength(e.excerpt),0))
 assert(render(sample).includes('page 2')&&render(sample).includes('message 4'))
 assert(rejects(()=>validate({...sample,maxBytes:1})))
 assert(rejects(()=>validate({...sample,token:'secret'})))
 assert(rejects(()=>validate({...sample,sources:sample.sources.concat(sample.sources)})))
 assert(rejects(()=>validate({...sample,evidence:[{...sample.evidence[0],sourceId:'missing'}]})))
 assert(validate({...sample,evidence:[{...sample.evidence[0],excerpt:'你'}]}).used===3)
 assert(parse('# Heading','md')[0].heading)
 assert(parse('a\tb','tsv')[0].row.length===2)
 assert(sumCents(parse('name,cost\n"a,b",1.23\n"c\nd",-0.02','csv'),'cost').cents==='121')
 assert(rejects(()=>parse('"oops','csv')))
 assert(rejects(()=>sumCents(parse('amount\n=1+2','csv'),'amount')))
 assert(score(['a','b'],['a','a','x'],['x']).recall===0.5)
 assert(score(['a'],['a','x'],['x'],1).violations.length===1)
 assert(inspectSkill('---\nname: sample\ndescription: Example\n---\nRead a citation.').name==='sample')
}
export {tests}
if(typeof process!=='undefined'&&process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1].split('/').map(encodeURIComponent).join('/')).href){tests();console.log('15 checks passed');console.log(render(sample))}
