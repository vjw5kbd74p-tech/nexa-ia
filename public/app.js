
const translations = {
pt: {
 navHow:"Como funciona",navPlans:"Planos",navSupport:"Suporte",login:"Entrar",
 heroTag:"✦ CRIAÇÃO DE SITES COM IA",heroTitle:'Transforme sua ideia<br>em um <span>site profissional.</span>',
 heroText:"Descreva o que você precisa. A NEXA IA cria a primeira versão do seu site para você personalizar e publicar.",
 heroCta:"Conhecer planos",proof:"Criação assistida por inteligência artificial",
 step1:"01 / DESCREVA",step1Title:"Conte sua ideia",step1Text:"Explique qual negócio, serviço ou projeto quer apresentar.",
 step2:"02 / GERE",step2Title:"Use a IA",step2Text:"Receba uma primeira versão e refine o conteúdo.",
 step3:"03 / PUBLIQUE",step3Title:"Compartilhe",step3Text:"Tenha um endereço público para mostrar seu projeto.",
 plansTag:"PLANOS NEXA",plansTitle:"Escolha como começar",plansText:"Valores de pagamento único nesta versão inicial.",
 startDesc:"Para começar a criar.",account:"Conta na plataforma",aiStart:"Geração inicial com IA",publish:"Publicação de site",chooseStart:"Escolher Start",
 proDesc:"Para projetos em evolução.",startFeatures:"Recursos do Start",customize:"Mais personalização",projectsArea:"Área dos seus projetos",choosePro:"Escolher Pro",
 premiumDesc:"Para uma experiência completa.",proFeatures:"Recursos do Pro",advancedCustomize:"Personalização avançada",whatsappSupport:"Suporte pelo WhatsApp",choosePremium:"Escolher Premium",
 finePrint:"Os planos acima são cobranças únicas, não assinaturas recorrentes. Os recursos finais e limites devem ser definidos antes da venda.",
 clientArea:"ÁREA DO CLIENTE",clientTitle:"Seu próximo site começa com uma descrição.",clientText:"Entre ou crie sua conta para abrir o gerador.",
 notLogged:"Você ainda não entrou.",createAccount:"Criar conta",faqTitle:"Perguntas frequentes",
 faq1q:"Preciso saber programar?",faq1a:"Não. Você descreve o que deseja e a IA cria uma primeira versão para você revisar.",
 faq2q:"Como recebo o pagamento?",faq2a:"O checkout é gerado pela InfinitePay e o dinheiro é direcionado à conta associada à sua InfiniteTag configurada no servidor.",
 faq3q:"Os sites ficam publicados para sempre?",faq3a:"A disponibilidade depende da hospedagem e do plano de infraestrutura. Consulte os termos antes de contratar.",
 contact:"Atendimento",legalNote:"Informe seus dados empresariais, política de privacidade, termos e condições antes de abrir as vendas ao público.",
 name:"Nome",email:"E-mail",password:"Senha",createAccountTitle:"Criar sua conta",switchCreate:"Ainda não tenho conta",switchLogin:"Já tenho conta",
 loggedGreeting:"Olá",activeAccount:"Conta ativa",describeSite:"Descreva o site que deseja criar",promptPlaceholder:"Ex.: site para uma barbearia moderna, com lista de serviços, preços e botão de WhatsApp...",
 generate:"Gerar meu site com IA",generating:"Criando...",working:"A IA está montando seu site. Aguarde.",openSite:"Abrir site publicado ↗",logout:"Sair",
 needLogin:"Entre na sua conta para continuar.",checkoutWait:"Gerando checkout...",createAccountFirst:"Crie sua conta para continuar com a compra."
},
en: {
 navHow:"How it works",navPlans:"Plans",navSupport:"Support",login:"Log in",
 heroTag:"✦ AI WEBSITE CREATION",heroTitle:'Turn your idea into a <span>professional website.</span>',
 heroText:"Describe what you need. NEXA AI creates the first version of your website for you to customize and publish.",
 heroCta:"Explore plans",proof:"AI-assisted website creation",
 step1:"01 / DESCRIBE",step1Title:"Share your idea",step1Text:"Tell us about the business, service, or project you want to present.",
 step2:"02 / GENERATE",step2Title:"Use AI",step2Text:"Get a first version and refine the content.",
 step3:"03 / PUBLISH",step3Title:"Share it",step3Text:"Get a public address to showcase your project.",
 plansTag:"NEXA PLANS",plansTitle:"Choose how to get started",plansText:"One-time prices in this initial version.",
 startDesc:"A great place to start.",account:"Platform account",aiStart:"Initial AI generation",publish:"Website publishing",chooseStart:"Choose Start",
 proDesc:"For growing projects.",startFeatures:"Start features",customize:"More customization",projectsArea:"Your projects area",choosePro:"Choose Pro",
 premiumDesc:"For the complete experience.",proFeatures:"Pro features",advancedCustomize:"Advanced customization",whatsappSupport:"WhatsApp support",choosePremium:"Choose Premium",
 finePrint:"The plans above are one-time payments, not recurring subscriptions. Final features and limits must be defined before sales begin.",
 clientArea:"CUSTOMER AREA",clientTitle:"Your next website starts with a description.",clientText:"Log in or create an account to open the generator.",
 notLogged:"You are not logged in yet.",createAccount:"Create account",faqTitle:"Frequently asked questions",
 faq1q:"Do I need to know how to code?",faq1a:"No. Describe what you want and AI creates a first version for you to review.",
 faq2q:"How do I receive payments?",faq2a:"Checkout is created by InfinitePay and funds are sent to the account associated with the InfiniteTag configured on the server.",
 faq3q:"Will my websites stay online forever?",faq3a:"Availability depends on hosting and the infrastructure plan. Review the terms before subscribing.",
 contact:"Contact",legalNote:"Add your business details, privacy policy, terms, and conditions before opening sales to the public.",
 name:"Name",email:"Email",password:"Password",createAccountTitle:"Create your account",switchCreate:"I don't have an account",switchLogin:"I already have an account",
 loggedGreeting:"Hello",activeAccount:"Active account",describeSite:"Describe the website you want to create",promptPlaceholder:"Example: a modern barbershop website with a service list, prices, and a WhatsApp button...",
 generate:"Generate my website with AI",generating:"Generating...",working:"AI is building your website. Please wait.",openSite:"Open published website ↗",logout:"Log out",
 needLogin:"Log in to your account to continue.",checkoutWait:"Creating checkout...",createAccountFirst:"Create an account to continue with your purchase."
}};
let currentLanguage = localStorage.getItem("nexa-language") || "pt";
function applyLanguage(lang){
 currentLanguage = lang === "en" ? "en" : "pt";
 localStorage.setItem("nexa-language", currentLanguage);
 document.documentElement.lang = currentLanguage === "en" ? "en" : "pt-BR";
 document.querySelectorAll("[data-i18n]").forEach(el=>{
   const key=el.dataset.i18n, value=translations[currentLanguage][key];
   if(value !== undefined) el.innerHTML=value;
 });
 const select=document.querySelector("#languageSelect"); if(select) select.value=currentLanguage;
 const status=document.querySelector("#accountStatus");
 if(status && !user) status.textContent=translations[currentLanguage].notLogged;
}
function tr(key){return translations[currentLanguage][key] || translations.pt[key] || key;}

