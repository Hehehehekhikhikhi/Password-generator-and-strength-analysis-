'use strict';
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Secure randomness ---------- */
function rand(n){
  const max=Math.floor(4294967296/n)*n, u=new Uint32Array(1);
  do crypto.getRandomValues(u); while(u[0]>=max);
  return u[0]%n;
}
const pick=s=>s[rand(s.length)];

/* ---------- Data ---------- */
const UP='ABCDEFGHIJKLMNOPQRSTUVWXYZ', LOW=UP.toLowerCase(), NUM='0123456789',
      SAFE='!@#$%^&*-_+=?', ALL_SYM='!@#$%^&*()_+-=[]{}|;:,.<>?', SIMILAR=/[Il1|O0o]/g;
const SYL='ar ba ce da el fi go ha in jo ka la ma no op pa qu ra sa ta un va wa xa ya za bel car den fer gel har ion jul kor len mor nar ove par quin rex son tor ura vel wor xen yor zen dra lua nex ora rik tav wyn'.split(' ');
const WORDS=[...new Set(`acorn actor alder alloy almond amber anchor angle ankle apple apron arch arena armor arrow atlas atom autumn axis badge bagel baker bamboo banjo barley barn basil basin beach beacon bean bear beetle bell bench berry birch bird bison blade blanket blaze bloom board boat bolt bone book boot bottle boulder bowl branch brass bread breeze brick bridge brook broom brush bubble bucket budget bugle bulb bundle burrow butter button cabin cable cactus camel camera canal candle candy canoe canvas canyon carbon cargo carpet carrot castle cedar cello chain chair chalk charm cherry chess chief chimney cider cinder circle citrus clay cliff clock cloud clover coast cobalt cocoa coconut coffee coin comet compass copper coral cotton cougar coyote crab cradle crane crater crayon creek crest cricket crown crystal cube cumin curtain cushion cycle daisy dance dawn deer delta denim desert diamond diesel dinner dolphin domain donkey door dove dragon drawer dream drift drum dune eagle earth easel echo eclipse edge elbow elder ember emerald engine envelope fabric falcon fan farm feather fennel fern ferry fiber field fig film finch fire fjord flag flame flask flint flock flower flute foam fog forest forge fossil fountain fox frame frost fruit galaxy garden garlic gate gazelle gecko gem geyser ginger giraffe glacier glade glass globe glove goat gold goose gorge grain grape grass gravel grove guitar gull hammer hamster harbor harp harvest hawk hazel heart hedge helmet herb heron hill honey hood hook horizon horn horse hotel hound house husk ibis ice igloo index ink iris iron island ivory ivy jacket jade jaguar jasmine jelly jewel jigsaw journal jungle juniper kayak kernel kettle key kingdom kite kitten kiwi knight knot koala ladder lagoon lake lamp lantern larch lark laurel lava leaf leather ledge lemon lens lentil leopard letter lever library lichen lilac lily lime linen lion lizard llama lobster locket lodge log lotus lumber lunar lynx lyric magnet mango mantle maple marble marsh mask meadow medal melon mesa metal meteor mint mirror mist mitten moat mocha model monkey moon moose mosaic moss moth motor mountain mouse muffin mural museum music nebula needle nest nickel night noodle north nova nutmeg oak oasis oat ocean octopus olive onion onyx opal orbit orchard orchid otter oven owl oxygen oyster paddle page palace palm panda panel panther paper parade parcel park parrot pasta path peach peak peanut pear pearl pebble pecan pelican pencil penguin pepper petal piano pickle pier pigeon pilot pine pixel planet plank plaza plum pocket poem polar pollen pond pony poplar poppy porch portal potato prairie prism puddle puffin pulse pumpkin puppet puzzle quail quartz queen quest quill quilt quiver rabbit radar radio raft rain ranch raven reef ribbon rice ridge ring river road robin rocket rope rose ruby rudder saddle saffron sage sail salmon salt sand sapphire satin saucer scarf school scout sculpture seal season seed shadow shark shell shield ship shore shovel shrimp signal silk silver siren sketch sled slope smoke snail snow socket sofa solar sonar sparrow spice spider spiral spoon spring spruce squid stable staff stair star statue steam steel stem stone stork storm stove straw stream sugar summit sun swamp swan sweater syrup table tablet talon tango tapir teapot temple tent thorn thread throne thunder ticket tide tiger timber toast token tomato topaz torch tortoise tower trail train tray treasure tree trellis tribe trophy trout truck trumpet tulip tundra tunnel turtle twig umber umbrella unicorn valley vapor vault velvet vessel village vine violet violin vista volcano voyage wagon walnut walrus water wave weasel wheat wheel whisker willow wind window wing winter wizard wolf wombat wood wool wren yacht yarn yeast yogurt zebra zenith zephyr zinc`.split(/\s+/))];
const COMMON=['password','123456','123456789','12345678','qwerty','abc123','password1','password123','111111','123123','admin','letmein','welcome','monkey','dragon','master','iloveyou','sunshine','football','princess','login','passw0rd','shadow','superman','trustno1'];
const DICT=['password','admin','welcome','login','love','dragon','monkey','master','sunshine','football','cricket','india','summer','winter','spring','autumn','hello','secret','super','angel','shadow','princess','flower','tiger','lion','star','computer','internet'];

