(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  // Planned 5-level structure for future phases
  GB.LEVELS = [
    { id: 1, name: "Threshing Floor", grainTarget: 5 },
    { id: 2, name: "Timber Loft", grainTarget: 8 },
    { id: 3, name: "Spool Rafters", grainTarget: 10 },
    { id: 4, name: "Silo Crosswind", grainTarget: 12 },
    { id: 5, name: "Grand Loom", grainTarget: 15 }
  ];
})();
