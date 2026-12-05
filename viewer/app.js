// Loads one board from /boards/ and shows it in Excalidraw. Usage: /?board=name.excalidraw (default sample.excalidraw)
(function () {
  var asked = new URLSearchParams(location.search).get('board');
  var board = asked || 'sample.excalidraw';
  var valid = /^[A-Za-z0-9][A-Za-z0-9._ -]*\.excalidraw$/.test(board) && board.indexOf('..') < 0;
  var base = valid ? board.replace(/\.excalidraw$/, '') : 'board';

  function title(elements) {
    var n = elements.filter(function (e) { return !e.isDeleted; }).length;
    document.title = base + ' (' + n + ' elements) | Excalidraw local viewer';
  }

  function render(initial) {
    var App = function () {
      return React.createElement(ExcalidrawLib.Excalidraw, {
        initialData: initial,
        excalidrawAPI: function (api) { window.api = api; },
        onChange: function (elements, appState) {
          title(elements);
          if (window.stickiesUi) window.stickiesUi.sync(elements, appState);
        },
      });
    };
    ReactDOM.createRoot(document.getElementById('app')).render(React.createElement(App));
  }

  if (!valid) { console.error('Not a board name: ' + board); render(null); return; }
  fetch('boards/' + encodeURIComponent(board))
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      // files: picture data for image elements; without it pictures show as broken icons.
      // The canvas colour comes from the board when it has one (a board converted from Miro keeps Miro's grey).
      var canvas = (data.appState && data.appState.viewBackgroundColor) || '#ffffff';
      render({ elements: data.elements || [], files: data.files || {}, appState: { viewBackgroundColor: canvas, name: base }, scrollToContent: true });
    })
    .catch(function (err) {
      // The default sample may be absent when --boards points at another folder: start empty, say nothing.
      if (asked) console.error('Could not load ' + board + ': ' + err.message);
      render(null);
    });
})();