const MODES={
  unique:['Unique Mode','Smart blend of randomness + creativity'],
  entropy:['Entropy Mode','Pure cryptographic randomness'],
  passphrase:['Passphrase Mode','Human-readable, strong passphrases'],
  pronounceable:['Pronounceable Mode','Secure yet easier to recall'],
  pattern:['Pattern Mode','Custom structure, your rules']
};
const CFG={
  unique:{length:16,syllableCount:2,includeNumbers:true,includeSymbols:true,noSimilar:false},
  entropy:{length:16,includeUpper:true,includeLower:true,includeNumbers:true,includeSymbols:true,noSimilar:false,custom:'',onlyCustom:false},
  passphrase:{wordCount:6,separator:'-',includeNumbers:true,capitalize:true},
  pronounceable:{length:14,includeNumbers:true,includeSymbols:true,noSimilar:false},
  pattern:{pattern:'Llll-0000-Ssss',noSimilar:false}
};
const range=(k,label,min,max)=>({t:'range',k,label,min,max});
const box=(k,label)=>({t:'checkbox',k,label});
const NS=box('noSimilar','Exclude similar-looking characters (I l 1 | O 0 o)');
const NN=box('includeNumbers','Include numbers'), SY=box('includeSymbols','Include symbols');
const FIELDS={
  unique:[range('length','Length',8,64),range('syllableCount','Syllables per chunk',1,8),NN,SY,NS],
  entropy:[range('length','Length',8,128),box('includeUpper','Uppercase (A-Z)'),box('includeLower','Lowercase (a-z)'),NN,SY,NS,{t:'text',k:'custom',label:'Custom characters to add'},box('onlyCustom','Use only my custom characters')],
  passphrase:[range('wordCount','Word count',2,12),{t:'select',k:'separator',label:'Separator',opts:[['-','Hyphen'],['.','Dot'],['_','Underscore'],[' ','Space']]},NN,box('capitalize','Randomly capitalize words')],
  pronounceable:[range('length','Length',6,32),NN,SY,NS],
  pattern:[{t:'text',k:'pattern',label:'Pattern'},NS]
};

