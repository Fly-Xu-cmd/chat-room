var express = require("express");
var router = express.Router();

/* GET home page. */
router.get("/", function (req, res, next) {
  console.log("进入首页，渲染登录页面");
  res.render("login", { title: "请登录" });
});

module.exports = router;
