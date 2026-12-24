const { MongoClient } = require('mongodb');

let cachedClient;
async function getCollection() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if (!cachedClient) {
    cachedClient = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    await cachedClient.connect();
  }
  const db = cachedClient.db(process.env.MONGODB_DB || 'sofia_at_sea');
  return db.collection('applications');
}

function clean(value, max = 180) {
  return typeof value === 'string' ? value.trim().replace(/[<>]/g, '').slice(0, max) : '';
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const body = req.body || {};
    const reference = `SAS-${require('crypto').randomBytes(5).toString('hex').toUpperCase()}`;
    const application = {
      reference,
      firstName: clean(body.firstName, 80),
      lastName: clean(body.lastName, 80),
      email: clean(body.email, 180).toLowerCase(),
      phone: clean(body.phone, 40),
      country: clean(body.country, 80),
      position: clean(body.position, 120),
      experience: clean(body.experience, 1000),
      availability: clean(body.availability, 80),
      message: clean(body.message, 1500),
      consent: body.consent === true,
      status: 'Received',
      createdAt: new Date(),
      source: 'Sofia at Sea website'
    };
    if (!application.firstName || !application.lastName || !/^\S+@\S+\.\S+$/.test(application.email) || !application.phone || !application.country || !application.position || !application.consent) {
      return res.status(400).json({ error: 'Please complete all required fields and accept the privacy notice.' });
    }
    const collection = await getCollection();
    const result = await collection.insertOne(application);
    return res.status(201).json({ ok: true, reference });
  } catch (error) {
    console.error('Application submission failed:', error.message);
    return res.status(500).json({ error: 'We could not submit your application right now. Please try again later.' });
  }
};
