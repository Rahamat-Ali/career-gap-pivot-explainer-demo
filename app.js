
const $=id=>document.getElementById(id);const FIELDS=["fromRole", "toRole", "gap", "skills"];const SECTIONS=["Resume one-liner", "Cover letter paragraph", "Interview answer (60 sec)", "LinkedIn About version", "Do / don't"];const SAMPLES=[{"fromRole": "Teacher", "toRole": "Instructional Designer", "gap": "2 years caregiving, took online course, built sample lessons", "skills": "Communication, curriculum, patience"}, {"fromRole": "Bank officer", "toRole": "Data Analyst", "gap": "1 year career break, learned Excel/SQL, portfolio projects", "skills": "Accuracy, reporting"}, {"fromRole": "সেলস", "toRole": "ডিজাইনার", "gap": "কোর্স করে পোর্টফোলিও বানিয়েছি", "skills": "Client communication"}];
const KEY='clt_career-gap-pivot-explainer';let lastText='';
function settings(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function badge(){const s=settings(),on=!!s.apiKey,t=on?'🟢 Live AI Active ('+(s.provider==='openai'?'OpenAI':'Gemini')+')':'🟡 Free Demo Mode';['modeBadge','modeBadge2'].forEach(id=>{const e=$(id);e.textContent=t;e.className='badge '+(on?'badge-live':'badge-demo')})}
function vals(){const v={};FIELDS.forEach(f=>v[f]=$(f).value.trim());v.language=$('language').value;v.tone=$('tone').value;return v}
function demo(v){ return [`Career transition from ${v.fromRole} to ${v.toRole}: ${String(v.gap).slice(0,100)}.`,
`My background in ${v.fromRole} gave me ${String(v.skills).slice(0,70)}. ${v.gap} I am now applying that experience to ${v.toRole}.`,
`I worked in ${v.fromRole}. Then ${String(v.gap).slice(0,90)}. That period taught me… and confirmed I want ${v.toRole}, where my ${String(v.skills).slice(0,50)} skills transfer directly.`,
`Former ${v.fromRole} now focused on ${v.toRole}. Strengths: ${v.skills}. Open to opportunities.`,
`DO be brief, positive, forward-looking. DON'T apologise excessively, invent dates/jobs, or share private details you are not comfortable with.`]; }
function render(parts){lastText=parts.map((p,i)=>SECTIONS[i]+'\n'+p).join('\n\n');$('results').innerHTML=parts.map((p,i)=>`<article class="result-card"><h3>${SECTIONS[i]}</h3><pre>${p.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre><button class="btn btn-ghost copy-one" data-i="${i}" type="button">Copy</button></article>`).join('');$('resultsSection').classList.remove('hidden');document.querySelectorAll('.copy-one').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(parts[+b.dataset.i]))}
async function ai(v){const s=settings();const prompt=`You are $Career Gap & Pivot Story Explainer. Language: ${v.language}. Tone: ${v.tone}. Inputs: ${JSON.stringify(v)}. Return exactly ${SECTIONS.length} sections separated by lines starting with ## and these titles: ${SECTIONS.join(' | ')}. Honest only: never invent experience, numbers, offers or guarantees.`;
 if(s.provider==='openai'){const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.apiKey},body:JSON.stringify({model:s.model||'gpt-4o-mini',messages:[{role:'user',content:prompt}]})});if(!r.ok)throw new Error('OpenAI key error ('+r.status+'). Check your key.');const j=await r.json();return j.choices[0].message.content}
 for(const m of [s.model||'gemini-2.5-flash','gemini-1.5-flash']){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${s.apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});if(r.ok){const j=await r.json();return j.candidates[0].content.parts.map(p=>p.text).join('')}if(m==='gemini-1.5-flash')throw new Error('Gemini key error ('+r.status+'). Check your key in Settings.')}}
function parseAI(t){const parts=t.split(/^##\s*/m).filter(Boolean).map(x=>x.replace(/^[^\n]*\n/,'').trim());return parts.length>=2?parts.slice(0,SECTIONS.length):[t]}
async function generate(e){if(e)e.preventDefault();const v=vals();if(!v[FIELDS[0]]){$('status').textContent='Please fill the first field / example try করুন।';return}$('errorBanner').classList.add('hidden');$('status').textContent='Generating…';
 if(settings().apiKey){try{render(parseAI(await ai(v)));$('status').textContent='Done — Live AI result.';return}catch(err){$('errorBanner').textContent='⚠ '+err.message+' Showing demo result instead.';$('errorBanner').classList.remove('hidden')}}
 render(demo(v));$('status').textContent='Done — demo result. Add API key for Live AI in any language.'}
$('generatorForm').addEventListener('submit',generate);$('regenerate').onclick=()=>generate();
$('copyAll').onclick=()=>navigator.clipboard.writeText(lastText);
$('downloadTxt').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lastText],{type:'text/plain'}));a.download='career-gap-pivot-explainer.txt';a.click()};
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const s=SAMPLES[+c.dataset.sample];FIELDS.forEach(f=>$(f).value=s[f]||'');generate()});
$('openSettings').onclick=()=>{const s=settings();$('provider').value=s.provider||'gemini';$('apiKey').value=s.apiKey||'';$('model').value=s.model||'';$('settingsModal').classList.remove('hidden')};
$('closeSettings').onclick=()=>$('settingsModal').classList.add('hidden');
$('toggleKey').onclick=()=>$('apiKey').type=$('apiKey').type==='password'?'text':'password';
$('saveSettings').onclick=()=>{localStorage.setItem(KEY,JSON.stringify({provider:$('provider').value,apiKey:$('apiKey').value.trim(),model:$('model').value.trim()}));badge();$('settingsStatus').textContent='Saved.'};
$('clearKey').onclick=()=>{localStorage.removeItem(KEY);$('apiKey').value='';badge()};
badge();
