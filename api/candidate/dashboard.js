const {db,userFromRequest}=require('../_auth');module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});try{
const u=await userFromRequest(req);if(!u)return res.status(401).json({error:'Please sign in.'});const d=await db();
const applications=await d.collection('applications').find({email:u.email},{projection:{_id:0,firstName:1,lastName:1,email:1,position:1,reference:1,status:1,createdAt:1}}).sort({createdAt:-1}).limit(50).toArray();
const payments=await d.collection('payments').find({email:u.email},{projection:{_id:0,orderId:1,status:1,amountUsd:1,createdAt:1,reference:1}}).sort({createdAt:-1}).limit(50).toArray();
return res.status(200).json({user:{fullName:u.fullName,email:u.email,phone:u.phone,country:u.country},applications,payments});
}catch(e){console.error(e);return res.status(500).json({error:'Could not load dashboard.'});}};
