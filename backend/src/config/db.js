import dns from 'node:dns'
import mongoose from 'mongoose'

const dnsServers = process.env.DNS_SERVERS
  ?.split(',')
  .map((server) => server.trim())
  .filter(Boolean)

if (dnsServers?.length) {
  dns.setServers(dnsServers)
}

const getMongoUri = () => {
  const mongoUri = process.env.MONGO_URI?.trim()
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set. Add your MongoDB connection string to backend/.env.')
  }

  const queryStart = mongoUri.indexOf('?')
  if (queryStart === -1) return mongoUri

  const baseUri = mongoUri.slice(0, queryStart)
  const options = mongoUri.slice(queryStart + 1).split('&')
  const validOptions = options.filter((option) => {
    const optionName = option.split('=', 1)[0]
    return optionName.trim().length > 0
  })
  const removedOptions = options.length - validOptions.length

  if (removedOptions > 0) {
    console.warn(
      `Ignoring ${removedOptions} MongoDB URI query parameter(s) with empty names; check backend/.env.`,
    )
  }

  return validOptions.length > 0 ? `${baseUri}?${validOptions.join('&')}` : baseUri
}

export const connectDB = async () => {
  try {
    await mongoose.connect(getMongoUri())
    console.log('MongoDB connected')
  } catch (err) {
    console.error('MongoDB error:', err.message)
    process.exit(1)
  }
}