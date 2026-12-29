(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  // Planned 5-level structure with terraced grain elevator layouts
  GB.LEVELS = [
    {
      id: 1,
      name: "Threshing Floor",
      grainTarget: 5,
      launcher: { x: 185, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 340, h: 24, mound: true },
        { x: 350, y: 454, w: 220, h: 22, mound: true },
        { x: 540, y: 382, w: 220, h: 22, mound: true },
        { x: 720, y: 310, w: 200, h: 22, mound: true }
      ],
      bobbins: [
        { x: 112, y: 506, r: 12, color: "#c94c38" },
        { x: 412, y: 441, r: 13, color: "#d67d3e" },
        { x: 615, y: 369, r: 13, color: "#4d8a7b" }
      ],
      spools: [
        { x: 495, y: 427, w: 42, h: 52, color: "#b84339" },
        { x: 690, y: 355, w: 44, h: 54, color: "#d9923b" },
        { x: 790, y: 281, w: 48, h: 58, color: "#447a6c" },
        { x: 858, y: 283, w: 42, h: 52, color: "#8c4a62" }
      ]
    },
    {
      id: 2,
      name: "Timber Loft",
      grainTarget: 8,
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 300, h: 24, mound: true },
        { x: 330, y: 440, w: 240, h: 22, mound: true },
        { x: 590, y: 360, w: 320, h: 22, mound: true }
      ],
      bobbins: [{ x: 110, y: 506, r: 12, color: "#c94c38" }],
      spools: [
        { x: 460, y: 413, w: 44, h: 54, color: "#b84339" },
        { x: 750, y: 333, w: 48, h: 56, color: "#447a6c" }
      ]
    },
    {
      id: 3,
      name: "Spool Rafters",
      grainTarget: 10,
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 280, h: 24, mound: true },
        { x: 360, y: 410, w: 240, h: 22, mound: true },
        { x: 640, y: 300, w: 260, h: 22, mound: true }
      ],
      bobbins: [{ x: 110, y: 506, r: 12, color: "#c94c38" }],
      spools: [{ x: 760, y: 273, w: 48, h: 56, color: "#d9923b" }]
    },
    {
      id: 4,
      name: "Silo Crosswind",
      grainTarget: 12,
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 260, h: 24, mound: true },
        { x: 340, y: 430, w: 260, h: 22, mound: true },
        { x: 630, y: 330, w: 280, h: 22, mound: true }
      ],
      bobbins: [{ x: 110, y: 506, r: 12, color: "#c94c38" }],
      spools: [{ x: 770, y: 303, w: 48, h: 56, color: "#8c4a62" }]
    },
    {
      id: 5,
      name: "Grand Loom",
      grainTarget: 15,
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 260, h: 24, mound: true },
        { x: 330, y: 420, w: 260, h: 22, mound: true },
        { x: 620, y: 310, w: 290, h: 22, mound: true }
      ],
      bobbins: [{ x: 110, y: 506, r: 12, color: "#c94c38" }],
      spools: [{ x: 770, y: 283, w: 48, h: 56, color: "#447a6c" }]
    }
  ];
})();
