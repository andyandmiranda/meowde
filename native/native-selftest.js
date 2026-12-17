/* CI-only check, bundled only when MEOWDE_NATIVE_SELFTEST=1. It logs to the Xcode console
   whether the app screen rendered and whether the bundled Python runtime and a Lab package run
   inside the iOS WebView. Release builds never include this file. */
(function () {
  "use strict";
  function log(message) { console.log("MEOWDE_SELFTEST " + message); }
  window.addEventListener("error", function (event) { log("page-error " + (event.message || event.type)); });
  window.addEventListener("unhandledrejection", function (event) { log("page-rejection " + String(event.reason && event.reason.message || event.reason)); });
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src; script.onload = resolve; script.onerror = function () { reject(new Error("could not load " + src)); };
      document.head.appendChild(script);
    });
  }
  setTimeout(function () {
    log("screen path=" + location.href + " tabbar=" + Boolean(document.querySelector(".tabbar")) + " pending-options=" + document.querySelectorAll("select option[disabled]").length + " native=" + Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()));
    var started = Date.now();
    (window.loadPyodide ? Promise.resolve() : loadScript("/pyodide/pyodide.js"))
      .then(function () { return window.loadPyodide({ indexURL: "/pyodide/" }); })
      .then(function (pyodide) {
        log("python " + pyodide.runPython("str(sum(range(10)))") + " in " + (Date.now() - started) + "ms");
        return pyodide.loadPackage(["numpy"]).then(function () {
          log("numpy " + pyodide.runPython("import numpy; str(int(numpy.arange(5).sum()))"));
        });
      })
      .then(function () { log("done ok"); })
      .catch(function (error) { log("failed " + (error && error.message || error)); });
  }, 4000);
})();
