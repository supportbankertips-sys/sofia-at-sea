const crypto=require('crypto');const {db,clean,verify,setSession,hash}=require('../_auth');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});try{
const email=clean(req.body?.email,180).toLowerCase(),password=typeof req.body?.password==='string'?req.body.password:'',d=await db(),u=await d.collection('users').findOne({email});
if(!u||!verify(password,u.passwordSalt,u.passwordHash))return res.status(401).json({error:'Email or password is incorrect.'});
const token=crypto.randomBytes(32).toString('hex'),now=new Date();await d.collection('sessions').insertOne({userId:u._id,tokenHash:hash(token),createdAt:now,expiresAt:new Date(Date.now()+7*864e5)});setSession(res,token);return res.status(200).json({ok:true,user:{fullName:u.fullName,email:u.email,phone:u.phone,country:u.country,role:u.role}});
}catch(e){console.error(e);return res.status(500).json({error:'Login is temporarily unavailable.'});}};
