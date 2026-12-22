import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is required');
  }
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(uri);
  } catch (err) {
    if (err?.syscall === 'querySrv' && (err.code === 'ECONNREFUSED' || err.code === 'ETIMEOUT')) {
      // Fallback to public DNS when local resolver refuses SRV lookups (common on Windows)
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri);
    } else {
      throw err;
    }
  }
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
