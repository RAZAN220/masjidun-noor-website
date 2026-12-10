const dns = require('dns');
const mongoose = require('mongoose');

const configureDnsServers = () => {
  const configuredServers = process.env.MONGO_DNS_SERVERS;
  if (!configuredServers || !configuredServers.trim()) {
    return;
  }

  const servers = configuredServers.split(',').map((server) => server.trim());
  if (servers.some((server) => !server)) {
    throw new Error('MONGO_DNS_SERVERS must contain comma-separated DNS server IP addresses');
  }

  try {
    dns.setServers(servers);
  } catch {
    throw new Error('MONGO_DNS_SERVERS must contain valid DNS server IP addresses');
  }
};

const formatConnectionError = (error) => {
  const causes = [];
  let current = error;
  while (current && !causes.includes(current)) {
    causes.push(current);
    current = current.cause;
  }

  const code = causes.find((cause) => cause.code)?.code;
  const syscall = causes.find((cause) => cause.syscall)?.syscall;
  const isSrvLookupFailure = syscall === 'querySrv'
    || causes.some((cause) => /querySrv/i.test(cause.message || ''));

  if (isSrvLookupFailure) {
    return `MongoDB Atlas DNS SRV lookup failed${code ? ` (${code})` : ''}. Check that the configured DNS resolver permits SRV queries and that outbound DNS is available. The URI and credentials were omitted.`;
  }

  const errorName = causes.find((cause) => cause.name)?.name || 'Error';
  return `MongoDB connection failed (${errorName}${code ? `, ${code}` : ''}). Check Atlas cluster status, Network Access, and database-user settings. The URI and credentials were omitted.`;
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();
  if (!mongoUri) {
    throw new Error('MONGO_URI is not configured');
  }

  let parsedUri;
  try {
    parsedUri = new URL(mongoUri);
  } catch {
    throw new Error('MONGO_URI is malformed; check its protocol and hostname');
  }

  if (!['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) || !parsedUri.hostname) {
    throw new Error('MONGO_URI must use mongodb:// or mongodb+srv:// and include a hostname');
  }

  configureDnsServers();

  try {
    await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  } catch (error) {
    throw new Error(formatConnectionError(error));
  }
};

module.exports = connectDB;
