// Lógica vanilla compartida entre los formularios estáticos de Soporte y
// Ventas (ticket.astro, contacto-ventas.astro): toggle B2B/B2C ("¿Compras
// para una empresa?" / campo Empresa oculto) y envío real a /api/contact.php
// cuando se configura `source` + `feedbackId`.
import { initContactForm } from "./contactForm";

interface SupportFormConfig {
  formId: string;
  submitId: string;
  successMessage: string;
  toggleLabelOn: string;
  toggleLabelOff: string;
  feedbackId?: string;
  source?: "store-contacto-ventas";
  sendingLabel?: string;
  errorMessage?: string;
}

export function initSupportForm({
  formId,
  submitId,
  successMessage,
  toggleLabelOn,
  toggleLabelOff,
  feedbackId,
  source,
  sendingLabel = "Enviando...",
  errorMessage = "No pudimos enviar tu solicitud en este momento. Por favor escríbenos directamente a proyectos@asiaven.com.",
}: SupportFormConfig) {
  const form = document.getElementById(formId) as HTMLFormElement | null;

  if (source && feedbackId) {
    initContactForm({
      formId,
      feedbackId,
      lang: "es",
      source,
      sendingLabel,
      defaultSuccessMessage: successMessage,
      defaultErrorMessage: errorMessage,
    });
  } else {
    const submitButton = document.getElementById(submitId);
    submitButton?.addEventListener("click", () => {
      if (!form?.checkValidity()) {
        form?.reportValidity();
        return;
      }
      alert(successMessage);
    });
  }

  const toggleButton = form?.querySelector<HTMLButtonElement>(".toggle-b2b");
  const businessFields = form?.querySelector<HTMLElement>(".business-fields");

  toggleButton?.addEventListener("click", () => {
    businessFields?.classList.toggle("hidden");
    const isHidden = businessFields?.classList.contains("hidden");
    toggleButton.textContent = isHidden ? toggleLabelOn : toggleLabelOff;
  });
}
