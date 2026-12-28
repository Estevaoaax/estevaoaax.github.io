/* HUB de Ferramentas · comum às páginas (login, sessão, utilidades). Mesmo projeto e mesmo login das ferramentas. */
'use strict';
const HUB={url:'https://rrlaosnhxdptvyysykbi.supabase.co',chave:'sb_publishable_ivFYclbNTOS6_77AGVC0bA_9JzI_DCM'};
const DEMO=/[?&]demo=1/.test(location.search)||!/^https?:$/.test(location.protocol)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ini=s=>(String(s||'?').replace(/\(.*?\)/g,'').trim().split(/[\s@.]+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('')||'?').toUpperCase();
const CAT={socio:'Sócio Proprietário',admin_modulos:'Administrador de Módulos',parceiro:'Parceiro'};
let sb=null;
function toast(m,err){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=m;t.className='show'+(err?' err':'');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',err?5200:2800)}
// integrity (SRI): o navegador só executa a biblioteca se ela for exatamente a versão conferida
function carregarScript(src,sri){return new Promise((ok,er)=>{const s=document.createElement('script');if(sri){s.integrity=sri;s.crossOrigin='anonymous'}s.src=src;s.onload=ok;s.onerror=()=>er(new Error('não consegui carregar a biblioteca de login (sem conexão ou falha na verificação de segurança)'));document.head.appendChild(s)})}
async function conectar(){
 if(DEMO)return null;
 await carregarScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.50.0/dist/umd/supabase.js','sha384-K0oxqktRvaThvYgGL4G+OK2Ih6VS6Uyu7j3+7WJgp/uWM0Yv6Xi4YEiw0BB+mPfi');
 sb=window.supabase.createClient(HUB.url,HUB.chave,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')window.RECUP=true});
 const {data:{session}}=await sb.auth.getSession();
 return session;
}
function telaLogin(destino,msg){
 document.body.className='login-pg';
 document.body.innerHTML=`<div class="login"><form class="lbox" onsubmit="entrarLogin();return false"><img src="assets/aax-logo.svg" alt="AAX Consultores" class="llogo"><h1>Ferramentas</h1><p class="sub">Sistemas de gestão desenvolvidos pela AAX Sistemas</p><label>E-mail<input id="lg-e" type="email" autocomplete="username" required></label><label>Senha<input id="lg-s" type="password" autocomplete="current-password" required></label><div class="lmsg" id="lg-m">${esc(msg||'')}</div><button class="lbtn" id="lg-b">Entrar</button><button type="button" class="llk" onclick="esqueci()">Esqueci a senha</button><small>Nunca compartilhe a sua senha.<br>Desenvolvido por <b>AAX Sistemas</b> · Direitos reservados<br><img src="assets/aax-sistemas.png" alt="AAX Sistemas" style="height:34px;border-radius:6px;vertical-align:middle;margin-top:8px"></small></form></div><div id="toast"></div>`;
 window._destino=destino;
}
async function entrarLogin(){
 const b=$('lg-b'),m=$('lg-m');b.disabled=true;b.textContent='Entrando…';m.textContent='';
 const {error}=await sb.auth.signInWithPassword({email:$('lg-e').value.trim().toLowerCase(),password:$('lg-s').value});
 if(error){b.disabled=false;b.textContent='Entrar';m.textContent=/invalid/i.test(error.message)?'E-mail ou senha não conferem.':error.message;return}
 location.reload();
}
async function esqueci(){const e=$('lg-e').value.trim().toLowerCase(),m=$('lg-m');if(!e){m.textContent='Digite o seu e-mail acima e clique de novo.';return}
 const {error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});m.style.color=error?'':'#2f7d5b';m.textContent=error?error.message:'Se o e-mail tiver acesso, chega um link para criar a senha.'}
function pedirNovaSenha(obrig){
 const d=document.createElement('div');d.className='mdl show';d.id='ns';
 d.innerHTML=`<div class="box"><div class="mh"><h3>${obrig?'Crie a sua senha pessoal':'Nova senha'}</h3></div><div class="mb"><p class="muted">${obrig?'É o seu primeiro acesso. Troque a senha inicial por uma só sua. Nunca compartilhe a sua senha.':'Digite a nova senha.'}</p><label class="fl">Nova senha (mín. 8)<input type="password" id="ns-1" autocomplete="new-password"></label><label class="fl">Repita<input type="password" id="ns-2" autocomplete="new-password"></label><div class="lmsg" id="ns-m"></div></div><div class="mf"><span style="flex:1"></span><button class="btn pri" id="ns-ok">Salvar senha</button></div></div>`;
 document.body.appendChild(d);
 $('ns-ok').onclick=async()=>{const a=$('ns-1').value,b=$('ns-2').value,m=$('ns-m');if(a.length<8){m.textContent='Mínimo de 8 caracteres.';return}if(a!==b){m.textContent='As duas não são iguais.';return}
  const {error}=await sb.auth.updateUser({password:a});if(error){m.textContent=error.message;return}await sb.rpc('hub_senha_trocada');d.remove();toast('Senha criada.')};
}
async function sair(){if(sb)try{await sb.auth.signOut()}catch(e){}location.replace(location.pathname.replace(/[^/]*$/,''))}
/* catálogo de demonstração (só no teste local): nenhum dado real */
const DEMO_ACESSO={ativo:true,email:"estevao@exemplo.com",nome:"Estevão (demonstração)",categoria:"socio",trocar_senha:false,empresas:[
 {slug:"estevao",nome:"Estevão Abdanur",cor:"#14182E",logo:"",descricao:"Sistemas pessoais.",modulos:[{slug:"vida-pessoal",nome:"Vida Pessoal",descricao:"Treinos, financeiro, leitura, agenda e calendário.",url:"#",papel:"admin",icone:"gauge"}]},
 {slug:"dra-juliana",nome:"Consultório Dra. Juliana Lacerda",cor:"#0F5C5C",logo:"",descricao:"Agenda, prontuário e gestão do consultório.",modulos:[{slug:"consultorio",nome:"Consultório Proativo",descricao:"Agenda, prontuário, WhatsApp e gestão do consultório.",url:"#",papel:"admin",icone:"agenda"}]}]};