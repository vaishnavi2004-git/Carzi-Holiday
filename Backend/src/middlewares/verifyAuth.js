import { firebaseAdmin } from "../services/firebase.js";

export const verifyAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token missing",
      });
    }

    const token = header.split(" ")[1];

    const decoded = await firebaseAdmin.auth().verifyIdToken(token);

    req.user = decoded;

    next();
  } catch (err) {
    console.error("Auth Error:", err);

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};