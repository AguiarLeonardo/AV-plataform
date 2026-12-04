export interface ContactFormConfig {
  formId: string;
  feedbackId: string;
  lang: "es" | "en";
  source: "contactanos" | "en-contact" | "store-contacto-ventas";
  sendingLabel: string;
  defaultSuccessMessage: string;
  defaultErrorMessage: string;
}

const SUCCESS_CLASSES = ["border-green-200", "bg-green-50", "text-green-800"];
const ERROR_CLASSES = ["border-red-200", "bg-red-50", "text-red-800"];

export function initContactForm({
  formId,
  feedbackId,
  lang,
  source,
  sendingLabel,
  defaultSuccessMessage,
  defaultErrorMessage,
}: ContactFormConfig): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  const feedback = document.getElementById(feedbackId);
  if (!form) return;

  const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const startedAtInput = form.querySelector<HTMLInputElement>('input[name="form_started_at"]');
  const resetTimestamp = () => {
    if (startedAtInput) {
      startedAtInput.value = String(Date.now());
    }
  };
  resetTimestamp();

  const showFeedback = (kind: "success" | "error", text: string) => {
    if (!feedback) return;
    feedback.classList.remove("hidden", ...SUCCESS_CLASSES, ...ERROR_CLASSES);
    feedback.classList.add(...(kind === "success" ? SUCCESS_CLASSES : ERROR_CLASSES));
    feedback.setAttribute("role", kind === "error" ? "alert" : "status");
    feedback.textContent = text;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const originalLabel = submitButton?.textContent ?? "";
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = sendingLabel;
      submitButton.classList.add("opacity-70", "cursor-not-allowed");
    }

    if (feedback) {
      feedback.classList.add("hidden");
    }

    const data = new FormData(form);
    const getField = (...keys: string[]): string => {
      for (const key of keys) {
        const val = data.get(key);
        if (typeof val === "string" && val.trim() !== "") {
          return val.trim();
        }
      }
      return "";
    };

    const payload = {
      name: getField("name", "nombre"),
      email: getField("email"),
      message: getField("message", "mensaje"),
      phone: getField("phone", "telefono"),
      company: getField("company", "empresa"),
      subject: getField("subject", "asunto"),
      service: getField("service", "interest"),
      company_website: getField("company_website"),
      form_started_at: getField("form_started_at"),
      lang,
      source,
    };

    try {
      const endpoint = form.getAttribute("action") || "/api/contact.php";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      let result: { ok?: boolean; message?: string; error?: string } | null = null;
      try {
        result = (await response.json()) as { ok?: boolean; message?: string; error?: string };
      } catch {
        result = null;
      }

      if (response.ok && result?.ok) {
        showFeedback("success", result.message || defaultSuccessMessage);
        form.reset();
        resetTimestamp();
      } else {
        showFeedback("error", result?.error || defaultErrorMessage);
      }
    } catch {
      showFeedback("error", defaultErrorMessage);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
        submitButton.classList.remove("opacity-70", "cursor-not-allowed");
      }
    }
  });
}
