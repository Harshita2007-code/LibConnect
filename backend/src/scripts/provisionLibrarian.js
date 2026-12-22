import bcrypt from 'bcryptjs';
import { getEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';
import { getLibrarySettings } from '../services/settingsService.js';

async function provisionLibrarian() {
  const env = getEnv();
  const name = process.env.LIBRARIAN_NAME || process.argv[2];
  const email = process.env.LIBRARIAN_EMAIL || process.argv[3];
  const password = process.env.LIBRARIAN_PASSWORD || process.argv[4];
  const memberId = (process.env.LIBRARIAN_MEMBER_ID || process.argv[5] || 'LIB-2026-001').toUpperCase();

  if (!name || !email || !password) {
    console.error(
      'Usage: LIBRARIAN_NAME="..." LIBRARIAN_EMAIL="..." LIBRARIAN_PASSWORD="..." npm run provision:librarian'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Librarian password must be at least 8 characters long.');
    process.exit(1);
  }

  await connectDatabase(env.MONGODB_URI);
  await getLibrarySettings();

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ $or: [{ email: normalizedEmail }, { memberId }] });
  if (existing) {
    console.log(`Librarian account already exists (${existing.email} / ${existing.memberId}).`);
    await disconnectDatabase();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const librarian = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'librarian',
    roleLabel: 'Chief University Librarian',
    department: 'Central Library Administration',
    memberId,
    accountStatus: 'active',
    maxBooksAllowed: 15,
    yearlyGoal: 20,
    avatarColor: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300',
  });

  console.log(`Provisioned Librarian account: ${librarian.name} (${librarian.email} / ${librarian.memberId})`);
  await disconnectDatabase();
}

provisionLibrarian().catch(async (err) => {
  console.error('Failed to provision librarian:', err.message);
  await disconnectDatabase();
  process.exit(1);
});
