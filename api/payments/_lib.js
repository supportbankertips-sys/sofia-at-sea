const { MongoClient } = require('mongodb');
const crypto = require('crypto');
let client;
async function db(){
  if(!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if(!client){client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});await client.connect();}
  return client.db(process.env.MONGODB_DB||'sofia_at_sea');
}
function baseUrl(req){return (process.env.APP_BASE_URL||`https://${req.headers.host}`).replace(/\/$/,'');}
function safeEqual(a,b){if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y);}
async function readRaw(req){if(Buffer.isBuffer(req.body))return req.body;if(typeof req.body==='string')return Buffer.from(req.body);const chunks=[];for await(const c of req)chunks.push(c);return Buffer.concat(chunks);}
async function markPaid(orderId,providerRef,meta={}){
  const d=await db();
  return d.collection('payments').updateOne({orderId,status:{$ne:'Paid'}},{$set:{status:'Paid',providerReference:String(providerRef||''),paidAt:new Date(),providerMeta:meta,updatedAt:new Date()}});
}
async function getOrder(orderId){const d=await db();return d.collection('payments').findOne({orderId});}
module.exports={db,baseUrl,safeEqual,readRaw,markPaid,getOrder};
