const express = require("express");
const session = require("express-session");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const Database = require("better-sqlite3");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const db = new Database(process.env.DB_PATH || "./nexa.sqlite");
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, plan_id TEXT NOT NULL, amount INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending', checkout_url TEXT, invoice_slug TEXT, transaction_nsu TEXT,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS sites (
 id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, title TEXT NOT NULL,
 slug TEXT UNIQUE NOT NULL, html TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id)
);
`);

const plans = {
  start: { name: "NEXA Start", price: 5990, display: "R$ 59,90", description: "Acesso inicial à plataforma e criação de site com IA." },
  pro: { name: "NEXA Pro", price: 9990, display: "R$ 99,90", description: "Mais recursos para criar e personalizar seu site." },
  premium: { name: "NEXA Premium", price: 12990, display: "R$ 129,90", description: "Pacote completo de criação e personalização." }
};

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  secret: process.env.SESSION_SECRET || "development-only-change-me",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7*24*60*60*1000 }
}));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 15*60*1000, limit: 80, standardHeaders: true, legacyHeaders: false }));

function auth(req,res,next){ if(!req.session.user) return res.status(401).json({error:"Entre na sua conta para continuar."}); next(); }
function safeUser(u){ return {id:u.id,name:u.name,email:u.email}; }

app.get("/api/me",(req,res)=>res.json({user:req.session.user || null}));
app.post("/api/register", async (req,res)=>{
  const {name,email,password}=req.body||{};
  if(!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !password || password.length<8)
    return res.status(400).json({error:"Informe nome, e-mail válido e senha com pelo menos 8 caracteres."});
  try {
    const hash=await bcrypt.hash(password,12);
    const info=db.prepare("INSERT INTO users(name,email,password_hash) VALUES(?,?,?)").run(name.trim(),email.toLowerCase(),hash);
    const user=db.prepare("SELECT id,name,email FROM users WHERE id=?").get(info.lastInsertRowid);
    req.session.user=safeUser(user); res.json({user:req.session.user});
  } catch(e){ res.status(409).json({error:"Este e-mail já está cadastrado."}); }
});
app.post("/api/login", async (req,res)=>{
  const {email,password}=req.body||{};
  const u=db.prepare("SELECT * FROM users WHERE email=?").get(String(email||"").toLowerCase());
  if(!u || !(await bcrypt.compare(password||"",u.password_hash))) return res.status(401).json({error:"E-mail ou senha incorretos."});
  req.session.user=safeUser(u); res.json({user:req.session.user});
});
app.post("/api/logout",(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get("/api/plans",(req,res)=>res.json(Object.entries(plans).map(([id,p])=>({id,...p}))));

app.post("/api/checkout",auth,async(req,res)=>{
  const plan=plans[req.body.planId];
  if(!plan) return res.status(400).json({error:"Plano inválido."});
  const handle=process.env.INFINITEPAY_HANDLE;
  if(!handle) return res.status(503).json({error:"Checkout ainda não configurado. O administrador precisa cadastrar a InfiniteTag no servidor."});
  const orderId=crypto.randomUUID();
  const body={
    handle, order_nsu:orderId,
    redirect_url:`${SITE_URL}/pagamento-retorno`,
    webhook_url:`${SITE_URL}/api/infinitepay-webhook`,
    items:[{quantity:1,price:plan.price,description:`${plan.name} - NEXA IA`}]
  };
  try{
    const response=await fetch("https://api.checkout.infinitepay.io/links",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const data=await response.json();
    if(!response.ok || !data.url) throw new Error(data.message || "Não foi possível criar o checkout.");
    db.prepare("INSERT INTO orders(id,user_id,plan_id,amount,status,checkout_url) VALUES(?,?,?,?,?,?)")
      .run(orderId,req.session.user.id,req.body.planId,plan.price,"pending",data.url);
    res.json({url:data.url});
  }catch(e){res.status(502).json({error:"Falha ao gerar o pagamento. Confira a configuração da InfinitePay e tente novamente."});}
});

// O webhook não é considerado prova suficiente sozinho: a confirmação real é feita em /payment_check.
app.post("/api/infinitepay-webhook",async(req,res)=>{
  res.sendStatus(200);
  try{
    const event=req.body||{};
    const orderId=event.order_nsu;
    if(!orderId || !event.transaction_nsu || !event.invoice_slug) return;
    const order=db.prepare("SELECT * FROM orders WHERE id=?").get(orderId);
    if(!order || order.status==="paid") return;
    const handle=process.env.INFINITEPAY_HANDLE;
    const check=await fetch("https://api.checkout.infinitepay.io/payment_check",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({handle,order_nsu:orderId,transaction_nsu:event.transaction_nsu,slug:event.invoice_slug})
    });
    const result=await check.json();
    if(result.success && result.paid && Number(result.amount)===order.amount){
      db.prepare("UPDATE orders SET status='paid',invoice_slug=?,transaction_nsu=? WHERE id=?")
        .run(event.invoice_slug,event.transaction_nsu,orderId);
    }
  }catch(e){ console.error("Webhook InfinitePay:",e.message); }
});

app.get("/api/orders",auth,(req,res)=>{
  const rows=db.prepare("SELECT id,plan_id,amount,status,created_at FROM orders WHERE user_id=? ORDER BY created_at DESC").all(req.session.user.id);
  res.json(rows);
});
app.post("/api/generate",auth,async(req,res)=>{
  const prompt=String(req.body.prompt||"").trim();
  if(prompt.length<15 || prompt.length>3000) return res.status(400).json({error:"Descreva seu site em pelo menos 15 caracteres (máximo 3000)."});
  if(!process.env.OPENAI_API_KEY) return res.status(503).json({error:"Gerador de IA ainda não configurado. O administrador precisa adicionar a chave da API no servidor."});
  try{
    const ai=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":`Bearer ${process.env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-5",input:`Crie um site completo em HTML único, responsivo e acessível, com CSS interno. Não use JavaScript externo, links de pagamento, formulários que enviem dados nem alegações falsas. Retorne SOMENTE o HTML. Descrição do cliente: ${prompt}`})});
    const data=await ai.json();
    if(!ai.ok) throw new Error(data.error?.message||"Erro na API de IA");
    const html=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
    if(!html || !html.toLowerCase().includes("<html")) throw new Error("A IA não retornou um HTML válido.");
    const title=(html.match(/<title[^>]*>(.*?)<\/title>/i)||[])[1]||"Meu site";
    const slug=`${slugify(title)}-${crypto.randomBytes(3).toString("hex")}`;
    const info=db.prepare("INSERT INTO sites(user_id,title,slug,html) VALUES(?,?,?,?)").run(req.session.user.id,title.slice(0,100),slug,html);
    res.json({id:info.lastInsertRowid,title,slug,url:`${SITE_URL}/s/${slug}`,html});
  }catch(e){res.status(502).json({error:"Não foi possível gerar o site agora. Tente novamente."});}
});
function slugify(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,45)||"site";}
app.get("/api/sites",auth,(req,res)=>res.json(db.prepare("SELECT id,title,slug,created_at FROM sites WHERE user_id=? ORDER BY id DESC").all(req.session.user.id)));
app.get("/s/:slug",(req,res)=>{
  const site=db.prepare("SELECT html FROM sites WHERE slug=?").get(req.params.slug);
  if(!site) return res.status(404).send("Site não encontrado.");
  res.type("html").send(site.html);
});
app.get("/pagamento-retorno",(req,res)=>res.sendFile(path.join(__dirname,"public","retorno.html")));

app.get("/api/admin/summary",(req,res)=>{
  const email=process.env.ADMIN_EMAIL, password=process.env.ADMIN_PASSWORD;
  if(!email || !password || req.headers["x-admin-email"]!==email || req.headers["x-admin-password"]!==password)
    return res.status(403).json({error:"Acesso administrativo não autorizado."});
  res.json({
    users:db.prepare("SELECT COUNT(*) n FROM users").get().n,
    sites:db.prepare("SELECT COUNT(*) n FROM sites").get().n,
    orders:db.prepare("SELECT COUNT(*) n FROM orders").get().n,
    paid:db.prepare("SELECT COUNT(*) n FROM orders WHERE status='paid'").get().n
  });
});

app.listen(PORT,()=>console.log(`NEXA IA rodando na porta ${PORT}`));