/* ---------- Generation ---------- */
const clean=(s,c)=>c.noSimilar?s.replace(SIMILAR,''):s;
const syllables=c=>c.noSimilar?SYL.filter(s=>!/[lo]/.test(s)):SYL;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const MAKE={
  unique(c){
    const list=syllables(c), digits=clean(NUM,c);
    const seps=[c.includeNumbers&&digits, c.includeSymbols&&SAFE].filter(Boolean);
    let pw='', bits=0, turn=rand(2);
    const add=(t,b)=>{const k=Math.min(t.length,c.length-pw.length);if(k>0){pw+=t.slice(0,k);bits+=b*k/t.length;}};
    while(pw.length<c.length){
      for(let i=0;i<c.syllableCount;i++){
        let s=pick(list);
        if(rand(10)<3 && !(c.noSimilar&&s[0]==='i')) s=cap(s);
        add(s,Math.log2(list.length)+.88);
      }
      if(seps.length){const set=seps[turn++%seps.length];add(pick(set),Math.log2(set.length));}
    }
    const a=[...pw], used=new Set();
    [[c.includeNumbers,digits,/\d/],[c.includeSymbols,SAFE,/[^a-z0-9]/i]].forEach(([on,set,re])=>{
      if(!on||re.test(a.join('')))return;
      let i;do i=rand(a.length);while(used.has(i));
      used.add(i);a[i]=pick(set);
    });
    return {pw:a.join(''),bits};
  },
  entropy(c){
    let set=c.onlyCustom?'':(c.includeLower?LOW:'')+(c.includeUpper?UP:'')+(c.includeNumbers?NUM:'')+(c.includeSymbols?ALL_SYM:'');
    set=[...new Set(clean(set+c.custom,c))];
    if(set.length<2) throw Error('Choose at least two different characters.');
    let pw='';for(let i=0;i<c.length;i++)pw+=pick(set);
    return {pw,bits:c.length*Math.log2(set.length)};
  },
  passphrase(c){
    const w=[];
    for(let i=0;i<c.wordCount;i++){let x=pick(WORDS);if(c.capitalize&&rand(10)<7)x=cap(x);w.push(x);}
    let pw=w.join(c.separator), bits=c.wordCount*(Math.log2(WORDS.length)+(c.capitalize?.88:0));
    if(c.includeNumbers){pw+=1+rand(99);bits+=Math.log2(99);}
    return {pw,bits};
  },
  pronounceable(c){
    const list=syllables(c), digits=clean(NUM,c);
    let tail='', bits=0, body='';
    if(c.includeNumbers){tail+=pick(digits)+pick(digits);bits+=2*Math.log2(digits.length);}
    if(c.includeSymbols){tail+=pick('!@#$%*-_+?');bits+=Math.log2(10);}
    const n=c.length-tail.length;
    while(body.length<n){
      let s=pick(list);
      if((!body||rand(5)===0) && !(c.noSimilar&&s[0]==='i')) s=cap(s);
      bits+=Math.log2(list.length)*Math.min(1,(n-body.length)/s.length);
      body+=s;
    }
    return {pw:body.slice(0,n)+tail,bits};
  },
  pattern(c){
    const codes={L:UP,l:LOW,0:NUM,S:ALL_SYM,s:SAFE,A:UP+LOW+NUM};
    let pw='', bits=0;
    for(const ch of c.pattern){
      if(Object.hasOwn(codes,ch)){const set=clean(codes[ch],c);pw+=pick(set);bits+=Math.log2(set.length);}
      else pw+=ch;
    }
    if(!pw) throw Error('Enter a pattern first.');
    return {pw,bits};
  }
};

/* ---------- Analysis (local only) ---------- */
const LEVELS=[['Very Weak','⚠️ Easily guessable','#ef4444'],['Weak','⚠️ Easily guessable','#f97316'],['Moderate','🟡 Decent, but could be stronger','#eab308'],['Strong','🟢 Good security','#22c55e'],['Very Strong','🟣 Practically unbreakable','#a855f7']];
const band=(v,cuts)=>cuts.filter(x=>v>=x).length;
function hasSequence(p){
  const s=p.toLowerCase();
  for(let i=0;i<s.length-2;i++){
    const t=s.slice(i,i+3), r=[...t].reverse().join('');
    if([LOW,NUM+'0','qwertyuiop','asdfghjkl','zxcvbnm'].some(row=>row.includes(t)||row.includes(r)))return true;
  }
  return false;
}
function analyze(pw,genBits){
  const lower=pw.toLowerCase(), plain=lower.replace(/[@4]/g,'a').replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/[$5]/g,'s');
  const z=window.zxcvbn?window.zxcvbn(pw):null;
  const matches=z?z.sequence:[];
  const common=COMMON.includes(lower)||matches.some(m=>m.dictionary_name==='passwords'&&m.token.length>pw.length*.6);
  const f={
    repeat:/(.)\1\1|(.{3,})\2/i.test(pw),
    seq:hasSequence(pw),
    common,
    dict:DICT.some(w=>plain.includes(w))||matches.some(m=>m.pattern==='dictionary'&&m.token.length>=4),
    predictable:/^[A-Z]?[a-z]+\d{1,4}[^A-Za-z0-9]?$/.test(pw)||/(19|20)\d\d/.test(pw)
  };
  let guessLog;
  if(z) guessLog=z.guesses_log10;
  else{
    const pool=(/[a-z]/.test(pw)?26:0)+(/[A-Z]/.test(pw)?26:0)+(/\d/.test(pw)?10:0)+(/[^a-z0-9]/i.test(pw)?32:0);
    let b=pw.length*Math.log2(pool||1);
    if(f.seq)b*=.75;if(f.repeat)b*=.6;if(f.dict)b*=.6;if(f.predictable)b*=.6;
    guessLog=b*Math.log10(2);
  }
  if(common)guessLog=Math.min(guessLog,3);
  if(genBits!=null)guessLog=common?3:genBits*Math.log10(2);
  let level=band(guessLog,[6,8,11,15]);
  if(genBits!=null)level=band(genBits,[28,40,60,80]);
  if(common)level=0;
  return {f,z,guessLog,level,bits:genBits??guessLog/Math.log10(2)};
}
function duration(log){
  if(log<0)return 'under a second';
  if(log>16.5)return 'more than a billion years';
  const s=10**log;
  for(const[n,size]of[['years',31557600],['days',86400],['hours',3600],['minutes',60],['seconds',1]])
    if(s>=size)return 'about '+Math.round(s/size).toLocaleString()+' '+n;
}

