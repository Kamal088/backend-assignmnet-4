const { verifyToken } = require("../utils/token");
const { ObjectId } = require("mongodb");
const { getDatabase } = require("../config/database");

async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Access token is required." });
  }

  try {
    const payload = verifyToken(token);
    const user = await getDatabase().collection("users").findOne(
      { _id: new ObjectId(payload.sub) },
      { projection: { passwordHash: 0 } }
    );

    if (!user) return res.status(401).json({ message: "User account is no longer available." });
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired access token." });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to access this resource." });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
