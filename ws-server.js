const WebSocket = require("ws");
const jwt = require("jsonwebtoken");
const redis = require("./configs/redis");

// 定义用户状态常量
const USER_STATUS = {
  ONLINE: 1,
  OFFLINE: 2,
};

// 启动 WebSocket 服务
module.exports = (server) => {
  const wss = new WebSocket.Server({
    server,
    // 握手阶段拦截
    verifyClient: (info, cb) => {
      const cookies = info.req.headers.cookie || "";
      console.log("cookies", cookies);
      // 从 cookies 中提取 token
      const token = cookies.match(/token=([^;]+)/)?.[1];
      if (!token) return cb(false, 401, "Missing token");

      try {
        jwt.verify(token, process.env.JWT_SECRET);
        cb(true); // 放行
      } catch {
        cb(false, 401, "Invalid token");
      }
    },
  });

  // 监听客户端连接
  wss.on("connection", (ws, req) => {
    console.log("客户端连接成功");
    // 解析用户名
    const cookies = req.headers.cookie || "";
    const token = cookies.match(/token=([^;]+)/)?.[1];
    ws.username = "匿名用户";
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        ws.username = payload.username || ws.username;

        // 设置用户在线状态
        const userKey = `user:${ws.username}`;
        redis
          .hset(userKey, "status", USER_STATUS.ONLINE)
          .catch((err) => console.error("设置用户在线状态失败:", err));
      } catch (e) {
        // token无效，保持匿名
        console.error("Token 验证失败:", e);
      }
    }

    // 广播欢迎消息给所有客户端
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(
          JSON.stringify({
            type: "sys",
            text: `欢迎 ${ws.username} 进入聊天室`,
            number: wss.clients.size,
          })
        );
      }
    });

    // 广播
    ws.on("message", (data) => {
      console.log("收到消息:", data);
      const message = JSON.parse(data);

      // 广播给所有客户端
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(
            JSON.stringify({
              type: "chat",
              from: ws.username,
              text: message.text,
              time: new Date().toLocaleString(),
              number: wss.clients.size,
            })
          );
        }
      });
    });

    // 监听断开连接
    ws.on("close", async () => {
      console.log(`用户 ${ws.username} 断开连接`);

      try {
        if (ws.username && ws.username !== "匿名用户") {
          const userKey = `user:${ws.username}`;
          // 更新用户状态为离线
          await redis.hset(userKey, "status", USER_STATUS.OFFLINE);
          console.log(`用户 ${ws.username} 状态已更新为离线`);

          // 广播用户离开消息
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(
                JSON.stringify({
                  type: "sys",
                  text: `${ws.username} 离开了聊天室`,
                  number: wss.clients.size, // 减去即将断开的连接
                })
              );
            }
          });
        }
      } catch (error) {
        console.error(`更新用户 ${ws.username} 状态失败:`, error);
      }
    });
  });
};
