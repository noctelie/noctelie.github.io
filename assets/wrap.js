/* 日本語の改行を、文節（言葉のまとまり）の切れ目だけで起こすための処理。
   ・言葉の途中では改行しない（CSS の keep-all）
   ・「。」「、」のあと、助詞（を・は・で・に など）のあと、ひらがなから漢字・カタカナに変わる所でだけ改行できるようにする
   ・「」や（）の中では改行しない／「）で」「」を」のように閉じかっこと助詞は離さない */
(function(){
  var ZW='​', WJ='⁠';
  var HIRA=/[ぁ-ゟー]/;           /* ひらがな（と長音） */
  var WORD=/[一-鿿々゠-ヿ０-９A-Za-z0-9]/; /* 漢字・カタカナ・英数字 */
  var PARTS=['などで','などの','として','では','には','での','との','への','とは','でも','にも','から','まで','より','の','を','は','が','で','に','と','も','へ','や'];
  var SMALL='ーッャュョァィゥェォヵヶっゃゅょぁぃぅぇぉ';
  var OPEN='「『（(〈', CLOSE='」』）)〉';
  function fix(s){
    /* 長い名前は、意味の切れ目でだけ折り返せるようにする */
    s=s.replace(/(フィルハーモニー|オーケストラ)/g,'\uE000$1').replace(/(ギターフェスティバル|ギターコンクール)(?=[\u4E00-\u9FFF])/g,'$1\uE000');
    var out='',depth=0,i=0,n=s.length;
    while(i<n){
      var c=s[i];
      if(OPEN.indexOf(c)>=0){depth++;out+=c;i++;continue;}
      if(CLOSE.indexOf(c)>=0){depth=Math.max(0,depth-1);out+=c;i++;
        if(depth===0&&i<n&&HIRA.test(s[i])) out+=WJ; continue;}
      if(c==='\uE000'){if(out&&out[out.length-1]===WJ)out=out.slice(0,-1);out+=ZW;i++;continue;}
      if(c==='〜'){out+=c+WJ;i++;continue;}
      if(c==='-'&&i>0&&/[A-Za-z0-9]/.test(s[i-1])&&/[A-Za-z0-9]/.test(s[i+1]||'')){out+=c+WJ;i++;continue;}
      if(c==='・'){var m=i+1;while(m<n&&/[\u4E00-\u9FFF]/.test(s[m]))m++;out+=c;i++;if((m-i>0&&m-i<=2)||/[0-9]/.test(s[i]||''))out+=WJ;continue;}
      if(depth===0&&(c==='。'||c==='、')){out+=c;i++;if(i<n&&CLOSE.indexOf(s[i])<0)out+=ZW;continue;}
      /* 漢字などの後に続くひらがなのかたまり */
      if(depth===0&&HIRA.test(c)&&i>0&&(WORD.test(s[i-1])||CLOSE.indexOf(s[i-1])>=0)){
        var j=i;while(j<n&&HIRA.test(s[j]))j++;
        var run=s.slice(i,j),p='';
        for(var k=0;k<PARTS.length;k++){var q=PARTS[k];if(run.indexOf(q)===0&&(q.length>1||run===q)){p=q;break;}}
        if(p){out+=p+ZW;i+=p.length;continue;}
        out+=run;i=j;
        if(i<n&&run.length>=2&&(WORD.test(s[i])||OPEN.indexOf(s[i])>=0))out+=ZW;
        continue;
      }
      /* 漢字・カタカナ・英数字どうし（「ー」「ッ」なども）は離さない */
      out+=c;i++;
      if(i<n&&(WORD.test(c)||SMALL.indexOf(c)>=0)&&(WORD.test(s[i])||SMALL.indexOf(s[i])>=0))out+=WJ;
    }
    return out;
  }
  var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,INPUT:1,svg:1,SVG:1};
  function walk(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(t){
      for(var e=t.parentNode;e&&e!==root.parentNode;e=e.parentNode){if(SKIP[e.nodeName])return NodeFilter.FILTER_REJECT;}
      return /[぀-鿿]/.test(t.data)&&t.data.indexOf(ZW)<0?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    var list=[],t;while(t=w.nextNode())list.push(t);
    list.forEach(function(t){var f=fix(t.data);if(f!==t.data)t.data=f;});
  }
  function run(){walk(document.body);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){run();setTimeout(run,0);});else{run();setTimeout(run,0);}
  window.addEventListener('load',run);
})();
