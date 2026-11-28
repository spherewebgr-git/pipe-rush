// Pipe Rush: Android-specific behaviour for the Capacitor build.
// The game itself lives in index.html and stays unchanged.
(function () {
  // Pause sound when the app goes to the background, resume when it returns.
  document.addEventListener('visibilitychange', function () {
    try {
      if (typeof audio === 'undefined' || !audio) return;
      if (document.hidden) audio.suspend(); else audio.resume();
    } catch (e) {}
  });

  var App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (!App) return;

  // Android Back: in a level it opens Settings (pause); inside Settings it goes back / resumes.
  // Elsewhere a second press within 2 s exits. The ammonite window ignores it (Collect is the only way out).
  var lastBack = 0;
  App.addListener('backButton', function () {
    try {
      if (window.PR && PR.confirmOpen()) { PR.backFromConfirm(); return; }
      if (window.PR && PR.settingsOpen()) { PR.closeSettings(); return; }
      if (typeof mode !== 'undefined' && mode === 'fossil') return;
      if (typeof mode !== 'undefined' && mode === 'play' && window.PR) { PR.openSettings(); return; }
    } catch (e) {}
    var now = Date.now();
    if (now - lastBack < 2000) { App.exitApp(); return; }
    lastBack = now;
    try { if (typeof setStatus === 'function') setStatus('Press Back again to exit', 'Your museum collection is saved.'); } catch (e) {}
  });
})();
