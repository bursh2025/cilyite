// Bounds [left, top, right, bottom] are read from each original JPEG.
// Every sequence matches recurring stair enclosures on consecutive sheets.
// Directions refer to drawing axes. The finished flights are schematic.
const staircases = [
  {
    id: 'west-core',
    direction: 'x',
    levels: [
      [1, [13, 391, 69, 422]],
      [2, [13, 398, 69, 433]],
      [3, [13, 332, 68, 367]],
      [4, [12, 299, 68, 330]],
    ],
  },
  {
    id: 'central-west-core',
    direction: 'z',
    levels: [
      [1, [369, 335, 415, 395]],
      [2, [364, 345, 411, 408]],
      [3, [365, 279, 412, 341]],
      [4, [359, 244, 403, 304]],
    ],
  },
  {
    id: 'central-east-core',
    direction: 'z',
    levels: [
      [1, [578, 335, 624, 396]],
      [2, [572, 345, 619, 408]],
      [3, [572, 279, 620, 341]],
      [4, [563, 244, 608, 304]],
    ],
  },
  {
    id: 'east-core',
    direction: 'z',
    levels: [
      [1, [984, 312, 1012, 362]],
      [2, [971, 317, 1002, 364]],
      [3, [971, 251, 1002, 305]],
      [4, [959, 218, 985, 270]],
      [5, [731, 134, 792, 244]],
    ],
  },
  {
    id: 'lower-east-core',
    direction: 'x',
    levels: [
      [1, [865, 375, 914, 397]],
      [2, [853, 383, 902, 409]],
    ],
  },
  {
    id: 'south-central-core',
    direction: 'x',
    levels: [
      [3, [563, 458, 630, 503]],
      [4, [548, 423, 612, 466]],
    ],
  },
  {
    id: 'southeast-core',
    direction: 'x',
    levels: [
      [3, [914, 460, 964, 502]],
      [4, [898, 426, 946, 455]],
      [5, [610, 580, 728, 642]],
    ],
  },
];

export default staircases;
