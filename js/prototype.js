/* ==========================================================
   M3ak Morocco — prototype.js
   Loaded on every page. Two jobs:
     1. shows a thin line at the top: this is a student prototype;
     2. answers the links that lead nowhere yet (href="#") with a
        clear message instead of doing nothing.
========================================================== */
(function () {
    "use strict";

    var TEXTS = {
        en: { notice: "Student prototype. Not an official government service. The data is sample data.", empty: "Demo: this page is not available in the prototype." },
        fr: { notice: "Prototype étudiant. Pas un service officiel de l’État. Les données sont des exemples.", empty: "Démo : cette page n’est pas disponible dans le prototype." },
        ar: { notice: "نموذج طلابي. ليس خدمة حكومية رسمية. البيانات أمثلة فقط.", empty: "عرض تجريبي: هذه الصفحة غير متاحة في هذا النموذج." }
    };

    function text(name) {
        var lang = window.M3akI18n ? window.M3akI18n.get() : "en";
        return (TEXTS[lang] || TEXTS.en)[name];
    }

    var bar = document.createElement("p");
    bar.setAttribute("role", "note");
    bar.style.cssText = "margin:0;padding:6px 16px;background:#084F34;color:#fff;font-size:12px;font-weight:600;line-height:1.5;text-align:center";
    bar.textContent = text("notice");
    document.body.insertBefore(bar, document.body.firstChild);
    document.addEventListener("m3ak:languagechange", function () { bar.textContent = text("notice"); });

    var note = null, timer = null;
    function say(message) {
        if (!note) {
            note = document.createElement("div");
            note.setAttribute("role", "status");
            note.style.cssText = "position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:100;max-width:92vw;padding:12px 20px;border-radius:999px;background:#0F1A15;color:#fff;font-size:14px;font-weight:500;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:opacity .3s";
            document.body.appendChild(note);
        }
        note.textContent = message;
        note.style.opacity = "1";
        clearTimeout(timer);
        timer = setTimeout(function () { note.style.opacity = "0"; }, 2600);
    }

    document.addEventListener("click", function (e) {
        var link = e.target.closest && e.target.closest('a[href="#"]');
        if (!link || e.defaultPrevented) { return; }   /* the page already handles this one */
        e.preventDefault();
        say(text("empty"));
    });
})();
