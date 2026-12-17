/* Meowde iOS app shell.
 * Runs only inside the Capacitor app; on the web it returns at once.
 * No network requests, accounts, analytics or learning-record reads.
 * Native features: haptic answer feedback, a daily study reminder (local
 * notification, scheduled on the device), the iOS share sheet for invites,
 * and status-bar styling. Learning content and the Python runtime are bundled
 * by tools/native/build-native-web.cjs so lessons work offline.
 */
(function () {
  "use strict";
  var cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== "function" || !cap.isNativePlatform()) return;
  if (window.__meowdeNativeShell) return;
  window.__meowdeNativeShell = true;

  var PUBLIC_ORIGIN = "https://meowde.vercel.app";
  var REMINDER_KEY = "meowde-native-reminder-v1";
  var REMINDER_ID = 4201;
  var plugins = cap.Plugins || {};
  window.MEOWDE_PUBLIC_ORIGIN = PUBLIC_ORIGIN;
  document.documentElement.setAttribute("data-native-app", cap.getPlatform ? cap.getPlatform() : "ios");

  function english() {
    try { return typeof S !== "undefined" && S && S.lang === "en"; } catch (error) { return false; }
  }
  function tr(ko, en) { return english() ? en : ko; }
  function call(plugin, method, options) {
    var target = plugins[plugin];
    if (!target || typeof target[method] !== "function") return Promise.reject(new Error(plugin + " unavailable"));
    return Promise.resolve(target[method](options || {}));
  }
  function quiet(promise) { return promise.catch(function () { return null; }); }

  // Status bar: dark text on the app's light background.
  quiet(call("StatusBar", "setStyle", { style: "LIGHT" }));

  // Haptics when an answer is checked.
  var lastFeedback = "";
  function questionKey() {
    try { return typeof S !== "undefined" && S ? S.lessonIndex + "/" + S.idx + "/" + (S.queue ? S.queue.length : 0) : location.pathname; } catch (error) { return location.pathname; }
  }
  function feedbackHaptic(node) {
    if (!node || !node.classList) return;
    var ok = node.classList.contains("ok") || node.classList.contains("correct");
    var no = (node.classList.contains("no") || node.classList.contains("wrong")) && !node.classList.contains("lesson-save-warning");
    if (!ok && !no) return;
    var key = questionKey() + (ok ? ":ok" : ":no") + ":" + (node.textContent || "").length;
    if (key === lastFeedback) return;
    lastFeedback = key;
    quiet(call("Haptics", "notification", { type: ok ? "SUCCESS" : "WARNING" }));
  }

  // Daily study reminder, kept only on this device.
  function readReminder() {
    try {
      var value = JSON.parse(localStorage.getItem(REMINDER_KEY) || "null");
      if (value && typeof value === "object" && typeof value.time === "string" && /^\d{2}:\d{2}$/.test(value.time)) return value;
    } catch (error) { /* fall through to default */ }
    return { enabled: false, time: "20:00" };
  }
  function writeReminder(value) {
    try { localStorage.setItem(REMINDER_KEY, JSON.stringify(value)); } catch (error) { /* storage full: keep running */ }
  }
  function schedule(value) {
    var parts = value.time.split(":");
    return call("LocalNotifications", "cancel", { notifications: [{ id: REMINDER_ID }] })
      .catch(function () { return null; })
      .then(function () {
        if (!value.enabled) return true;
        return call("LocalNotifications", "schedule", {
          notifications: [{
            id: REMINDER_ID,
            title: "Meowde",
            body: tr("오늘의 5분 Python, 고양이 코치가 기다리고 있어요.", "Your 5-minute Python lesson is ready."),
            schedule: { on: { hour: Number(parts[0]), minute: Number(parts[1]) }, allowWhileIdle: true }
          }]
        }).then(function () { return true; });
      });
  }
  function enableReminder(value) {
    return call("LocalNotifications", "requestPermissions").then(function (result) {
      if (!result || result.display !== "granted") return false;
      value.enabled = true;
      writeReminder(value);
      return schedule(value);
    });
  }
  function renderReminderRow(settings) {
    if (!settings || settings.querySelector("[data-native-reminder]")) return;
    var value = readReminder();
    var row = document.createElement("div");
    row.className = "my-settings-row native-reminder";
    row.setAttribute("data-native-reminder", "1");
    row.innerHTML =
      '<label class="native-reminder-toggle"><input type="checkbox" ' + (value.enabled ? "checked" : "") + '> <span></span></label>' +
      '<input type="time" class="native-reminder-time" value="' + value.time + '" step="300">' +
      '<p class="my-local-note native-reminder-status" role="status" aria-live="polite"></p>';
    row.querySelector("label span").textContent = tr("매일 학습 알림", "Daily study reminder");
    row.querySelector(".native-reminder-time").setAttribute("aria-label", tr("알림 시간", "Reminder time"));
    var toggle = row.querySelector("input[type=checkbox]");
    var time = row.querySelector(".native-reminder-time");
    var status = row.querySelector(".native-reminder-status");
    function show(message) { status.textContent = message; }
    toggle.addEventListener("change", function () {
      var next = readReminder();
      next.time = time.value || next.time;
      if (toggle.checked) {
        enableReminder(next).then(function (ok) {
          if (ok) { show(tr("매일 " + next.time + "에 알려 드릴게요.", "We'll remind you daily at " + next.time + ".")); return; }
          toggle.checked = false;
          show(tr("알림이 꺼져 있어요. 설정 앱에서 Meowde 알림을 허용해 주세요.", "Notifications are off. Allow them for Meowde in Settings."));
        }).catch(function () { toggle.checked = false; show(tr("알림을 설정하지 못했어요.", "Could not set the reminder.")); });
      } else {
        next.enabled = false;
        writeReminder(next);
        quiet(schedule(next));
        show(tr("알림을 껐어요.", "Reminder turned off."));
      }
    });
    time.addEventListener("change", function () {
      var next = readReminder();
      if (!/^\d{2}:\d{2}$/.test(time.value)) return;
      next.time = time.value;
      writeReminder(next);
      if (next.enabled) quiet(schedule(next).then(function () { show(tr("매일 " + next.time + "에 알려 드릴게요.", "We'll remind you daily at " + next.time + ".")); }));
    });
    var anchor = settings.querySelector(".my-settings-row");
    if (anchor && anchor.nextSibling) settings.insertBefore(row, anchor.nextSibling); else settings.appendChild(row);
  }

  // Records live on the device in the app, not in a browser.
  function localNoteCopy(node) {
    if (node.textContent === "기록은 현재 브라우저에 저장돼요.") node.textContent = "기록은 이 기기에 저장돼요.";
    else if (node.textContent === "Records are saved in this browser.") node.textContent = "Records are saved on this device.";
  }

  // The app shows only subjects people can study now; unfinished ones stay on the website.
  var PENDING = /준비 중|coming soon/i;
  function hidePending(root) {
    root.querySelectorAll("select option[disabled]").forEach(function (option) {
      if (PENDING.test(option.textContent)) option.remove();
    });
    root.querySelectorAll(".course.pending").forEach(function (card) { card.remove(); });
    root.querySelectorAll(".meowde-subject-page > p").forEach(function (node) {
      if (node.textContent.indexOf("아직 없는 수업은 준비 중이라고 표시해요") !== -1) node.textContent = "과목을 골라 바로 배워요. 과목을 이동해도 기존 진도는 따로 유지돼요.";
      else if (node.textContent.indexOf("준비 중인 과목은 시작 버튼이 없으며") !== -1) node.textContent = "학습 기록은 과목별로 이 기기에 저장돼요.";
    });
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    hidePending(root);
    if (root.matches(".feedback")) feedbackHaptic(root);
    root.querySelectorAll(".feedback").forEach(feedbackHaptic);
    var settings = root.matches("details.my-settings") ? root : root.querySelector("details.my-settings");
    if (settings) renderReminderRow(settings);
    root.querySelectorAll(".my-local-note").forEach(localNoteCopy);
  }

  // iOS share sheet for the Together invite.
  function bindShare() {
    var button = document.getElementById("share");
    var link = document.getElementById("link");
    if (!button || !link || button.hasAttribute("data-native-share")) return;
    button.setAttribute("data-native-share", "1");
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      var status = document.getElementById("status");
      call("Share", "share", { title: "Meowde", text: tr("Meowde에서 같이 공부해요.", "Study with me on Meowde."), url: link.value, dialogTitle: "Meowde" })
        .then(function () { if (status) status.textContent = tr("초대 링크를 공유했어요.", "Invite link shared."); })
        .catch(function (error) {
          if (error && /cancel/i.test(String(error.message || error))) return;
          var fallback = document.getElementById("copy-fallback");
          if (fallback) fallback.hidden = false;
          link.focus(); link.select();
          if (status) status.textContent = tr("아래 링크를 복사해 주세요.", "Copy the link below.");
        });
    }, true);
  }

  function start() {
    var style = document.createElement("style");
    style.textContent =
      ".native-reminder{display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 10px}" +
      ".native-reminder-toggle{display:flex;align-items:center;gap:8px;min-height:44px;font-weight:800}" +
      ".native-reminder-toggle input{width:22px;height:22px}" +
      ".native-reminder-time{min-height:44px;font:inherit;border:1.5px solid rgba(68,49,36,.15);border-radius:12px;padding:0 10px;background:#fff}" +
      ".native-reminder-status{grid-column:1/-1;margin:0}.native-reminder-status:empty{display:none}";
    document.head.appendChild(style);
    scan(document.body);
    bindShare();
    new MutationObserver(function (records) {
      records.forEach(function (record) { record.addedNodes.forEach(scan); });
    }).observe(document.body, { childList: true, subtree: true });
    var saved = readReminder();
    if (saved.enabled) {
      quiet(call("LocalNotifications", "checkPermissions").then(function (result) {
        if (result && result.display === "granted") return schedule(saved);
        return null;
      }));
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
