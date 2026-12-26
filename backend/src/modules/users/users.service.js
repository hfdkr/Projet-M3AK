import prisma from "../../config/database.js";

/** The only user fields that ever leave the server. */
export const toPublicUser = ({ id, email, fullName, phone, city, role, onboardedAt, createdAt }) => ({
  id,
  email,
  fullName,
  phone,
  city,
  role,
  isOnboarded: Boolean(onboardedAt),
  createdAt,
});

export async function updateProfile(userId, { isOnboarded, ...fields }) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { ...fields, ...(isOnboarded && { onboardedAt: new Date() }) },
  });
  return toPublicUser(user);
}
