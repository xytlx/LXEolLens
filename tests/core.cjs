'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = path.resolve(process.argv.find(v => /\.html$/i.test(v)) ||
  process.env.EOL_PAGE || path.join(__dirname,'../LXEolLens.html'));
const source = fs.existsSync(html) ? fs.readFileSync(html,'utf8') : '';
const script = source.match(/<script id="core">([\s\S]*?)<\/script>/)?.[1];
const engine = script && Function(script + '\nreturn {inspect, ending, body, rewrite, copyNames, archive};')();
const buf = s => new Uint8Array(Buffer.from(s));
function scan(text, name='note.txt', type='') {
  assert.ok(engine,'The release must contain the byte inspector');
  return engine.inspect(buf(text), name, type);
}
function endings(file) {
  return Array.from(file.ends,(_,i)=>engine.ending(file,i));
}
test('exact positions, empty lines, non-ASCII, inner BOM and unterminated tail', () => {
  const f = scan('\uFEFF北\r\n\n\r💧\r\na\uFEFFb');
  assert.equal(f.bom,true);
  assert.equal(f.missing,true);
  assert.deepEqual(endings(f),['CRLF','LF','CR','CRLF','NONE']);
  assert.deepEqual(Array.from(f.ends,(_,i)=>engine.body(f,i)),['北','','','💧','a\uFEFFb']);
  assert.deepEqual(f.counts,{CRLF:2,LF:1,CR:1});
  assert.equal(f.mixed,true);
});
test('no phantom lines or trailing break on empty, BOM only and unterminated input',()=>{
  for(const t of ['','\uFEFF']) {
    const f=scan(t);
    assert.equal(f.empty,true);
    assert.equal(f.missing,false);
    assert.deepEqual(endings(f),[]);
  }
  assert.deepEqual(endings(scan('\r\r\n\n')),['CR','CRLF','LF']);
  assert.deepEqual(endings(scan('x')),['NONE']);
  assert.equal(scan('x\n').missing,false);
});
test('suspected binary and invalid encodings are blocked even with misleading extensions',()=>{
  for (const [data,name,type] of [
    [[0xff,0xfe,65,0]],[[65,0,10]],[[0xC0,0xAF]],[[0xF0,0x9F]],[[27,10]],
    ['%PDF-1.4\r\n'],['GIF89a\n'],['text\n','x.bin'],['abc\n','a.txt','image/png'],
    [[0xef,0xbb,0xbf,255]],['X\u0085Y'],['x\n','p.exe'],['%PDF-1.6','x.txt'],
    ['+/v8-UTF-7\n'],['x\n','p.txt','text/plain;charset=shift_jis'],['x\n','p.txt','application/octet-stream']
  ]) {
    const f=scan(data,name,type);
    assert.ok(f.error, String(data));
    assert.throws(()=>engine.rewrite(f,'LF'));
  }
});
test('display limit never slices a UTF-8 code point or changes the saved data',()=>{
  const text='a'.repeat(511)+'星\r\nb';
  const f=scan(text);
  assert.equal(engine.body(f,0,512),'a'.repeat(511)+' …');
  assert.deepEqual(engine.rewrite(f,'LF'),buf(text.replace('\r\n','\n')));
});
test('all short arrangements of CR, LF and plain bytes match independent replacement',()=>{
  for(let n=0;n<3**6;n++){
    const input=n.toString(3).padStart(6,'0').replace(/\d/g,s=>['\r','\n','x'][s]);
    const f=scan(input);
    for(const [k,eol] of [['CRLF','\r\n'],['LF','\n'],['CR','\r']])
      assert.deepEqual(engine.rewrite(f,k),buf(input.replace(/\r\n?|\n/g,eol)));
  }
});
test('copy preserves original, BOM, non-EOL bytes, blank lines and final state',()=>{
  for(const text of ['\uFEFFa\r\n b \t\n\r海🪐\r\n!\uFEFF','\r\n\r\n','x\ry\n','x\n\r\n\r','a','\r\n\n\n','\uFEFF\uFEFFx\n']) {
    const f=scan(text);
    for(const [key,value] of Object.entries({CRLF:'\r\n',LF:'\n',CR:'\r'})) {
      assert.deepEqual(engine.rewrite(f,key),buf(text.replace(/\r\n|\r|\n/g,value)));
      assert.deepEqual(f.bytes,buf(text));
    }
    assert.throws(()=>engine.rewrite(f,'bad'));
  }
});
test('50 separate texts preserve exact exception positions and original bytes',()=>{
  for(let n=0;n<50;n++){
    const expected=Array.from({length:53},(_,i)=>i===52 && n%3===0?'NONE':n%2===0 && i===n?'CR':i===n+1?'CRLF':'LF');
    const text=expected.map((k,i)=>'行'+i+({CRLF:'\r\n',LF:'\n',CR:'\r',NONE:''})[k]).join('');
    const f=scan(text);
    assert.deepEqual(endings(f),expected);
    assert.equal(f.mixed,true);
    assert.deepEqual(f.bytes,buf(text));
  }
});
test('safe, bounded, distinct copy names, valid store-only ZIP structure and known CRC',()=>{
  const f=scan('123456789');
  const names=engine.copyNames(['a.txt','A.txt','../a.txt','\\x:?.csv','a\u202Eexe.txt','CON.txt','名'.repeat(200)+'.md','test.cmd'],'LF');
  assert.equal(new Set(names.map(n=>n.toLowerCase())).size,names.length);
  assert.match(names[0],/^a\.lf\.txt$/);
  assert.ok(names.every(n=>!/[\\/:?*\u202e]/i.test(n)&& !/^con\./i.test(n) && Buffer.byteLength(n)<250));
  assert.ok(names.at(-1).endsWith('.txt'));
  const zip=Buffer.from(engine.archive([{name:'图.txt',bytes:f.bytes}]));
  assert.equal(zip.readUInt32LE(0),0x04034b50);
  assert.equal(zip.readUInt16LE(6),0x800);
  assert.equal(zip.readUInt32LE(14),0xcbf43926);
  assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
  assert.equal(zip.readUInt32LE(zip.readUInt32LE(zip.length-6)),0x02014b50);
});
