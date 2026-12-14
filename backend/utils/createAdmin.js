/**
 * One-time utility: creates or resets the default admin account.
 * Run once with:  node utils/createAdmin.js
 */
import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'

const ADMIN = {
  firstName: 'Admin',
  lastName:  'YTGurukul',
  email:     'admin@ytgurukul.com',
  password:  'Admin@1234',
  role:      'admin',
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('✓ Connected to MongoDB')

  const existing = await User.findOne({ email: ADMIN.email })

  if (existing) {
    // Reset password and ensure role is admin
    existing.password = ADMIN.password
    existing.role     = 'admin'
    await existing.save()
    console.log('✓ Admin account updated (password reset)')
  } else {
    await User.create(ADMIN)
    console.log('✓ Admin account created')
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  Email    :', ADMIN.email)
  console.log('  Password :', ADMIN.password)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  await mongoose.disconnect()
  process.exit(0)
}

main().catch((err) => {
  console.error('✗ Error:', err.message)
  process.exit(1)
})
