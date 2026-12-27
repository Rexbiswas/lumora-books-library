import { connectDB } from "@backend/lib/db";
import User from "@backend/models/User";

export async function findUserByEmail(email, { includePassword = false } = {}) {
  await connectDB();
  const query = User.findOne({ email: email.toLowerCase().trim() });
  if (includePassword) {
    query.select("+passwordHash");
  }
  return query.lean();
}

export async function findUserById(id) {
  await connectDB();
  return User.findById(id).lean();
}

export async function createUser(data) {
  await connectDB();
  const user = await User.create(data);
  const plain = user.toObject();
  delete plain.passwordHash;
  return plain;
}

export async function updateUserProfileById(id, updates) {
  await connectDB();
  return User.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();
}