/* ---------- UI ---------- */
let mode='unique', current=null, shown=false, locked=false, list=[], probed='', ticket=0, timer;
const output=$('output'), probe=$('probe');
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('show'),2600);}
function fill(el,items){el.replaceChildren(...items.map(([text,cls])=>{const li=document.createElement('li');li.textContent=text;if(cls)li.className=cls;return li;}));}

function report(pw,genBits){
  probed=pw;ticket++;$('breachOut').textContent='';$('breach').disabled=!pw;
  $('report').hidden=!pw;
  const bars=[...$('meter').children];
  if(!pw){
    bars.forEach(b=>b.style.cssText='');
    $('verdict').innerHTML='<b>Waiting for a password</b>';$('source').textContent='';return;
  }
  const r=analyze(pw,genBits), L=LEVELS[r.level], f=r.f;
  bars.forEach((b,i)=>{b.style.background=i<=r.level?L[2]:'';b.style.boxShadow=i<=r.level?'0 0 12px '+L[2]:'';});
  const strong=document.createElement('b');strong.textContent=L[0]+' · '+L[1];
  $('verdict').replaceChildren(strong);
  $('source').textContent=(genBits!=null?'Analyzing your generated password (scored on how it was generated).':'Analyzing your typed password.')+(r.z?' Pattern detection: zxcvbn.':' Using the basic built-in estimator.');
  $('bitsL').textContent=genBits!=null?'Generator entropy':'Estimated entropy';
  $('bits').textContent=Math.round(r.bits)+' bits';
  $('len').textContent=pw.length+' characters';
  const checks=[[pw.length>=14,'14+ characters'],[/[A-Z]/.test(pw),'Uppercase letter'],[/[a-z]/.test(pw),'Lowercase letter'],[/\d/.test(pw),'Number'],[/[^A-Za-z0-9]/.test(pw),'Special character'],[!f.repeat,'No repeated runs'],[!f.seq,'No sequences'],[!f.common,'Not a listed common password'],[!f.dict,'No dictionary words found'],[!f.predictable,'No predictable format']];
  fill($('checks'),checks.map(([ok,t])=>[(ok?'✅ ':'⬜ ')+t,ok?'ok':'']));
  const issues=[
    [pw.length<14,'Shorter than 14 characters','Increase length. It helps more than swapping in symbols.'],
    [f.common,'Matches a common password','Replace it completely. Attackers try these first.'],
    [f.seq,'Contains a sequence or keyboard run','Avoid patterns like abc, 123 or qwe.'],
    [f.repeat,'Contains repeated characters or blocks','Avoid repeating characters or chunks.'],
    [f.dict&&genBits==null,'Built around dictionary words','Use several random words or a generated password.'],
    [f.predictable,'Predictable format (word + digits, or a year)','Avoid names, years and digits tacked on the end.'],
    [new Set(pw).size<pw.length*.5,'Low variety of characters','Use more different characters.'],
    [[/[a-z]/,/[A-Z]/,/\d/,/[^A-Za-z0-9]/].filter(x=>x.test(pw)).length<3&&pw.length<20,'Limited character types','Mix in another character type, or make it much longer.']
  ].filter(x=>x[0]);
  if(r.z&&r.z.feedback.warning&&genBits==null)issues.push([true,r.z.feedback.warning,r.z.feedback.suggestions[0]]);
  fill($('weak'),issues.length?issues.map(i=>['• '+i[1]]):[['No obvious weaknesses detected.']]);
  const tips=issues.map(i=>i[2]).filter(Boolean);
  if(r.level<3)tips.push('Press Generate for a random replacement.');
  tips.push('Use a unique password per account, a password manager and two-factor sign-in.');
  fill($('tips'),[...new Set(tips)].map(t=>['→ '+t]));
  fill($('crack'),[['Online, rate-limited (100/hour)',100/3600],['Online, unthrottled (10/second)',10],['Offline, slow hash (10,000/second)',1e4],['Offline, fast hash (10 billion/second)',1e10]].map(([n,rate])=>[n+': '+duration(r.guessLog-Math.log10(rate))]));
}

