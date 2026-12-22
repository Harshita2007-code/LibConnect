import { Notification } from '../models/Notification.js';

export async function createNotification({
  userId,
  roleTarget = 'student',
  type = 'announcement',
  title,
  message,
  relatedEntityType = '',
  relatedEntityId = '',
  link = '',
  dedupeKey = undefined,
}) {
  if (dedupeKey) {
    const result = await Notification.findOneAndUpdate(
      { dedupeKey },
      {
        $setOnInsert: {
          userId,
          roleTarget,
          type,
          title,
          message,
          relatedEntityType,
          relatedEntityId: relatedEntityId ? String(relatedEntityId) : '',
          link,
          dedupeKey,
        },
      },
      { upsert: true, new: true }
    );
    return result;
  }

  return Notification.create({
    userId,
    roleTarget,
    type,
    title,
    message,
    relatedEntityType,
    relatedEntityId: relatedEntityId ? String(relatedEntityId) : '',
    link,
  });
}

export async function notifyLibrarians({
  UserModel,
  type = 'request',
  title,
  message,
  relatedEntityType = '',
  relatedEntityId = '',
  link = '/librarian/overview',
}) {
  const librarians = await UserModel.find({ role: 'librarian', accountStatus: 'active' }).select('_id');
  if (!librarians.length) return [];
  return Promise.all(
    librarians.map((lib) =>
      createNotification({
        userId: lib._id,
        roleTarget: 'librarian',
        type,
        title,
        message,
        relatedEntityType,
        relatedEntityId,
        link,
      })
    )
  );
}
