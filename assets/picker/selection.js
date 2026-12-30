let fontsLoaded=false;
// pdfmake 0.2.20 and its bundled Roboto fonts are loaded only on demand.
function script(file){
  return new Promise((resolve,reject)=>{
    const tag=document.createElement('script');
    tag.src='/assets/picker/pdf/'+file;
    tag.onload=resolve;tag.onerror=reject;
    document.head.append(tag);
  });
}
async function picture(src){
  const image=new Image();
  image.src=src;
  try{
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=360;canvas.height=260;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,360,260);
    const scale=Math.min(360/image.width,260/image.height);
    const w=image.width*scale,h=image.height*scale;
    ctx.drawImage(image,(360-w)/2,(260-h)/2,w,h);
    return {image:canvas.toDataURL('image/jpeg',.9),width:115};
  }catch{return {text:'',width:115}}
}
export async function download(items,city,t,base){
  if(!window.pdfMake)await script('pdfmake.min.js');
  if(!fontsLoaded){await script('vfs_fonts.js');fontsLoaded=true}
  const dark='#191c20',orange='#ff791c';
  const bar=height=>({canvas:[{type:'rect',x:0,y:0,w:596,h:height,color:dark}]});
  const content=[];
  for(let index=0;index<items.length;index++){
    const item=items[index];
    if(index%3===0)content.push({
      pageBreak:index?'before':undefined,stack:[
        {text:t('ЗАПРОС ЦЕНЫ','CERERE DE OFERTĂ'),color:'#ad4600',bold:true,characterSpacing:1.5,fontSize:10},
        {text:t('Подборка оборудования','Selecție de echipamente'),bold:true,fontSize:25,margin:[0,6]},
        {text:t('Позиций','Poziții')+' · '+items.length+(city?'   /   '+city:''),color:'#535d67',margin:[0,0,0,14]}
      ]});
    const specs=Object.entries(item.specs).map(([k,v])=>k+' — '+v).filter(s=>s.length<=68).slice(0,2);
    content.push({columns:[
      await picture(item.image),
      {stack:[
        {text:item.kind||item.task,color:'#59616a',fontSize:10},
        {text:item.name,bold:true,fontSize:14,margin:[0,4]},
        ...specs.map(text=>({text,fontSize:10,color:'#444d56',lineHeight:1.2})),
        {text:t('Открыть на сайте','Vezi produsul')+' →',link:'https://garagetech.md'+base+item.id,bold:true,color:'#a94300',margin:[0,6,0,0]}
      ]},
      {text:item.qty,width:58,bold:true,alignment:'right',margin:[0,20,0,0]}
    ],columnGap:14,margin:[0,16,0,16]},
    {canvas:[{type:'line',x1:0,x2:523,y1:0,y2:0,lineWidth:.7,lineColor:'#d5dade'}]});
  }
  content.push({margin:[0,23,0,0],table:{widths:['*'],body:[[{fillColor:'#f3f5f6',margin:10,stack:[
    {text:t('Стоимость по запросу','Preț la cerere'),bold:true},
    {text:t('Отправьте подборку в GarageTech. Менеджер уточнит комплектацию и подготовит предложение с ценами и сроками поставки.','Trimiteți selecția la GarageTech. Un consultant va confirma configurația și va pregăti oferta cu prețuri și termene de livrare.'),margin:[0,5,0,0]}
  ]}]]},layout:{hLineWidth:()=>0,vLineWidth:i=>i===0?3:0,vLineColor:()=>orange}});
  const doc={pageSize:'A4',pageMargins:[36,104,36,66],defaultStyle:{fontSize:11,color:dark},
    header:[bar(75),{canvas:[{type:'rect',x:0,y:0,w:596,h:2,color:orange}]},
      {columns:[{stack:[{text:[{text:'/ ',color:orange},'GarageTech'],bold:true,fontSize:21},{text:'M O L D O V A',fontSize:7,margin:[13,0]}]},
        {text:'+373 78 2222 66\ngaragetech.md',alignment:'right',margin:[0,5]}],color:'white',margin:[36,-56,36,0]}],
    footer:(n,total)=>({margin:[0,18,0,0],stack:[bar(48),{columns:['GarageTech Moldova',{text:'logistic.protrack@gmail.com',alignment:'center'},{text:n+' / '+total,alignment:'right'}],margin:[36,-31,36,0],fontSize:10,color:'white'}]}),content};
  const blob=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('PDF timeout')),60000);
    window.pdfMake.createPdf(doc).getBlob(file=>{clearTimeout(timer);resolve(file)});
  });
  const link=document.createElement('a');
  link.download='GarageTech-'+document.documentElement.lang+'.pdf';
  link.href=URL.createObjectURL(blob);link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
