const crypto=require('crypto');const {db,clean,makePassword,setSession,hash}=require('../_auth');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});try{
const b=req.body||{},fullName=clean(b.fullName,140),email=clean(b.email,180).toLowerCase(),phone=clean(b.phone,40),country=clean(b.country,80),password=typeof b.password==='string'?b.password:'';
if(fullName.length<2||!/^\S+@\S+\.\S+$/.test(email)||phone.length<6||!country||password.length<10)return res.status(400).json({error:'Enter your name, valid email, phone, country and a password of at least 10 characters.'});
const d=await db(),users=d.collection('users');if(await users.findOne({email}))return res.status(409).json({error:'An account with this email already exists.'});
const p=makePassword(password),now=new Date(),r=await users.insertOne({fullName,email,phone,country,passwordSalt:p.salt,passwordHash:p.passwordHash,role:'candidate',createdAt:now,updatedAt:now});
const token=crypto.randomBytes(32).toString('hex');await d.collection('sessions').insertOne({userId:r.insertedId,tokenHash:hash(token),createdAt:now,expiresAt:new Date(Date.now()+7*864e5)});setSession(res,token);return res.status(201).json({ok:true,user:{fullName,email,phone,country}});
}catch(e){console.error(e);return res.status(500).json({error:'Registration is temporarily unavailable.'});}};
