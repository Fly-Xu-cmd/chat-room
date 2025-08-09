const socket = new WebSocket(`ws://${location.host}`);
const messages = document.getElementById("messages");
const form = document.getElementById("form");
const input = document.getElementById("input");

// 监听消息，并展示
socket.onmessage = (event) => {
  const { type, from, text, time, number } = JSON.parse(event.data);
  const div = document.createElement("div");
  div.innerHTML =
    type === "sys"
      ? `<em>${text},当前在线人数: ${number}</em>`
      : `<strong>${from}</strong>: <small>${time}</small>:${text}`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight; // 滚动到底部
};

// 发送消息
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  try {
    socket.send(JSON.stringify({ text: message }));
    input.value = ""; // 清空输入框
  } catch (err) {
    console.error("发送消息失败:", err);
    alert("发送失败，请检查网络连接");
  }
});
