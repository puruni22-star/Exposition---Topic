// 사용법: node build_docx.js 출력.docx 표지그림.png [쪽번호.json]
const fs=require('fs'),X=require('docx'),D=require('./content');
const {Paragraph:P,TextRun:T,Table,TableRow,TableCell,WidthType:W,ShadingType,BorderStyle:BS,AlignmentType:A,HeadingLevel:H,VerticalAlign:VA}=X;
const [,,out,cover,pgf]=process.argv,pg=pgf?JSON.parse(fs.readFileSync(pgf)):{};
const F="맑은 고딕",G="2F7044",DP="173627",LM="D3EA6C",MI="EEF5E8",SL="FFF4D9",GR="F1F2F1",LN="D5DFD3",INK="1A241D",FULL=9070;
const font={ascii:F,hAnsi:F,eastAsia:F,cs:F};
const runs=(s,o={})=>s.split(/\*\*/).filter((x,i)=>x||i%2).map((x,i,a)=>x).length?s.split('**').map((x,i)=>x?new T({text:x,bold:i%2?true:o.bold,...o,...(i%2?{bold:true}:{})}):null).filter(Boolean):[];
const L=(n,b=0,a=0)=>({line:n*20,lineRule:"exact",before:b*20,after:a*20});
const para=(s,o={},r={})=>new P({spacing:L(21,0,9),...o,children:runs(s,r)});
const none={style:BS.NONE,size:0,color:"auto"},NB={top:none,bottom:none,left:none,right:none,insideHorizontal:none,insideVertical:none};
const gap=n=>new P({keepNext:n===4,spacing:L(n),children:[]});
const box=(kids,fill,borders=NB)=>[gap(4),new Table({width:{size:FULL,type:W.DXA},columnWidths:[FULL],borders,rows:[new TableRow({cantSplit:true,children:[new TableCell({width:{size:FULL,type:W.DXA},borders:borders===NB?undefined:borders,shading:fill?{type:ShadingType.CLEAR,fill,color:"auto"}:undefined,margins:{top:150,bottom:150,left:260,right:260},children:kids})]})]}),gap(8)];
const label=(s,c)=>new P({keepNext:true,spacing:L(16,0,3),children:[new T({text:s,bold:true,size:19,color:c})]});
const sayB=k=>box([label("이렇게 말해 보세요",G),para("“"+D.say[k]+"”",{spacing:L(20)},{bold:true,color:DP})],MI,{...NB,left:{style:BS.SINGLE,size:36,color:G}});
let nl=0;const lists=[];
const table=(hd,rows,w)=>{const cw=w.map(x=>Math.round(FULL*x/100));cw[cw.length-1]+=FULL-cw.reduce((a,b)=>a+b);
 const ln={style:BS.SINGLE,size:4,color:LN};
 const cell=(s,i,o={},h,k)=>new TableCell({width:{size:cw[i],type:W.DXA},verticalAlign:VA.CENTER,margins:{top:90,bottom:90,left:150,right:120},shading:h?{type:ShadingType.CLEAR,fill:DP,color:"auto"}:undefined,children:[para(s,{keepNext:!!k,spacing:L(18)},{size:21,...o})]});
 return [gap(4),new Table({width:{size:FULL,type:W.DXA},columnWidths:cw,borders:{...NB,bottom:ln,insideHorizontal:ln},rows:[...(hd?[new TableRow({tableHeader:true,cantSplit:true,children:hd.map((s,i)=>cell(s,i,{color:"FFFFFF",bold:true},1,1))})]:[]),...rows.map((r,j)=>new TableRow({cantSplit:true,children:r.map((s,i)=>cell(s,i,i?{}:{bold:true,color:G},0,j<rows.length-1))}))]}),gap(8)]};
const h3=s=>new P({heading:H.HEADING_2,children:[new T(s)]});
const B={
 p:b=>[para(b[1])],lead:b=>[para(b[1],{keepNext:true,spacing:L(23,0,12)},{size:26,bold:true,color:DP})],h:b=>[h3(b[1])],
 steps:b=>{const ref="s"+(++nl);lists.push(ref);return b[1].map(x=>para(x,{numbering:{reference:ref,level:0},spacing:L(20,0,6)}))},
 list:b=>b[1].map(x=>para(x,{numbering:{reference:"bul",level:0},spacing:L(20,0,5)})),
 say:b=>sayB(b[1]),
 reply:b=>{const s={style:BS.SINGLE,size:8,color:DP};return box([label(b[1],DP),...b[2].map(r=>r[0]?new P({spacing:L(19,3,3),indent:{left:1500,hanging:1500},tabStops:[{type:"left",position:1500}],children:[new T({text:r[0],bold:true,color:G,size:21}),new T({text:"\t"+r[1],size:21})]}):para(r[1],{spacing:L(20,2,2)}))],null,{top:s,bottom:s,left:s,right:s})},
 tip:b=>box([label("도움말","8A5A00"),para(b[1],{spacing:L(20)})],SL),
 note:b=>box([label("편집자 주","4A544C"),para(b[1],{spacing:L(20)})],GR),
 table:b=>table(b[1],b[2],b[3]),
 phrases:b=>b[1].flatMap(([t,ks])=>[h3(t),...ks.map((k,i)=>new P({keepLines:true,spacing:L(20,0,8),indent:{left:240},border:{left:{style:BS.SINGLE,size:18,color:LM,space:10}},children:[new T("“"+D.say[k]+"”")]}))]),
};
const fresh=["intro","overview","install","phrases"]; // 새 쪽에서 시작하는 장. 나머지는 구분선을 두고 이어진다
const chap=c=>[
 new P({heading:H.HEADING_1,...(fresh.includes(c.id)?{pageBreakBefore:true}:{spacing:L(32,34,6),border:{top:{style:BS.SINGLE,size:18,color:LM,space:16}}}),children:[new X.Bookmark({id:c.id,children:[...(c.num||c.appendix?[new T({text:(c.num?c.num+"장":c.appendix)+"  ",color:G})]:[]),new T(c.title)]})]}),
 ...(c.time?[new P({keepNext:true,spacing:L(16,0,14),children:[new X.ExternalHyperlink({link:`${D.video}?t=${c.t}`,children:[new T({text:`영상 ${c.time}부터 보기`,size:19,color:G,underline:{}})]})]})]:[]),
 ...c.blocks.flatMap(b=>B[b[0]](b))];
