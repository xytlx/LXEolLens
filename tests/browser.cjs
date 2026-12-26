'use strict';
// Development-only. Bring your own Playwright and locally installed desktop browsers.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const html=path.resolve(process.argv[2] || path.join(__dirname,'../LXEolLens.html'));
const evidence=process.env.EOL_EVIDENCE;
const sample=(name,text)=>({name,mimeType:'text/plain',buffer:Buffer.from(text)});
async function run(channel){
  const browser=await chromium.launch({channel});
  try {
    const context=await browser.newContext({offline:true,locale:'zh-CN',viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const page=await context.newPage(), errors=[];
    page.setDefaultTimeout(18000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url())) errors.push(r.url())});
    const find=s=>page.locator(s), click=s=>find(s).click(), attr=(s,k)=>find(s).getAttribute(k);
    const shot=async name=>{
      if(evidence) await page.screenshot({path:path.join(evidence,name+'.png'),fullPage:true});
    };
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const choose=async files=>{
      await find('#pick').setInputFiles(files);
      await find('body[aria-busy="false"]').waitFor();
    };
    const download=async()=>{
      const p=page.waitForEvent('download');
      await click('#save');
      const d=await p;
      const bytes=fs.readFileSync(await d.path());
      if(evidence) fs.writeFileSync(path.join(evidence,channel+'-'+d.suggestedFilename()),bytes);
      return bytes;
    };
    await page.goto(pathToFileURL(html).href);
    assert.equal(await attr('html','lang'),'en');
    assert.ok(await find('#files .file').count()>=4,'open a useful sample batch');
    assert.ok(await find('#lines tr').count()>=6);
    await fit();
    if(channel==='msedge') await shot('en');
    await page.setViewportSize({width:1280,height:720});
    assert.ok(await find('#review').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'primary action must fit at 720p');
    await page.setViewportSize({width:1440,height:900});
    await click('#zh');
    assert.equal(await attr('html','lang'),'zh-CN');
    if(channel==='chrome') await shot('zh');
    await page.reload();
    assert.equal(await attr('html','lang'),'zh-CN');
    await page.evaluate(()=>localStorage.setItem('LXEolLens.lang','xx'));
    await page.reload();
    assert.equal(await attr('html','lang'),'en');
    await find('#bars').focus();
    await page.keyboard.press('End');
    assert.equal(await attr('#lines tr.marked','data-line'),'12');
    await page.keyboard.press('Home');
    assert.equal(await attr('#lines tr.marked','data-line'),'1');
    await find('#filter').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'sheet');
    await find('#toSave').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'target');
    await click('#help');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'help');
    const original='\uFEFFa\r\n\n字\r🪐<b>test</b>';
    await choose([sample('mix.txt',original),sample('mix.txt','foo\r\n'),sample('nul.txt',[0,65]),sample('empty.txt',''),sample('bad.txt',[0xc0,0x99])]);
    assert.equal(await find('#files .file').count(),5);
    assert.equal(await find('#files input:disabled').count(),3);
    assert.deepEqual(await find('#lines tr').evaluateAll(rows=>rows.map(r=>r.dataset.kind)),['CRLF','LF','CR','NONE']);
    assert.ok((await find('#lines').innerText()).includes('<b>test</b>'));
    await click('#files .file:nth-child(1) input');
    await click('#kind-CR');
    assert.equal(await find('#lines tr').count(),1);
    assert.equal(await attr('#lines tr','data-line'),'3');
    await find('#target').selectOption('CRLF');
    await click('#zh');
    assert.equal(await find('#target').inputValue(),'CRLF');
    assert.equal(await attr('#lines tr','data-line'),'3');
    assert.equal(await find('#files input:checked').count(),1);
    await click('#review');
    assert.ok((await find('#summary').innerText()).includes('mix.crlf.txt'));
    await page.keyboard.press('Escape');
    await click('#review');
    assert.deepEqual(await download(),Buffer.from('\uFEFFa\r\n\r\n字\r\n🪐<b>test</b>'));
    await click('#en');
    await click('#files .file:nth-child(2) input');
    await find('#target').selectOption('LF');
    await click('#review');
    await shot(channel+'-preview');
    const zip=await download();
    assert.equal(zip.readUInt32LE(),0x04034b50);
    assert.ok(zip.includes(Buffer.from('\uFEFFa\n\n字\n🪐<b>test</b>')));
    assert.ok(zip.includes(Buffer.from('foo\n')));
    await click('#files .file:nth-child(3) button');
    await shot(channel+'-blocked');
    await click('#clear');
    assert.equal(await find('#files .file').count(),0);
    await shot(channel+'-empty');
    await click('#undo');
    assert.equal(await find('#files .file').count(),5);
    await click('#clear');
    const many=Array.from({length:50},(_,i)=>sample('record-'+i+'.txt','x\n'.repeat(i+1)+(i%2?'y\r\nz\n':'z\n')));
    await choose(many);
    assert.equal(await find('#files .file').count(),50);
    await find('#filter').selectOption('mixed');
    assert.equal(await find('#files .file').count(),25);
    for(let i=0;i<25;i++){
      await find('#files .file button').nth(i).click();
      await click('#kind-CRLF');
      assert.equal(await attr('#lines tr','data-line'),String(2*i+3));
    }
    await click('#all');
    assert.equal(await find('#files input:checked').count(),25);
    await click('#review');
    assert.equal(await find('#summary li').count(),25);
    const archive=await download();
    let offset=0;
    for(let i=1;i<50;i+=2){
      assert.equal(archive.readUInt32LE(offset),0x04034b50);
      const size=archive.readUInt32LE(offset+18);
      const dataAt=offset+30+archive.readUInt16LE(offset+26);
      assert.equal(archive.toString('utf8',offset+30,dataAt),'record-'+i+'.lf.txt');
      assert.equal(archive.toString('utf8',dataAt,dataAt+size),'x\n'.repeat(i+1)+'y\nz\n');
      offset=dataAt+size;
    }
    assert.equal(archive.readUInt32LE(offset),0x02014b50);
    await click('#clear');
    await page.evaluate(()=>{
      const dt=new DataTransfer();
      dt.items.add(new File(['a\r\nb\rc\n'],'drop.txt'));
      document.body.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));
    });
    await find('#files .file').waitFor();
    assert.ok((await find('#files').innerText()).includes('drop.txt'));
    await choose([sample('长'.repeat(130)+'.txt','x'.repeat(6000)+'\nline\n'.repeat(200))]);
    await find('#files .file button').last().click();
    await click('#next');
    assert.ok(Number(await find('#lines tr').first().getAttribute('data-line'))>1);
    for(const [width,height] of [[1280,720],[1024,768],[720,450]]){
      await page.setViewportSize({width,height});
      for(const lang of ['zh','en']){
        await click('#'+lang);
        await fit();
        if(width===720 && lang==='zh') await shot(channel+'-narrow');
      }
    }
    await page.evaluate(()=>document.querySelector('#zh').focus());
    await page.keyboard.press('Enter');
    assert.equal(await attr('html','lang'),'zh-CN');
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await page.reload();
    assert.equal(await attr('html','lang'),'en');
    await click('#zh');
    assert.equal(await attr('html','lang'),'zh-CN');
    await page.reload();
    assert.equal(await attr('html','lang'),'en');
    assert.deepEqual(errors,[]);
    console.log(channel,browser.version(),'PASS offline, bilingual, review, copies, 50 files, keyboard and layout');
  } finally { await browser.close() }
}
(async()=>{for(const c of process.argv.slice(3).length?process.argv.slice(3):['msedge','chrome']) await run(c)})()
.catch(e=>{console.error(e);process.exitCode=1});
