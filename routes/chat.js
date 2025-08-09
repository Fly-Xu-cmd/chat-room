const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
require("dotenv").config(); // 1. 读取 .env

// 聊天室页（JWT 验证失败则跳回 /）
router.get("/chat", mustAuth, (_, res) =>
  res.render("chat", { title: "实时聊天室" })
);

/* ====== 中间件：JWT 校验 ====== */
function mustAuth(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/");
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.redirect("/");
  }
}

module.exports = router;
