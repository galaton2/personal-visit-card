/* ============================================================
   app.js — Клиентская логика сайта-визитки
   Глобальный объект window.App
   ============================================================ */

(function () {
  "use strict";

  window.App = {
    version: "1.0.0",
    selectors: {
      form: "#feedback-form",
      links: "a[href]",
      inputs: "[required]"
    },
    state: {
      formValid: false,
      reducedMotion: false
    },

    init: function () {
      this.state.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      this.setupLinks();

      var form = document.querySelector(this.selectors.form);
      if (form) {
        form.addEventListener("submit", this.onFormSubmit.bind(this));
      }

      document.addEventListener("click", this.onLinkClick.bind(this));
    },

    setupLinks: function () {
      var links = document.querySelectorAll(this.selectors.links);
      var currentHost = window.location.hostname;

      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var href = link.getAttribute("href");
        if (!href) continue;

        try {
          var url = new URL(href, window.location.href);
          if (url.protocol === "http:" || url.protocol === "https:") {
            if (url.hostname !== currentHost) {
              link.setAttribute("target", "_blank");
              link.setAttribute("rel", "noopener noreferrer");
            }
          }
        } catch (e) {
          // Относительные и специальные ссылки (mailto:, tel:) оставляем без изменений
        }
      }
    },

    validateForm: function (formElement) {
      if (!(formElement instanceof HTMLFormElement)) {
        return { valid: false, errors: { form: "Некорректный элемент формы" } };
      }

      var errors = {};
      var inputs = formElement.querySelectorAll(this.selectors.inputs);

      for (var i = 0; i < inputs.length; i++) {
        var input = inputs[i];
        var name = input.name || input.id || "поле";
        var value = input.value.trim();

        if (input.required && value === "") {
          errors[name] = "Поле обязательно для заполнения";
          continue;
        }

        if (value !== "" && input.type === "email") {
          var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            errors[name] = "Введите корректный адрес электронной почты";
          }
        }

        if (value !== "" && input.type === "tel") {
          var phoneRegex = /^\+?\d[\d\s\-\(\)]{6,}\d$/;
          if (!phoneRegex.test(value)) {
            errors[name] = "Введите корректный номер телефона";
          }
        }
      }

      this.state.formValid = Object.keys(errors).length === 0;
      return {
        valid: this.state.formValid,
        errors: errors
      };
    },

    showFeedback: function (targetElement, type, message) {
      if (!targetElement || !message) return;

      var existing = targetElement.parentNode.querySelector(".feedback-message");
      if (existing) {
        existing.remove();
      }

      var messageEl = document.createElement("div");
      messageEl.className = "feedback-message " + type;
      messageEl.textContent = message;
      messageEl.setAttribute("role", "alert");
      messageEl.setAttribute("aria-live", "polite");

      if (targetElement.parentNode) {
        targetElement.parentNode.insertBefore(
          messageEl,
          targetElement.nextSibling
        );
      }

      setTimeout(function () {
        if (messageEl.parentNode) {
          messageEl.remove();
        }
      }, 5000);
    },

    onFormSubmit: function (event) {
      event.preventDefault();

      var form = event.currentTarget;
      var result = this.validateForm(form);

      if (result.valid) {
        this.showFeedback(
          form,
          "success",
          "Сообщение успешно отправлено. Спасибо!"
        );
        form.reset();
      } else {
        var errorMessages = Object.values(result.errors).join(" ");
        this.showFeedback(
          form,
          "error",
          errorMessages || "Исправьте ошибки в форме."
        );
      }
    },

    onLinkClick: function (event) {
      var link = event.target.closest(this.selectors.links);
      if (!link) return;

      var href = link.getAttribute("href");
      if (!href) return;

      try {
        var url = new URL(href, window.location.href);
        if (
          (url.protocol === "http:" || url.protocol === "https:") &&
          url.hostname !== window.location.hostname
        ) {
          event.preventDefault();
          window.open(href, "_blank", "noopener,noreferrer");
        }
      } catch (e) {
        // mailto:, tel:, # и другие не-HTTP ссылки открываются по умолчанию
      }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      window.App.init();
    });
  } else {
    window.App.init();
  }
})();
