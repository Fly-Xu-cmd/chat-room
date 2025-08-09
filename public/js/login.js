document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const username = formData.get("username");

  try {
    const response = await fetch("/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "登录失败");
    }

    if (data.success) {
      window.location.href = "/chat";
    }
  } catch (error) {
    showError(error.message);
  }
});

function showError(message) {
  const errorDiv = document.getElementById("error-message");
  errorDiv.textContent = message;
  errorDiv.classList.add("show");

  // 3秒后自动隐藏错误提示
  setTimeout(() => {
    errorDiv.classList.remove("show");
  }, 3000);
}
