import {webkit, devices} from 'playwright';
import assert from 'node:assert/strict';
const url = process.argv[2];
if (!url) throw Error('Usage: node mobile-regression.mjs DEMO_URL');
const browser = await webkit.launch();
const equal = (a,b,label) => assert.equal(a,b,label);
async function scrollState(header) {
  return header.evaluate(el => {const w=el.closest('.table-scroll'); return {x:w.scrollLeft,y:w.scrollTop};});
}
async function sort(header, numeric, vertical=false) {
  await header.scrollIntoViewIfNeeded();
  await header.evaluate((el,vertical) => {
    const w=el.closest('.table-scroll');
    const r=el.getBoundingClientRect(), b=w.getBoundingClientRect();
    w.scrollLeft += r.left+r.width/2-b.left-b.width/2;
    if(vertical) w.scrollTop=Math.min(80,w.scrollHeight-w.clientHeight);
  },vertical);
  const before=await scrollState(header);
  assert(before.x>20,'must exercise horizontal overflow');
  if(vertical) assert(before.y>0,'must exercise vertical overflow');
  for(const direction of ['ascending','descending']){
    await header.tap();
    await header.locator('..').waitFor();
    equal(await header.locator('..').getAttribute('aria-sort'),direction,'sort direction');
    await header.page().waitForTimeout(300);
    const after=await scrollState(header);
    assert(Math.abs(before.x-after.x)<=2 && Math.abs(before.y-after.y)<=2,
      'scroll changed: '+JSON.stringify({before,after}));
    const values=await header.evaluate(el=>{
      const th=el.closest('th'), table=th.closest('table');
      return [...table.tBodies[0].rows].map(r=>r.cells[th.cellIndex].textContent.trim());
    });
    const parsed=values.filter(v=>v && v!=='—').map(v=>numeric?Number(v.replaceAll(',','').replace('€','').replace('%','')):v);
    assert(parsed.length>1 && new Set(parsed).size>1,'need distinct values');
    if(numeric) assert(parsed.every(Number.isFinite),'non-numeric cell');
    const cmp=(a,b)=>numeric?a-b:a.localeCompare(b,'en',{numeric:true,sensitivity:'base'});
    assert(parsed.every((v,i)=>!i || (direction==='ascending'?1:-1)*cmp(parsed[i-1],v)<=0),'rows not sorted '+direction);
  }
}
try {
 for(const profile of ['iPhone 13','iPhone SE']){
  const page=await browser.newPage(devices[profile]);
  try {
   await page.goto(url);
   await page.getByText('Browser Python connected',{exact:true}).waitFor({timeout:180000});
   await page.locator('#candidate-map').waitFor();
   const menu=page.locator('#menu'), sidebar=page.locator('#scenario-sidebar'), backdrop=page.locator('.sidebar-backdrop');
   await menu.tap(); equal(await menu.getAttribute('aria-expanded'),'true');
   await sidebar.locator('.brand').tap(); equal(await menu.getAttribute('aria-expanded'),'true');
   await backdrop.tap({position:{x:page.viewportSize().width-12,y:120}});
   equal(await menu.getAttribute('aria-expanded'),'false'); assert(await backdrop.isHidden());
   await menu.tap(); equal(await menu.getAttribute('aria-expanded'),'true');
   await backdrop.tap({position:{x:page.viewportSize().width-12,y:120}});
   console.log(profile,'sidebar PASS');
   await page.locator('[data-bg="cooling"]').tap();
   await page.getByText('Cooling demand is not included in the default heating scenario.',{exact:false}).waitFor();
   assert((await page.getByText('Select a cooling-inclusive energy objective',{exact:false}).count())>0);
   equal(await page.getByText('This older snapshot has no cooling map',{exact:false}).count(),0);
   await page.locator('[data-bg="heat"]').tap();
   equal(await page.getByText('Cooling demand is not included in the default heating scenario.',{exact:false}).count(),0);
   console.log(profile,'cooling PASS');
   await sort(page.locator('[data-sort-candidate="npv_meur"]').first(),true,true);
   await sort(page.locator('[data-sort-candidate="system"]').first(),false,true);
   console.log(profile,'candidate sorting PASS');
   const map=page.locator('#candidate-map'), popup=page.locator('#candidate-map + .map-tooltip');
   await map.scrollIntoViewIfNeeded();
   const selected=await page.locator('.selectionline').innerText();
   const coords=selected.match(/·\s*([\d.]+),\s*([\d.]+) km/);
   assert(coords,'selected map coordinates unavailable');
   const point=await map.evaluate((el,xy)=>{
     const {width:w,height:h}=el.getBoundingClientRect(), m=Math.min(w-64,h-49);
     return {x:42+(w-42-15-m)/2+xy[0]/20*m,y:14+(20-xy[1])/20*m};
   },[Number(coords[1]),Number(coords[2])]);
   await map.tap({position:point}); await popup.waitFor();
   const initial=await popup.innerText(); assert(initial.includes('NPV'));
   await page.waitForTimeout(1000); assert(await popup.isVisible()); equal(await popup.innerText(),initial);
   await page.getByRole('heading',{name:'Decision cockpit',exact:true}).tap(); assert(await popup.isHidden());
   console.log(profile,'map popup PASS');
   await page.locator('[data-tab="6"]').tap();
   const ordinary=page.locator('.table-scroll table').filter({has:page.locator('th').filter({hasText:'Heating (MWh)'})});
   const header=ordinary.locator('th').filter({hasText:'Heating (MWh)'}).locator('.sort-header');
   await header.waitFor({timeout:60000});
   await sort(header,true);
   console.log(profile,'ordinary sorting PASS');
  } catch(error) {
   await page.screenshot({path:'mobile-'+profile.replaceAll(' ','-')+'.png',fullPage:true}).catch(()=>{});
   throw error;
  } finally {await page.close();}
 }
} finally {await browser.close();}
