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
        { x: 412, y: 441, r: 13, color: "#c94c38" },
        { x: 615, y: 369, r: 13, color: "#d67d3e" },
        { x: 800, y: 297, r: 13, color: "#4d8a7b" }
      ],
      spools: [
        { x: 468, y: 427, w: 36, h: 48, color: "#b84339" },
        { x: 512, y: 427, w: 36, h: 48, color: "#d9923b" },
        { x: 668, y: 355, w: 36, h: 48, color: "#447a6c" },
        { x: 712, y: 355, w: 36, h: 48, color: "#8c4a62" },
        { x: 852, y: 283, w: 36, h: 48, color: "#c96f3a" },
        { x: 892, y: 283, w: 36, h: 48, color: "#5e7a4f" }
      ],
      walls: [
        { x1: 310, y1: 185, x2: 465, y2: 140 },
        { x1: 575, y1: 205, x2: 715, y2: 260 }
      ],
      hoppers: [
        { x: 470, y: 292, w: 62, h: 46, cyclePeriod: 4.2, phaseOffset: 0.0, idle: true }
      ],
      hints: [
        "Drag & release (or Arrows + Space) to launch a thread shuttle.",
        "Bounce off an angled bumper first, then wind bobbins #1 → #2 → #3."
      ]
    },
    {
      id: 2,
      name: "Timber Loft",
      grainTarget: 8,
      timeLimit: 100,
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 300, h: 24, mound: true },
        { x: 330, y: 440, w: 240, h: 22, mound: true },
        { x: 590, y: 360, w: 320, h: 22, mound: true }
      ],
      bobbins: [
        { x: 375, y: 427, r: 13, color: "#c94c38" },
        { x: 495, y: 427, r: 13, color: "#d67d3e" },
        { x: 660, y: 347, r: 13, color: "#4d8a7b" },
        { x: 820, y: 347, r: 13, color: "#8c4a62" }
      ],
      spools: [
        { x: 430, y: 413, w: 34, h: 46, color: "#b84339" },
        { x: 538, y: 413, w: 34, h: 46, color: "#d9923b" },
        { x: 618, y: 333, w: 34, h: 46, color: "#447a6c" },
        { x: 715, y: 333, w: 34, h: 46, color: "#8c4a62" },
        { x: 765, y: 333, w: 34, h: 46, color: "#c96f3a" },
        { x: 874, y: 333, w: 34, h: 46, color: "#5e7a4f" }
      ],
      walls: [
        { x1: 340, y1: 170, x2: 500, y2: 125 },
        { x1: 600, y1: 195, x2: 735, y2: 245 },
        { x1: 850, y1: 170, x2: 905, y2: 320 }
      ],
      hoppers: [
        { x: 455, y: 280, w: 62, h: 46, cyclePeriod: 3.8, phaseOffset: 0.0, idle: false },
        { x: 695, y: 278, w: 62, h: 46, cyclePeriod: 4.2, phaseOffset: 1.9, idle: false }
      ],
      hints: [
        "Hoppers now cycle OPEN and CLOGGED. Time limit: 100s."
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
      bobbins: [
        { x: 405, y: 397, r: 12, color: "#c94c38" },
        { x: 480, y: 397, r: 12, color: "#d67d3e" },
        { x: 555, y: 397, r: 12, color: "#4d8a7b" },
        { x: 700, y: 287, r: 12, color: "#8c4a62" },
        { x: 820, y: 287, r: 12, color: "#c96f3a" }
      ],
      spools: [
        { x: 65, y: 491, w: 32, h: 44, color: "#b84339" },
        { x: 100, y: 491, w: 32, h: 44, color: "#d9923b" },
        { x: 135, y: 491, w: 32, h: 44, color: "#447a6c" },
        { x: 245, y: 491, w: 32, h: 44, color: "#8c4a62" },
        { x: 280, y: 491, w: 32, h: 44, color: "#c96f3a" },
        { x: 760, y: 273, w: 32, h: 44, color: "#5e7a4f" },
        { x: 872, y: 273, w: 32, h: 44, color: "#d9923b" }
      ],
      walls: [
        { x1: 350, y1: 185, x2: 500, y2: 135 },
        { x1: 615, y1: 175, x2: 740, y2: 220 },
        { x1: 870, y1: 130, x2: 905, y2: 280 }
      ],
      hoppers: [
        {
          x: 460,
          y: 285,
          w: 60,
          h: 44,
          cyclePeriod: 3.6,
          phaseOffset: 0.0,
          idle: false,
          rail: { x1: 380, y1: 285, x2: 560, y2: 285, speed: 1.4 }
        },
        {
          x: 700,
          y: 225,
          w: 60,
          h: 44,
          cyclePeriod: 4.0,
          phaseOffset: 1.6,
          idle: false,
          rail: { x1: 635, y1: 245, x2: 810, y2: 205, speed: 1.2 }
        }
      ],
      hints: [
        "5 ordered bobbins! Time your shots past the hoppers moving on rails."
      ]
    },
    {
      id: 4,
      name: "Silo Crosswind",
      grainTarget: 12,
      wind: { x: 85, y: 0 },
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 260, h: 24, mound: true },
        { x: 340, y: 430, w: 260, h: 22, mound: true },
        { x: 630, y: 330, w: 280, h: 22, mound: true }
      ],
      bobbins: [
        { x: 388, y: 417, r: 12, color: "#c94c38" },
        { x: 472, y: 417, r: 12, color: "#d67d3e" },
        { x: 556, y: 417, r: 12, color: "#4d8a7b" },
        { x: 695, y: 317, r: 12, color: "#8c4a62" },
        { x: 815, y: 317, r: 12, color: "#c96f3a" }
      ],
      spools: [
        { x: 65, y: 491, w: 32, h: 44, color: "#b84339" },
        { x: 100, y: 491, w: 32, h: 44, color: "#d9923b" },
        { x: 135, y: 491, w: 32, h: 44, color: "#447a6c" },
        { x: 240, y: 491, w: 32, h: 44, color: "#8c4a62" },
        { x: 274, y: 491, w: 32, h: 44, color: "#c96f3a" },
        { x: 755, y: 303, w: 32, h: 44, color: "#5e7a4f" },
        { x: 874, y: 303, w: 32, h: 44, color: "#d9923b" }
      ],
      walls: [
        { x1: 315, y1: 185, x2: 465, y2: 140 },
        { cx: 585, cy: 235, length: 130, angle: -0.35, spinSpeed: 1.05 }
      ],
      hoppers: [
        { x: 455, y: 295, w: 60, h: 44, cyclePeriod: 3.6, phaseOffset: 0.0, idle: false },
        { x: 725, y: 255, w: 60, h: 44, cyclePeriod: 4.0, phaseOffset: 1.8, idle: false }
      ],
      hints: [
        "Gentle crosswind active! Watch the rotating bumper and curved aim preview."
      ]
    },
    {
      id: 5,
      name: "Grand Loom",
      grainTarget: 15,
      wind: { x: 65, y: 0 },
      launcher: { x: 180, y: 518 },
      terraces: [
        { x: 40, y: 518, w: 260, h: 24, mound: true },
        { x: 330, y: 420, w: 260, h: 22, mound: true },
        { x: 620, y: 310, w: 290, h: 22, mound: true }
      ],
      bobbins: [
        { x: 368, y: 407, r: 12, color: "#c94c38" },
        { x: 460, y: 407, r: 12, color: "#d67d3e" },
        { x: 552, y: 407, r: 12, color: "#4d8a7b" },
        { x: 665, y: 297, r: 12, color: "#8c4a62" },
        { x: 760, y: 297, r: 12, color: "#c96f3a" },
        { x: 855, y: 297, r: 12, color: "#5e7a4f" }
      ],
      spools: [
        { x: 64, y: 491, w: 30, h: 44, color: "#b84339" },
        { x: 96, y: 491, w: 30, h: 44, color: "#d9923b" },
        { x: 128, y: 491, w: 30, h: 44, color: "#447a6c" },
        { x: 240, y: 491, w: 30, h: 44, color: "#8c4a62" },
        { x: 272, y: 491, w: 30, h: 44, color: "#c96f3a" },
        { x: 414, y: 393, w: 30, h: 44, color: "#5e7a4f" },
        { x: 506, y: 393, w: 30, h: 44, color: "#d9923b" },
        { x: 712, y: 283, w: 30, h: 44, color: "#b84339" }
      ],
      walls: [
        { cx: 385, cy: 195, length: 120, angle: -0.3, spinSpeed: 0.9 },
        { cx: 650, cy: 185, length: 125, angle: 0.25, spinSpeed: -0.85 },
        { x1: 878, y1: 135, x2: 910, y2: 285 }
      ],
      hoppers: [
        {
          x: 455,
          y: 288,
          w: 58,
          h: 42,
          cyclePeriod: 4.0,
          phaseOffset: 0.0,
          idle: false,
          rail: { x1: 375, y1: 288, x2: 545, y2: 288, speed: 1.15 }
        },
        {
          x: 735,
          y: 235,
          w: 58,
          h: 42,
          cyclePeriod: 4.2,
          phaseOffset: 1.9,
          idle: false,
          rail: { x1: 655, y1: 245, x2: 830, y2: 220, speed: 1.05 }
        }
      ],
      hints: [
        "Final Loom: 6 ordered bobbins, limited spools (8). Use the rotating bumpers & wind!"
      ]
    }
  ];
})();
