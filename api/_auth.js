const crypto=require('crypto'); const {MongoClient}=require('mongodb'); let client;
async function db(){if(!process.env.MONGODB_URI)throw Error('MONGODB_URI is not configured');if(!client){client=new MongoClient(process.env.MONGODB_URI);await client.connect();}return client.db(process.env.MONGODB_DB||'sofia_at_sea');}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function cookie(req,n){const x=(req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(n+'='));return x?decodeURIComponent(x.slice(n.length+1)):'';}
async function userFromRequest(req){const t=cookie(req,'sas_session');if(!t)return null;const d=await db(),s=await d.collection('sessions').findOne({tokenHash:hash(t),expiresAt:{$gt:new Date()}});return s?d.collection('users').findOne({_id:s.userId},{projection:{passwordHash:0,passwordSalt:0}}):null;}
function setSession(res,t){res.setHeader('Set-Cookie',`sas_session=${encodeURIComponent(t)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`);}
function clearSession(res){res.setHeader('Set-Cookie','sas_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');}
function clean(v,n=160){return typeof v==='string'?v.trim().replace(/[<>]/g,'').slice(0,n):'';}
function makePassword(p){const salt=crypto.randomBytes(16).toString('hex');return {salt,passwordHash:crypto.scryptSync(p,salt,64).toString('hex')};}
function verify(p,s,h){const a=crypto.scryptSync(p,s,64);return crypto.timingSafeEqual(a,Buffer.from(h,'hex'));}
module.exports={db,hash,cookie,userFromRequest,setSession,clearSession,clean,makePassword,verify};
