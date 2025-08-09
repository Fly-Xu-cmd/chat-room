const express = require("express");
const jwt = require("jsonwebtoken");
const redis = require("../configs/redis");
require("dotenv").config(); // 1. 读取 .env

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).send("用户名不能为空");
    }

    // 将用户信息存储到 Redis
    const userKey = `user:${username}`;
    if ((await redis.hget(userKey, "status")) === "1") {
      return res.status(400).json({ error: "用户已登录，请勿重复登录" });
    }

    // 生成 token
    const token = jwt.sign({ username }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });

    // 如果用户已存在，更新状态
    await redis.hset(userKey, "status", 1);
    // 设置过期时间（2小时）
    await redis.expire(userKey, 7200);

    res.cookie("token", token, { httpOnly: true });
    res.json({
      success: true,
    });
  } catch (e) {
    console.error("登录失败:", e);
    res.status(500).send("服务器错误");
  }
});

module.exports = router;
