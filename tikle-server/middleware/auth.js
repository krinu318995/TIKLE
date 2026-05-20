import jwt from "jsonwebtoken";

const JWT_KEY = process.env.JWT_KEY;

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  console.log(`토큰 확인: ${token}`);
  console.log(`토큰 확인: {token}`);

  if (!token) return res.status(401).json({ message: "토큰이 없습니다." });

  jwt.verify(token, JWT_KEY, (err, user) => {
    if (err)
      return res.status(403).json({ message: "유효하지 않은 토큰입니다." });
    req.user = user; // 토큰에 담긴 user 정보(id, email)를 req에 주입
    next();
  });
};

export default authenticateToken;
