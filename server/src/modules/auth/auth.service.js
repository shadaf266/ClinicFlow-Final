import User from "../../models/User.js";
import ApiError from "../../utils/ApiError.js";
import generateToken from "../../utils/generateToken.js";
import Clinic from "../../models/Clinic.js";

const PUBLIC_ROLES = ["doctor", "receptionist"];

// Never send the password hash back to the client
const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  clinic: user.clinic,
  createdAt: user.createdAt,
});

export const registerUser = async ({ name, email, password, role, phone }) => {
  if (!name?.trim() || !email || !password) {
    throw new ApiError(400, "Name, email and password are required");
  }
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  // First registered user becomes admin; everyone else cannot choose "admin"
  const isFirstUser = (await User.countDocuments()) === 0;
  const finalRole = isFirstUser
    ? "admin"
    : PUBLIC_ROLES.includes(role)
    ? role
    : "receptionist";

  let clinic = await Clinic.findOne();
  if (!clinic && isFirstUser) {
    clinic = await Clinic.create({ name: "My Clinic" });
  }
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    role: finalRole,
    clinic: clinic?._id,
  });

  return { user: sanitizeUser(user), token: generateToken(user._id, user.role) };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );

  // Same message for both cases so attackers can't tell which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Your account is deactivated");
  }

  return { user: sanitizeUser(user), token: generateToken(user._id, user.role) };
};