const body=D.chapters.flatMap(chap);
const toc=[new P({pageBreakBefore:true,spacing:L(34,0,18),children:[new T({text:"차례",bold:true,size:44,color:DP})]}),
 ...D.chapters.concat([{id:"refs",title:"출처와 참고 자료"}]).map(c=>new P({spacing:L(21,5,5),border:{bottom:{style:BS.SINGLE,size:4,color:LN,space:4},between:{style:BS.SINGLE,size:4,color:LN,space:4}},tabStops:[{type:"left",position:1000},{type:"right",position:FULL}],children:[new X.InternalHyperlink({anchor:c.id,children:[new T({text:c.num?c.num+"장":c.appendix||"",bold:true,color:G}),new T({text:"\t"+c.title})]}),new T("\t"),new X.SimpleField(`PAGEREF ${c.id} \\h`,String(pg[c.id]||""))]}))];
const front=[
 new P({spacing:{before:0,after:0},children:[new X.ImageRun({type:"png",data:fs.readFileSync(cover),transformation:{width:800,height:645},altText:{title:"표지 그림",description:"소리의 파형이 새해 일출로 이어지는 그림",name:"cover"},floating:{horizontalPosition:{relative:"page",offset:0},verticalPosition:{relative:"page",offset:0},behindDocument:true,wrap:{type:X.TextWrappingType.TOP_AND_BOTTOM}}})]}),
 new P({spacing:L(58,20,10),children:[new T({text:D.title,bold:true,size:92,color:DP})]}),
 new P({spacing:L(26,0,14),children:[new T({text:D.subtitle,bold:true,size:30,color:G})]}),
 new P({spacing:L(20,0,30),children:[new T({text:D.desc})]}),
 new P({spacing:L(17),children:[new T({text:"원본 영상: 유튜브 채널 ‘시니어 제이린’",size:20,color:"566259"})]}),
];
const refs=[new P({heading:H.HEADING_2,spacing:{...L(24,30,8)},children:[new X.Bookmark({id:"refs",children:[new T("출처와 참고 자료")]})]}),para("원본: "+D.source,{spacing:L(18,0,8)},{size:20}),
 ...D.refs.map(r=>new P({numbering:{reference:"bul",level:0},spacing:L(18,0,4),children:[new T({text:r[0]+", ",size:20}),new X.ExternalHyperlink({link:r[2],children:[new T({text:r[1],size:20,color:G,underline:{}})]})]})),para(D.colophon,{spacing:L(18,8,0)},{size:20,color:"566259"})];
const mg={top:1300,bottom:1200,left:1418,right:1418,header:640,footer:560};
const lv=(format,text)=>[{level:0,format,text,alignment:A.LEFT,style:{paragraph:{indent:{left:480,hanging:480}},run:{bold:true,color:G,font}}}];
const doc=new X.Document({title:D.title,subject:D.subtitle,description:D.desc,creator:"",lastModifiedBy:"",
 styles:{default:{document:{run:{font,size:24,color:INK,language:{value:"ko-KR",eastAsia:"ko-KR"}}},
  heading1:{run:{font,size:42,bold:true,color:DP},paragraph:{spacing:L(32,0,6),keepNext:true}},
  heading2:{run:{font,size:27,bold:true,color:DP},paragraph:{spacing:L(22,12,6),keepNext:true}}}},
 numbering:{config:[...lists.map(r=>({reference:r,levels:lv("decimal","%1.")})),{reference:"bul",levels:lv("bullet","•")}]},
 sections:[{properties:{titlePage:true,page:{size:{width:11906,height:16838},margin:mg}},
  headers:{first:new X.Header({children:[new P({children:[]})]}),default:new X.Header({children:[new P({alignment:A.RIGHT,children:[new T({text:D.title,size:17,color:"566259"})]})]})},
  footers:{first:new X.Footer({children:[new P({children:[]})]}),default:new X.Footer({children:[new P({alignment:A.CENTER,children:[new T({children:[X.PageNumber.CURRENT],size:19,color:"566259"})]})]})},
  children:[...front,...toc,...body,...refs]}]});
X.Packer.toBuffer(doc).then(b=>{fs.writeFileSync(out,b);console.log(out,b.length)});
