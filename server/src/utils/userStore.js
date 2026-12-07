const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Profile = require("../models/Profile");

const DEV_STORE_PATH = path.resolve(__dirname, "../../.dev-users.json");
const USER_FIELDS = new Set(["name", "email"]);
const PROFILE_FIELDS = new Set([
  "role",
  "universityId",
  "department",
  "phone",
  "bio",
  "favoriteGenres",
]);

function isMongoReady() {
  return mongoose.connection.readyState === 1;
}

function readDevStore() {
  if (!fs.existsSync(DEV_STORE_PATH)) return { users: [], profiles: [] };
  try {
    const raw = fs.readFileSync(DEV_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { users: parsed, profiles: [] };
    }
    return {
      users: Array.isArray(parsed?.users) ? parsed.users : [],
      profiles: Array.isArray(parsed?.profiles) ? parsed.profiles : [],
    };
  } catch {
    return { users: [], profiles: [] };
  }
}

function writeDevStore(store) {
  fs.writeFileSync(DEV_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

function mergeUserAndProfile(user, profile) {
  if (!user) return null;
  const id = user._id ? user._id.toString() : user.id;
  return {
    id,
    name: user.name,
    email: user.email,
    role: profile?.role || "student",
    universityId: profile?.universityId || "",
    department: profile?.department || "",
    phone: profile?.phone || "",
    bio: profile?.bio || "",
    favoriteGenres: Array.isArray(profile?.favoriteGenres)
      ? profile.favoriteGenres
      : [],
    createdAt: user.createdAt,
    updatedAt: profile?.updatedAt || user.updatedAt,
  };
}

async function ensureMongoProfile(userDoc) {
  let profile = await Profile.findOne({ user: userDoc._id });
  if (profile) {
    if (!profile.name || !profile.email) {
      profile.name = profile.name || userDoc.name;
      profile.email = profile.email || userDoc.email;
      await profile.save();
    }
    return profile;
  }

  const rawUser = await User.collection.findOne({ _id: userDoc._id });
  const allowedRoles = ["student", "librarian", "doctor", "instructor"];
  profile = await Profile.create({
    user: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: allowedRoles.includes(rawUser?.role) ? rawUser.role : "student",
    universityId: rawUser?.universityId || "",
    department: rawUser?.department || "",
    phone: rawUser?.phone || "",
    bio: rawUser?.bio || "",
    favoriteGenres: Array.isArray(rawUser?.favoriteGenres)
      ? rawUser.favoriteGenres
      : [],
  });

  await User.collection.updateOne(
    { _id: userDoc._id },
    {
      $unset: {
        role: "",
        universityId: "",
        department: "",
        phone: "",
        bio: "",
        favoriteGenres: "",
      },
    }
  );

  return profile;
}

async function findUserByEmail(email, { includePassword = false } = {}) {
  const normalized = email.trim().toLowerCase();
  if (isMongoReady()) {
    const query = User.findOne({ email: normalized });
    if (includePassword) query.select("+password");
    const userDoc = await query.exec();
    if (!userDoc) return null;
    const profileDoc = await ensureMongoProfile(userDoc);
    return { userDoc, profileDoc };
  }

  const store = readDevStore();
  const user = store.users.find((u) => u.email === normalized) || null;
  if (!user) return null;
  const profile = store.profiles.find((p) => p.user === user.id) || null;
  const { password: _pw, ...safeUser } = user;
  return {
    userDoc: includePassword ? { ...user } : safeUser,
    profileDoc: profile,
  };
}

async function findUserById(id, { includePassword = false } = {}) {
  if (isMongoReady()) {
    if (!mongoose.isValidObjectId(id)) return null;
    const query = User.findById(id);
    if (includePassword) query.select("+password");
    const userDoc = await query.exec();
    if (!userDoc) return null;
    const profileDoc = await ensureMongoProfile(userDoc);
    return { userDoc, profileDoc };
  }

  const store = readDevStore();
  const user = store.users.find((u) => u.id === id) || null;
  if (!user) return null;
  const profile = store.profiles.find((p) => p.user === user.id) || null;
  const { password: _pw, ...safeUser } = user;
  return {
    userDoc: includePassword ? { ...user } : safeUser,
    profileDoc: profile,
  };
}

async function createUser({ name, email, password, role = "student" }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoReady()) {
    const userDoc = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    try {
      const profileDoc = await Profile.create({
        user: userDoc._id,
        name: userDoc.name,
        email: userDoc.email,
        role,
      });
      return mergeUserAndProfile(userDoc, profileDoc);
    } catch (error) {
      await User.deleteOne({ _id: userDoc._id });
      throw error;
    }
  }

  const store = readDevStore();
  if (store.users.some((u) => u.email === normalizedEmail)) {
    const err = new Error("Email already registered.");
    err.statusCode = 409;
    throw err;
  }

  const now = new Date().toISOString();
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const userId = crypto.randomUUID();

  const userRecord = {
    id: userId,
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    createdAt: now,
    updatedAt: now,
  };

  const profileRecord = {
    id: crypto.randomUUID(),
    user: userId,
    name: userRecord.name,
    email: userRecord.email,
    role,
    universityId: "",
    department: "",
    phone: "",
    bio: "",
    favoriteGenres: [],
    createdAt: now,
    updatedAt: now,
  };

  store.users.push(userRecord);
  store.profiles.push(profileRecord);
  writeDevStore(store);

  return mergeUserAndProfile(userRecord, profileRecord);
}

async function updateUserProfile(id, updates) {
  const userUpdates = {};
  const profileUpdates = {};

  for (const [key, value] of Object.entries(updates)) {
    if (USER_FIELDS.has(key)) {
      userUpdates[key] = value;
      profileUpdates[key] = value;
    } else if (PROFILE_FIELDS.has(key)) {
      profileUpdates[key] = value;
    }
  }

  if (isMongoReady()) {
    let userDoc = null;
    if (Object.keys(userUpdates).length > 0) {
      userDoc = await User.findByIdAndUpdate(
        id,
        { $set: userUpdates },
        { new: true, runValidators: true }
      );
    } else {
      userDoc = await User.findById(id);
    }
    if (!userDoc) return null;

    let profileDoc = null;
    if (Object.keys(profileUpdates).length > 0) {
      profileDoc = await Profile.findOneAndUpdate(
        { user: userDoc._id },
        {
          $set: {
            name: userDoc.name,
            email: userDoc.email,
            ...profileUpdates,
          },
          $setOnInsert: { user: userDoc._id },
        },
        { new: true, upsert: true, runValidators: true }
      );
    } else {
      profileDoc = await ensureMongoProfile(userDoc);
    }

    return mergeUserAndProfile(userDoc, profileDoc);
  }

  const store = readDevStore();
  const userIndex = store.users.findIndex((u) => u.id === id);
  if (userIndex === -1) return null;

  const now = new Date().toISOString();
  if (Object.keys(userUpdates).length > 0) {
    store.users[userIndex] = {
      ...store.users[userIndex],
      ...userUpdates,
      updatedAt: now,
    };
  }

  let profileIndex = store.profiles.findIndex((p) => p.user === id);
  if (profileIndex === -1) {
    store.profiles.push({
      id: crypto.randomUUID(),
      user: id,
      name: store.users[userIndex].name,
      email: store.users[userIndex].email,
      role: "student",
      universityId: "",
      department: "",
      phone: "",
      bio: "",
      favoriteGenres: [],
      createdAt: now,
      updatedAt: now,
      ...profileUpdates,
    });
    profileIndex = store.profiles.length - 1;
  } else if (Object.keys(profileUpdates).length > 0) {
    store.profiles[profileIndex] = {
      ...store.profiles[profileIndex],
      ...profileUpdates,
      updatedAt: now,
    };
  }

  writeDevStore(store);
  return mergeUserAndProfile(store.users[userIndex], store.profiles[profileIndex]);
}

async function updateUserPassword(id, newPassword) {
  if (isMongoReady()) {
    const user = await User.findById(id).select("+password");
    if (!user) return false;
    user.password = newPassword;
    await user.save();
    return true;
  }

  const store = readDevStore();
  const index = store.users.findIndex((u) => u.id === id);
  if (index === -1) return false;

  const salt = await bcrypt.genSalt(10);
  store.users[index].password = await bcrypt.hash(newPassword, salt);
  store.users[index].updatedAt = new Date().toISOString();
  writeDevStore(store);
  return true;
}

async function verifyPassword(record, candidatePassword) {
  const userDoc = record?.userDoc || record;
  if (!userDoc || !userDoc.password) return false;
  if (typeof userDoc.comparePassword === "function") {
    return userDoc.comparePassword(candidatePassword);
  }
  return bcrypt.compare(candidatePassword, userDoc.password);
}

function formatSafeUser(record) {
  if (!record) return null;
  if (record.userDoc) {
    return mergeUserAndProfile(record.userDoc, record.profileDoc);
  }
  return mergeUserAndProfile(record, null);
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile,
  updateUserPassword,
  verifyPassword,
  formatSafeUser,
};