function show(){
  if(!current)return;
  output.textContent=shown?current.pw:'•'.repeat(current.pw.length);
  $('reveal').textContent=shown?'Hide 🙈':'Reveal 👁️';
}
function decrypt(){
  if(calm)return show();
  const target=current;let n=0;clearInterval(timer);
  timer=setInterval(()=>{
    if(current!==target||!shown){clearInterval(timer);return show();}
    n+=Math.max(1,target.pw.length/18);
    output.textContent=[...target.pw].map((c,i)=>i<n?c:pick(LOW+NUM+SAFE)).join('');
    if(n>=target.pw.length){clearInterval(timer);show();}
  },30);
}
function buttons(){document.querySelectorAll('[data-need]').forEach(b=>b.disabled=!current);}
function generate(){
  if(locked)return toast('Password is locked. Unlock it first.');
  try{current=MAKE[mode](CFG[mode]);}catch(e){return toast(e.message);}
  current.mode=mode;shown=false;probe.value='';show();buttons();report(current.pw,current.bits);
}
function reset(){
  current=null;list=[];$('batch').replaceChildren();$('manyDl').hidden=true;
  output.textContent='Press Generate to create your password';buttons();
  if(!probe.value)report('');
}
function settings(){
  const host=$('settings'), c=CFG[mode];host.replaceChildren();
  FIELDS[mode].forEach(d=>{
    const label=document.createElement('label'), el=document.createElement(d.t==='select'?'select':'input');
    if(d.t!=='select')el.type=d.t;
    if(d.t==='range'){el.min=d.min;el.max=d.max;}
    if(d.t==='select')d.opts.forEach(([v,n])=>el.add(new Option(n,v)));
    if(d.t==='checkbox'){el.checked=c[d.k];label.className='check';label.append(el,d.label);}
    else{
      el.value=c[d.k];const v=document.createElement('b');
      if(d.t==='range')v.textContent=' '+c[d.k];
      label.append(d.label,v,el);
      el.addEventListener('input',()=>{if(d.t==='range')v.textContent=' '+el.value;});
    }
    el.addEventListener('input',()=>{c[d.k]=d.t==='checkbox'?el.checked:d.t==='range'?+el.value:el.value;});
    host.append(label);
  });
  if(mode==='pattern'){
    const p=document.createElement('p');p.className='help';
    p.textContent='L uppercase · l lowercase · 0 number · S any symbol · s safe symbol · A letter or number. Other characters stay as typed.';
    host.append(p);
  }
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);}
  catch{
    const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();
    const ok=document.execCommand('copy');t.remove();
    if(!ok)return toast('Copy failed. Reveal and copy by hand.');
  }
  toast('Copied ✓ Clear your clipboard when you are done.');
}
function save(body){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['PLAIN TEXT, NOT ENCRYPTED. Move to a password manager, then delete this file.\n\n'+body],{type:'text/plain'}));
  a.download='password-backup-'+new Date().toISOString().slice(0,10)+'.txt';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast('Downloaded as plain text. Store it carefully.');
}

Object.entries(MODES).forEach(([key,[name,desc]])=>{
  const b=document.createElement('button'), s=document.createElement('small');
  s.textContent=desc;b.append(name,s);b.setAttribute('aria-pressed',key===mode);
  b.onclick=()=>{
    mode=key;[...$('modes').children].forEach(x=>x.setAttribute('aria-pressed',x===b));
    settings();if(!locked)reset();
  };
  $('modes').append(b);
});
$('gen').onclick=$('regen').onclick=generate;
$('copy').onclick=()=>current&&copy(current.pw);
$('reveal').onclick=()=>{shown=!shown;shown?decrypt():show();$('reveal').textContent=shown?'Hide 🙈':'Reveal 👁️';};
$('lock').onclick=()=>{
  locked=!locked;$('lock').textContent=locked?'Unlock 🔓':'Lock This 🔒';
  $('lock').setAttribute('aria-pressed',locked);$('gen').disabled=$('regen').disabled=locked;
};
$('download').onclick=()=>current&&save(`Password: ${current.pw}\nMode: ${MODES[current.mode][0]}\nGenerated: ${new Date().toLocaleString()}`);
$('count').oninput=e=>$('countV').textContent=e.target.value;
$('many').onclick=()=>{
  try{list=Array.from({length:+$('count').value},()=>MAKE[mode](CFG[mode]).pw);}catch(e){return toast(e.message);}
  $('batch').replaceChildren(...list.map(pw=>{
    const li=document.createElement('li'), code=document.createElement('code'), eye=document.createElement('button'), cp=document.createElement('button');
    let open=false;code.textContent='••••••••••••';eye.textContent='👁️';cp.textContent='Copy';
    eye.setAttribute('aria-label','Show or hide passw
