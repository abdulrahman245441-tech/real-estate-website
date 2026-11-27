import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

const DESIGNATED_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'abdulrahman245441@gmail.com'
).toLowerCase();

export async function getOrCreateUser(
  uid: string,
  email: string,
  fullName?: string,
  avatarUrl?: string
) {
  try {
    const existingRows = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const existing = existingRows[0];

    let targetRole = existing?.role || 'patient';
    if (email.toLowerCase() === DESIGNATED_ADMIN_EMAIL) {
      targetRole = 'admin';
    } else if (!existing) {
      const adminCountRows = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(users)
        .where(eq(users.role, 'admin'));
      if ((adminCountRows[0]?.count ?? 0) === 0) {
        targetRole = 'admin';
      }
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: fullName && fullName.trim() ? fullName.trim() : email.split('@')[0],
        avatarUrl: avatarUrl || '',
        role: targetRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          avatarUrl: avatarUrl || existing?.avatarUrl || '',
          role: targetRole,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Failed to retrieve user profile.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  patch: {
    fullName?: string;
    phone?: string;
    countryCode?: string;
    dateOfBirth?: string;
    gender?: string;
    city?: string;
  }
) {
  try {
    const result = await db
      .update(users)
      .set({
        ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
        ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
        ...(patch.countryCode !== undefined ? { countryCode: patch.countryCode } : {}),
        ...(patch.dateOfBirth !== undefined ? { dateOfBirth: patch.dateOfBirth } : {}),
        ...(patch.gender !== undefined ? { gender: patch.gender } : {}),
        ...(patch.city !== undefined ? { city: patch.city } : {}),
      })
      .where(eq(users.uid, uid))
      .returning();

    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in updateUserProfile:', error);
    throw new Error('Failed to update patient profile.', { cause: error });
  }
}

export async function listUsers() {
  try {
    return await db.select().from(users);
  } catch (error) {
    console.error('Database query failed in listUsers:', error);
    throw new Error('Failed to load patient directory.', { cause: error });
  }
}

export async function updateUserRole(userId: number, role: 'patient' | 'admin') {
  try {
    const result = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in updateUserRole:', error);
    throw new Error('Failed to update user role.', { cause: error });
  }
}
