const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

// 导入路由模块
const loginRouter = require("./routes/login");
const chatRouter = require("./routes/chat");

const app = express();

app.set("view engine", "pug"); // 2. 模板引擎
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public")); // 3. 静态文件
app.use(cookieParser()); // 4. 解析 Cookie
app.use(express.urlencoded({ extended: true })); // 5. 解析表单
app.use(express.json()); // 6. 解析 JSON 请求体

// 设置静态文件目录
app.use(express.static(path.join(__dirname, "public")));
// console.log("_dirname", _dirname);

// 注册路由
app.get("/", (req, res) => {
  console.log("进入首页，渲染登录页面");

  res.render("login", { title: "请登录" });
});
app.use("/login", loginRouter);
app.use("/chat", chatRouter, (req, res) => {
  console.log("进入聊天室页");
  res.render("chat", { title: "聊天室" });
});

app.use((err, req, res, next) => {
  // 错误处理中间件
  console.error(err);
});

const server = app.listen(30001, () => {
  console.log("服务器启动成功，监听3001端口");
});

// 启动 WebSocket 服务
require("./ws-server")(server);
