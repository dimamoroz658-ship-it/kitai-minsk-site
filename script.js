// После создания отдельного Worker укажем здесь его публичный URL.
// Не вставляйте сюда BOT_TOKEN или другие секреты.
const TELEGRAM_WORKER_URL = "https://morozchina-leads.dimamoroz658.workers.dev";

const form = document.getElementById("lead-form");
const message = document.getElementById("form-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  message.className = "form-message";

  if (!form.reportValidity()) return;

  if (!TELEGRAM_WORKER_URL) {
    message.textContent = "Форма подготовлена, но ещё не подключена к Telegram. Следующий шаг — настроить безопасный канал отправки заявок.";
    message.classList.add("error");
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  const originalText = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.textContent = "Отправляем…";

  const data = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch(TELEGRAM_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error("Request failed");
    message.textContent = "Заявка отправлена. Я свяжусь с тобой по указанному контакту.";
    message.classList.add("success");
    form.reset();
  } catch (error) {
    message.textContent = "Не удалось отправить заявку. Попробуй ещё раз немного позже.";
    message.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalText;
  }
});