const $=s=>document.querySelector(s);let mode="login",user=null;
async function api(url,opts={}){const r=await fetch(url,{headers:{"Content-Type":"application/json"},...opts});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Ocorreu um erro.");return d}
function modal(m){mode=m;$("#modalTitle").textContent=m==="login"?"Entrar na NEXA IA":"Criar sua conta";$("#nameLabel").classList.toggle("hidden",m!=="register");$("#formSubmit").textContent=m==="login"?"Entrar":"Criar conta";$("#switchMode").textContent=m==="login"?"Ainda não tenho conta":"Já tenho conta";$("#formError").textContent="";$("#modal").classList.remove("hidden")}
$("#openLogin").onclick=$("#openLogin2").onclick=()=>modal("login");$("#openRegister").onclick=()=>modal("register");$("#closeModal").onclick=()=>$("#modal").classList.add("hidden");$("#switchMode").onclick=()=>modal(mode==="login"?"register":"login");
$("#accountForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const payload=Object.fromEntries(f);try{const d=await api(`/api/${mode}`,{method:"POST",body:JSON.stringify(payload)});user=d.user;$("#modal").classList.add("hidden");renderUser()}catch(err){$("#formError").textContent=err.message}};
async function renderUser(){try{const d=await api("/api/me");user=d.user;if(!user){$("#accountStatus").textContent=tr("notLogged");return}$("#accountStatus").innerHTML=`<strong>${tr("loggedGreeting")}, ${escapeHtml(user.name)}!</strong><p>${tr("activeAccount")}: ${escapeHtml(user.email)}</p><label>${tr("describeSite")}<textarea id="sitePrompt" rows="4" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:10px;background:#08111f;color:white;border:1px solid #304761" placeholder="${tr("promptPlaceholder")}"></textarea></label><button class="primary" id="generate">${tr("generate")}</button><div id="generated"></div><button class="outline" id="logout" style="margin-top:12px">${tr("logout")}</button>`;$("#generate").onclick=generate;$("#logout").onclick=async()=>{await api("/api/logout",{method:"POST"});user=null;renderUser()}}catch(e){}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function generate(){const b=$("#generate"),out=$("#generated");b.disabled=true;b.textContent=tr("generating");out.textContent=tr("working");try{const d=await api("/api/generate",{method:"POST",body:JSON.stringify({prompt:$("#sitePrompt").value})});out.innerHTML=`<p><strong>${escapeHtml(d.title)}</strong></p><a class="primary" target="_blank" rel="noreferrer" href="${d.url}">${tr("openSite")}<p><a href="${d.url}" target="_blank">${d.url}</a></p>`}catch(e){out.textContent=e.message}finally{b.disabled=false;b.textContent=tr("generate")}}
document.querySelectorAll(".buy").forEach(b=>b.onclick=async()=>{if(!user){modal("register");$("#formError").textContent=tr("createAccountFirst");return}b.disabled=true;b.textContent=tr("checkoutWait");try{const d=await api("/api/checkout",{method:"POST",body:JSON.stringify({planId:b.dataset.plan})});location.href=d.url}catch(e){alert(e.message);b.disabled=false;b.textContent="Escolher plano"}});
renderUser();
document.querySelector("#languageSelect").addEventListener("change",e=>applyLanguage(e.target.value));
applyLanguage(currentLanguage);
