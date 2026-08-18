import { firebaseAdmin } from "../services/firebase.js";

export const verifyAdmin = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Authorization token missing" });
    }

    const token = header.slice(7).trim();
    if (!token) {
      return res.status(401).json({ success: false, message: "Authorization token missing" });
    }

    const decoded = await firebaseAdmin.auth().verifyIdToken(token);
    const isAdmin = decoded.admin === true || decoded.role === "admin";

    if (!isAdmin) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    return res.status(401).json({ success: false, message: "Invalid or expired admin token" });
  }
};
