// ---------- Helpers ----------
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function inF(x){var a=$('f1').value,b=$('f2').value,c=$('fc').value,k=$('fk').value;return(!a||x.date>=a)&&(!b||x.date<=b)&&(!c||x.test===c)&&(!k||x.cls===k)}
function tag(t){var c={Paid:'ok',Appeared:'ok',Failed:'bad','Not tried':'wn','Not yet':'','Yes':'ok','No':'bad'}[t]||'';return '<span class="tag '+c+'">'+esc(t)+'</span>'}
function inr(n){return '₹'+n.toLocaleString('en-IN')}
var BASE=[['Date','date'],['Name','name'],['Email','email'],['Mobile','mobile'],['Class','cls'],['Program interested','prog'],['Scholarship test','test']];
var COLS={
 all:BASE.concat([['Test status','status','t'],['Score','score'],['Payment (₹'+FEE+')','pay','t']]),
 paid:BASE.concat([['Test status','status','t'],['Amount','amt','m']]),
 fail:BASE.concat([['Attempt','attempt'],['Failure reason','reason'],['Paid later?','later','t']])
};
var TABS=[['all','All leads'],['paid','Payments received'],['fail','Payments failed']];
var cur='all';
function rows(t){
  if(t==='fail')return FAILS.filter(inF);
  var L=LEADS.filter(inF);
  if(t==='paid')return L.filter(function(x){return x.pay==='Paid'}).map(function(x){var y=Object.assign({},x);y.amt=FEE;return y});
  return L;
}
function render(){
  var L=LEADS.filter(inF),F=FAILS.filter(inF);
  var paid=L.filter(function(x){return x.pay==='Paid'}).length;
  var nt=L.filter(function(x){return x.pay==='Not tried'}).length;
  $('kp').innerHTML=[['Total leads',L.length],['Payments received',paid],['Revenue',inr(paid*FEE)],['Failed attempts',F.length],['Payment not tried',nt]].map(function(k){return '<div class="kpi"><b>'+k[1]+'</b><span>'+k[0]+'</span></div>'}).join('');
  var cnt={all:L.length,paid:paid,fail:F.length};
  $('tabs').innerHTML=TABS.map(function(t){return '<button class="tab'+(t[0]===cur?' on':'')+'" data-t="'+t[0]+'">'+t[1]+' ('+cnt[t[0]]+')</button>'}).join('');
  var d=rows(cur),cols=COLS[cur];
  if(!d.length){$('tbl').innerHTML='<div class="empty">No records for these filters. Widen the date range or reset filters.</div>'}
  else{
    var h='<table><thead><tr>'+cols.map(function(c){return '<th>'+c[0]+'</th>'}).join('')+'</tr></thead><tbody>';
    d.slice(0,300).forEach(function(r){h+='<tr>'+cols.map(function(c){var v=r[c[1]];return '<td>'+(c[2]==='t'?tag(v):c[2]==='m'?inr(v):esc(v))+'</td>'}).join('')+'</tr>'});
    $('tbl').innerHTML=h+'</tbody></table>';
  }
  $('cnt').textContent=d.length+' records'+(d.length>300?' (showing first 300; export has all)':'');
}
function exportCsv(){
  var cols=COLS[cur],data=rows(cur);
  var q=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  var csv=[cols.map(function(c){return q(c[0])}).join(',')].concat(data.map(function(r){return cols.map(function(c){return q(r[c[1]])}).join(',')})).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=cur+'-'+iso(new Date())+'.csv';
  document.body.appendChild(a);a.click();a.remove();
}
// ---------- Init ----------
function opts(id,all,list){$(id).innerHTML='<option value="">'+all+'</option>'+list.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')}
try{if(!sessionStorage.getItem('nz_user'))location.replace('login.html')}catch(e){}
opts('fc','All scholarship tests',TESTS);opts('fk','All classes',CLASSES);
['f1','f2','fc','fk'].forEach(function(i){$(i).addEventListener('change',render)});
$('reset').onclick=function(){['f1','f2','fc','fk'].forEach(function(i){$(i).value=''});render()};
$('tabs').onclick=function(e){var t=e.target.getAttribute('data-t');if(t){cur=t;render()}};
$('exp').onclick=exportCsv;
$('out').onclick=function(){try{sessionStorage.removeItem('nz_user')}catch(e){}location.href='login.html'};
render();
