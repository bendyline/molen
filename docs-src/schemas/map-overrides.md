# Map overrides (`molen/map-overrides@1`)

Rectangles of the mapped world, or the ground along a line, to clear, with the buildings, models and props a host places there instead.

## Example

```json
{
  "format": "molen/map-overrides@1",
  "title": "A warehouse where a landmark stood",
  "overrides": [
    {
      "id": "sample-warehouse",
      "area": {
        "center": [
          -122.3493,
          47.62051
        ],
        "size": [
          80,
          60
        ]
      },
      "surface": "paved",
      "buildings": [
        {
          "id": "shed",
          "rect": {
            "size": [
              48,
              30
            ]
          },
          "height": 9,
          "use": "warehouse",
          "wall": "#b9b4a8"
        }
      ],
      "props": [
        {
          "id": "lamp",
          "kind": "street_lamp",
          "position": [
            28,
            18
          ]
        }
      ],
      "ground": [
        {
          "id": "yard",
          "surface": "gravel",
          "rect": {
            "center": [
              0,
              22
            ],
            "size": [
              60,
              12
            ]
          }
        }
      ],
      "paths": [
        {
          "id": "walk",
          "kind": "footway",
          "points": [
            [
              -40,
              26
            ],
            [
              40,
              26
            ]
          ]
        }
      ]
    }
  ]
}
```

## JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "format": {
      "type": "string",
      "const": "molen/map-overrides@1"
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "overrides": {
      "maxItems": 256,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
            "description": "Stable id; names the features the override generates."
          },
          "area": {
            "anyOf": [
              {
                "type": "object",
                "properties": {
                  "center": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number",
                        "minimum": -180,
                        "maximum": 180
                      },
                      {
                        "type": "number",
                        "minimum": -85,
                        "maximum": 85
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2,
                    "description": "[longitude, latitude] of the rectangle center, the origin of the override frame."
                  },
                  "size": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number",
                        "minimum": 1,
                        "maximum": 2000
                      },
                      {
                        "type": "number",
                        "minimum": 1,
                        "maximum": 2000
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2,
                    "description": "[width, depth] in meters, each 1 to 2000."
                  },
                  "heading": {
                    "type": "number",
                    "description": "Compass heading the frame -z side faces, radians; default 0."
                  }
                },
                "required": [
                  "center",
                  "size"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "bounds": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number",
                        "minimum": -180,
                        "maximum": 180
                      },
                      {
                        "type": "number",
                        "minimum": -85,
                        "maximum": 85
                      },
                      {
                        "type": "number",
                        "minimum": -180,
                        "maximum": 180
                      },
                      {
                        "type": "number",
                        "minimum": -85,
                        "maximum": 85
                      }
                    ],
                    "items": false,
                    "minItems": 4,
                    "maxItems": 4,
                    "description": "WGS84 [west, south, east, north], at most 2000 m a side; the frame is north up."
                  }
                },
                "required": [
                  "bounds"
                ],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "line": {
                    "minItems": 2,
                    "maxItems": 256,
                    "type": "array",
                    "items": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": -180,
                          "maximum": 180
                        },
                        {
                          "type": "number",
                          "minimum": -85,
                          "maximum": 85
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "description": "A corridor: [longitude, latitude] points it runs along, at most 5000 m across; ending where it starts makes a loop. The frame is north up, its origin in the middle of the bounds."
                  },
                  "width": {
                    "type": "number",
                    "minimum": 1,
                    "maximum": 200,
                    "description": "Meters from edge to edge, 1 to 200."
                  }
                },
                "required": [
                  "line",
                  "width"
                ],
                "additionalProperties": false
              }
            ]
          },
          "clear": {
            "type": "object",
            "properties": {
              "buildings": {
                "anyOf": [
                  {
                    "type": "boolean"
                  },
                  {
                    "type": "string",
                    "const": "clip"
                  }
                ],
                "description": "Mapped footprints at least half inside the rectangle (default true); \"clip\" trims every footprint at its edge instead."
              },
              "landmarks": {
                "type": "boolean",
                "description": "Catalogued landmark models anchored in the rectangle; default true."
              },
              "vegetation": {
                "type": "boolean",
                "description": "Land cover, scattered plants and mapped trees; default true."
              },
              "props": {
                "type": "boolean",
                "description": "Mapped street furniture; default true."
              },
              "parking": {
                "type": "boolean",
                "description": "Parking lots, their aisles and driveways, and the cars on them; default true."
              },
              "roads": {
                "type": "boolean",
                "description": "Roads and paths whose center line is in the rectangle; default false. Bridges, tunnels, railways and runways stay, and the ground keeps its grading."
              }
            },
            "additionalProperties": false
          },
          "surface": {
            "type": "string",
            "enum": [
              "ground",
              "grass",
              "paved",
              "plaza",
              "gravel",
              "bare",
              "sand",
              "pitch"
            ],
            "description": "Ground of the cleared rectangle; default ground."
          },
          "buildings": {
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                },
                "outline": {
                  "minItems": 3,
                  "maxItems": 256,
                  "type": "array",
                  "items": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number"
                      },
                      {
                        "type": "number"
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2,
                    "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                  },
                  "description": "Footprint ring that does not cross itself. Give this or rect."
                },
                "rect": {
                  "type": "object",
                  "properties": {
                    "center": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number"
                        },
                        {
                          "type": "number"
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                    },
                    "size": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": 1,
                          "maximum": 1000
                        },
                        {
                          "type": "number",
                          "minimum": 1,
                          "maximum": 1000
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[width, depth] in meters."
                    },
                    "heading": {
                      "type": "number",
                      "description": "Compass sense, radians clockwise seen from above; default 0."
                    }
                  },
                  "required": [
                    "size"
                  ],
                  "additionalProperties": false,
                  "description": "A rectangular footprint instead of outline."
                },
                "height": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 1000,
                  "description": "Meters from the ground to its top, above any minHeight."
                },
                "levels": {
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 200,
                  "description": "Floors; default 1 when there is no height."
                },
                "minHeight": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 500,
                  "description": "Meters its base stands above the ground."
                },
                "use": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64,
                  "description": "What it is, as map data names buildings (warehouse, school, house); picks a default look."
                },
                "style": {
                  "type": "string",
                  "pattern": "^[a-z][a-z0-9_.-]*$",
                  "description": "An architecture style id of the style pack; ignored when the pack has none by that id."
                },
                "wall": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$",
                  "description": "A #rrggbb color."
                },
                "trim": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$",
                  "description": "A #rrggbb color."
                },
                "name": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 120
                }
              },
              "required": [
                "id"
              ],
              "additionalProperties": false
            }
          },
          "models": {
            "maxItems": 16,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                },
                "asset": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9_./:@-]{0,255}$",
                  "description": "A structure asset id of the style pack, or a ref the host view loads."
                },
                "position": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number"
                    },
                    {
                      "type": "number"
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2,
                  "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                },
                "heading": {
                  "type": "number",
                  "description": "Compass sense, radians clockwise seen from above; default 0."
                },
                "scale": {
                  "anyOf": [
                    {
                      "type": "number",
                      "minimum": 0.01,
                      "maximum": 100
                    },
                    {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": 0.01,
                          "maximum": 100
                        },
                        {
                          "type": "number",
                          "minimum": 0.01,
                          "maximum": 100
                        },
                        {
                          "type": "number",
                          "minimum": 0.01,
                          "maximum": 100
                        }
                      ],
                      "items": false,
                      "minItems": 3,
                      "maxItems": 3
                    }
                  ],
                  "description": "One factor or [x, y, z], each 0.01 to 100; default 1."
                },
                "elevation": {
                  "type": "number",
                  "minimum": -100,
                  "maximum": 1000,
                  "description": "Meters above the ground at position."
                },
                "minLevel": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 26,
                  "description": "Coarsest tile level it is drawn at."
                },
                "ground": {
                  "anyOf": [
                    {
                      "type": "string",
                      "const": "origin"
                    },
                    {
                      "type": "object",
                      "properties": {
                        "footprint": {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number",
                              "minimum": 0.1,
                              "maximum": 2000
                            },
                            {
                              "type": "number",
                              "minimum": 0.1,
                              "maximum": 2000
                            }
                          ],
                          "items": false,
                          "minItems": 2,
                          "maxItems": 2,
                          "description": "[width, depth] in meters along the model's own x and z, around its origin."
                        },
                        "fit": {
                          "type": "string",
                          "enum": [
                            "max",
                            "mean",
                            "min"
                          ],
                          "description": "Stand on the highest, the mean or the lowest of nine ground samples."
                        }
                      },
                      "required": [
                        "footprint",
                        "fit"
                      ],
                      "additionalProperties": false
                    }
                  ],
                  "description": "What it stands on: \"origin\" (default), the ground at its position, or a footprint sampled at its corners, edge centers and center."
                }
              },
              "required": [
                "id",
                "asset",
                "position"
              ],
              "additionalProperties": false
            }
          },
          "props": {
            "maxItems": 1024,
            "type": "array",
            "items": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                      "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                    },
                    "position": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number"
                        },
                        {
                          "type": "number"
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                    },
                    "heading": {
                      "type": "number",
                      "description": "Compass sense, radians clockwise seen from above; default 0."
                    },
                    "kind": {
                      "type": "string",
                      "enum": [
                        "tree",
                        "street_lamp",
                        "bench",
                        "bike_rack",
                        "charger"
                      ]
                    },
                    "height": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 80,
                      "description": "Meters; trees and street lamps."
                    },
                    "crownDiameter": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 40,
                      "description": "Meters; trees."
                    },
                    "leafType": {
                      "type": "string",
                      "enum": [
                        "broadleaved",
                        "needleleaved"
                      ]
                    },
                    "species": {
                      "type": "string",
                      "minLength": 1
                    }
                  },
                  "required": [
                    "id",
                    "position",
                    "kind"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                      "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                    },
                    "position": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number"
                        },
                        {
                          "type": "number"
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                    },
                    "heading": {
                      "type": "number",
                      "description": "Compass sense, radians clockwise seen from above; default 0."
                    },
                    "model": {
                      "type": "string",
                      "pattern": "^[A-Za-z0-9][A-Za-z0-9_./:@-]{0,255}$",
                      "description": "A prop model ref: a builtin: model, a regional plant, or a ref the view loads."
                    },
                    "scale": {
                      "anyOf": [
                        {
                          "type": "number",
                          "minimum": 0.01,
                          "maximum": 100
                        },
                        {
                          "type": "array",
                          "prefixItems": [
                            {
                              "type": "number",
                              "minimum": 0.01,
                              "maximum": 100
                            },
                            {
                              "type": "number",
                              "minimum": 0.01,
                              "maximum": 100
                            },
                            {
                              "type": "number",
                              "minimum": 0.01,
                              "maximum": 100
                            }
                          ],
                          "items": false,
                          "minItems": 3,
                          "maxItems": 3
                        }
                      ],
                      "description": "One factor or [x, y, z], each 0.01 to 100; default 1."
                    },
                    "color": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$",
                      "description": "A #rrggbb color."
                    }
                  },
                  "required": [
                    "id",
                    "position",
                    "model"
                  ],
                  "additionalProperties": false
                }
              ]
            }
          },
          "boards": {
            "maxItems": 16,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                },
                "position": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number"
                    },
                    {
                      "type": "number"
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2,
                  "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                },
                "heading": {
                  "type": "number",
                  "description": "Where the first face looks, added to the area heading, as a prop front faces."
                },
                "mount": {
                  "type": "string",
                  "enum": [
                    "stand",
                    "posts",
                    "pole",
                    "pylon",
                    "wall"
                  ],
                  "description": "Default stand. wall: a one-faced panel with no structure, flat on a wall."
                },
                "size": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": 0.2,
                      "maximum": 12
                    },
                    {
                      "type": "number",
                      "minimum": 0.2,
                      "maximum": 12
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2,
                  "description": "The panel's [width, height], meters."
                },
                "clearance": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 10,
                  "description": "The panel's lower edge above the ground, meters; default by mount."
                },
                "frame": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$",
                  "description": "The structure's color; default a dark grey."
                },
                "faces": {
                  "anyOf": [
                    {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "object",
                          "properties": {
                            "plate": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "ink": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "text": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 64
                            },
                            "font": {
                              "description": "Glyph atlas role or face id.",
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 100
                            },
                            "letterSpacing": {
                              "type": "number",
                              "minimum": -0.1,
                              "maximum": 0.5
                            },
                            "second": {
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "above": {
                                  "type": "boolean"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                },
                                "letterSpacing": {
                                  "type": "number",
                                  "minimum": -0.1,
                                  "maximum": 0.5
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "rules": {
                                  "type": "boolean"
                                }
                              },
                              "required": [
                                "text"
                              ],
                              "additionalProperties": false
                            },
                            "icon": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "maxLength": 40,
                                  "pattern": "^[a-z0-9][a-z0-9_-]*$"
                                },
                                "side": {
                                  "type": "string",
                                  "enum": [
                                    "left",
                                    "right",
                                    "both"
                                  ]
                                },
                                "color": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                }
                              },
                              "required": [
                                "name"
                              ],
                              "additionalProperties": false
                            },
                            "foot": {
                              "description": "A strip across the panel foot: directions or a telephone number.",
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "plate": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                }
                              },
                              "required": [
                                "text",
                                "plate",
                                "ink"
                              ],
                              "additionalProperties": false
                            },
                            "accent": {
                              "description": "A band across the panel top.",
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "art": {
                              "description": "A picture-only panel: one large pictogram.",
                              "type": "string",
                              "maxLength": 40,
                              "pattern": "^[a-z0-9][a-z0-9_-]*$"
                            },
                            "graphic": {
                              "description": "A host's picture filling the panel in place of the headline.",
                              "type": "object",
                              "properties": {
                                "aspect": {
                                  "type": "number",
                                  "minimum": 0.05,
                                  "maximum": 20,
                                  "description": "Width over height of the unit box."
                                },
                                "shapes": {
                                  "minItems": 1,
                                  "maxItems": 4096,
                                  "type": "array",
                                  "items": {
                                    "type": "object",
                                    "properties": {
                                      "color": {
                                        "type": "string",
                                        "pattern": "^#[0-9a-fA-F]{6}$"
                                      },
                                      "points": {
                                        "minItems": 3,
                                        "maxItems": 2048,
                                        "type": "array",
                                        "items": {
                                          "type": "array",
                                          "prefixItems": [
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            },
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            }
                                          ],
                                          "items": false,
                                          "minItems": 2,
                                          "maxItems": 2
                                        }
                                      },
                                      "holes": {
                                        "maxItems": 64,
                                        "type": "array",
                                        "items": {
                                          "minItems": 3,
                                          "maxItems": 2048,
                                          "type": "array",
                                          "items": {
                                            "type": "array",
                                            "prefixItems": [
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              },
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              }
                                            ],
                                            "items": false,
                                            "minItems": 2,
                                            "maxItems": 2
                                          }
                                        }
                                      }
                                    },
                                    "required": [
                                      "color",
                                      "points"
                                    ],
                                    "additionalProperties": false
                                  }
                                }
                              },
                              "required": [
                                "aspect",
                                "shapes"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "required": [
                            "plate",
                            "ink"
                          ],
                          "additionalProperties": false
                        }
                      ],
                      "items": false,
                      "minItems": 1,
                      "maxItems": 1
                    },
                    {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "object",
                          "properties": {
                            "plate": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "ink": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "text": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 64
                            },
                            "font": {
                              "description": "Glyph atlas role or face id.",
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 100
                            },
                            "letterSpacing": {
                              "type": "number",
                              "minimum": -0.1,
                              "maximum": 0.5
                            },
                            "second": {
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "above": {
                                  "type": "boolean"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                },
                                "letterSpacing": {
                                  "type": "number",
                                  "minimum": -0.1,
                                  "maximum": 0.5
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "rules": {
                                  "type": "boolean"
                                }
                              },
                              "required": [
                                "text"
                              ],
                              "additionalProperties": false
                            },
                            "icon": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "maxLength": 40,
                                  "pattern": "^[a-z0-9][a-z0-9_-]*$"
                                },
                                "side": {
                                  "type": "string",
                                  "enum": [
                                    "left",
                                    "right",
                                    "both"
                                  ]
                                },
                                "color": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                }
                              },
                              "required": [
                                "name"
                              ],
                              "additionalProperties": false
                            },
                            "foot": {
                              "description": "A strip across the panel foot: directions or a telephone number.",
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "plate": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                }
                              },
                              "required": [
                                "text",
                                "plate",
                                "ink"
                              ],
                              "additionalProperties": false
                            },
                            "accent": {
                              "description": "A band across the panel top.",
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "art": {
                              "description": "A picture-only panel: one large pictogram.",
                              "type": "string",
                              "maxLength": 40,
                              "pattern": "^[a-z0-9][a-z0-9_-]*$"
                            },
                            "graphic": {
                              "description": "A host's picture filling the panel in place of the headline.",
                              "type": "object",
                              "properties": {
                                "aspect": {
                                  "type": "number",
                                  "minimum": 0.05,
                                  "maximum": 20,
                                  "description": "Width over height of the unit box."
                                },
                                "shapes": {
                                  "minItems": 1,
                                  "maxItems": 4096,
                                  "type": "array",
                                  "items": {
                                    "type": "object",
                                    "properties": {
                                      "color": {
                                        "type": "string",
                                        "pattern": "^#[0-9a-fA-F]{6}$"
                                      },
                                      "points": {
                                        "minItems": 3,
                                        "maxItems": 2048,
                                        "type": "array",
                                        "items": {
                                          "type": "array",
                                          "prefixItems": [
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            },
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            }
                                          ],
                                          "items": false,
                                          "minItems": 2,
                                          "maxItems": 2
                                        }
                                      },
                                      "holes": {
                                        "maxItems": 64,
                                        "type": "array",
                                        "items": {
                                          "minItems": 3,
                                          "maxItems": 2048,
                                          "type": "array",
                                          "items": {
                                            "type": "array",
                                            "prefixItems": [
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              },
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              }
                                            ],
                                            "items": false,
                                            "minItems": 2,
                                            "maxItems": 2
                                          }
                                        }
                                      }
                                    },
                                    "required": [
                                      "color",
                                      "points"
                                    ],
                                    "additionalProperties": false
                                  }
                                }
                              },
                              "required": [
                                "aspect",
                                "shapes"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "required": [
                            "plate",
                            "ink"
                          ],
                          "additionalProperties": false
                        },
                        {
                          "type": "object",
                          "properties": {
                            "plate": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "ink": {
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "text": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 64
                            },
                            "font": {
                              "description": "Glyph atlas role or face id.",
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 100
                            },
                            "letterSpacing": {
                              "type": "number",
                              "minimum": -0.1,
                              "maximum": 0.5
                            },
                            "second": {
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "above": {
                                  "type": "boolean"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                },
                                "letterSpacing": {
                                  "type": "number",
                                  "minimum": -0.1,
                                  "maximum": 0.5
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "rules": {
                                  "type": "boolean"
                                }
                              },
                              "required": [
                                "text"
                              ],
                              "additionalProperties": false
                            },
                            "icon": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "maxLength": 40,
                                  "pattern": "^[a-z0-9][a-z0-9_-]*$"
                                },
                                "side": {
                                  "type": "string",
                                  "enum": [
                                    "left",
                                    "right",
                                    "both"
                                  ]
                                },
                                "color": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                }
                              },
                              "required": [
                                "name"
                              ],
                              "additionalProperties": false
                            },
                            "foot": {
                              "description": "A strip across the panel foot: directions or a telephone number.",
                              "type": "object",
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 48
                                },
                                "plate": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "ink": {
                                  "type": "string",
                                  "pattern": "^#[0-9a-fA-F]{6}$"
                                },
                                "font": {
                                  "description": "Glyph atlas role or face id.",
                                  "type": "string",
                                  "minLength": 1,
                                  "maxLength": 100
                                }
                              },
                              "required": [
                                "text",
                                "plate",
                                "ink"
                              ],
                              "additionalProperties": false
                            },
                            "accent": {
                              "description": "A band across the panel top.",
                              "type": "string",
                              "pattern": "^#[0-9a-fA-F]{6}$"
                            },
                            "art": {
                              "description": "A picture-only panel: one large pictogram.",
                              "type": "string",
                              "maxLength": 40,
                              "pattern": "^[a-z0-9][a-z0-9_-]*$"
                            },
                            "graphic": {
                              "description": "A host's picture filling the panel in place of the headline.",
                              "type": "object",
                              "properties": {
                                "aspect": {
                                  "type": "number",
                                  "minimum": 0.05,
                                  "maximum": 20,
                                  "description": "Width over height of the unit box."
                                },
                                "shapes": {
                                  "minItems": 1,
                                  "maxItems": 4096,
                                  "type": "array",
                                  "items": {
                                    "type": "object",
                                    "properties": {
                                      "color": {
                                        "type": "string",
                                        "pattern": "^#[0-9a-fA-F]{6}$"
                                      },
                                      "points": {
                                        "minItems": 3,
                                        "maxItems": 2048,
                                        "type": "array",
                                        "items": {
                                          "type": "array",
                                          "prefixItems": [
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            },
                                            {
                                              "type": "number",
                                              "minimum": 0,
                                              "maximum": 1
                                            }
                                          ],
                                          "items": false,
                                          "minItems": 2,
                                          "maxItems": 2
                                        }
                                      },
                                      "holes": {
                                        "maxItems": 64,
                                        "type": "array",
                                        "items": {
                                          "minItems": 3,
                                          "maxItems": 2048,
                                          "type": "array",
                                          "items": {
                                            "type": "array",
                                            "prefixItems": [
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              },
                                              {
                                                "type": "number",
                                                "minimum": 0,
                                                "maximum": 1
                                              }
                                            ],
                                            "items": false,
                                            "minItems": 2,
                                            "maxItems": 2
                                          }
                                        }
                                      }
                                    },
                                    "required": [
                                      "color",
                                      "points"
                                    ],
                                    "additionalProperties": false
                                  }
                                }
                              },
                              "required": [
                                "aspect",
                                "shapes"
                              ],
                              "additionalProperties": false
                            }
                          },
                          "required": [
                            "plate",
                            "ink"
                          ],
                          "additionalProperties": false
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    }
                  ],
                  "description": "The first face, and the one looking the other way (default the first): lettering, a pictogram, a foot strip, or a host picture (graphic)."
                }
              },
              "required": [
                "id",
                "position",
                "size",
                "faces"
              ],
              "additionalProperties": false,
              "description": "A free-standing sign drawn like the map's roadside boards."
            },
            "description": "Free-standing signs; they need the view to have sign lettering."
          },
          "ground": {
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                },
                "surface": {
                  "type": "string",
                  "enum": [
                    "ground",
                    "grass",
                    "paved",
                    "plaza",
                    "gravel",
                    "bare",
                    "sand",
                    "pitch"
                  ],
                  "description": "The patch ground."
                },
                "outline": {
                  "minItems": 3,
                  "maxItems": 256,
                  "type": "array",
                  "items": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number"
                      },
                      {
                        "type": "number"
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2,
                    "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                  },
                  "description": "Ring that does not cross itself. Give this or rect."
                },
                "rect": {
                  "type": "object",
                  "properties": {
                    "center": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number"
                        },
                        {
                          "type": "number"
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                    },
                    "size": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": 0.1,
                          "maximum": 2000
                        },
                        {
                          "type": "number",
                          "minimum": 0.1,
                          "maximum": 2000
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "[width, depth] in meters."
                    },
                    "heading": {
                      "type": "number",
                      "description": "Compass sense, radians clockwise seen from above; default 0."
                    }
                  },
                  "required": [
                    "size"
                  ],
                  "additionalProperties": false,
                  "description": "A rectangle instead of outline."
                }
              },
              "required": [
                "id",
                "surface"
              ],
              "additionalProperties": false
            },
            "description": "Patches of other ground inside the rectangle; a later one lies over an earlier."
          },
          "paths": {
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                },
                "kind": {
                  "type": "string",
                  "enum": [
                    "footway",
                    "path",
                    "cycleway",
                    "service"
                  ],
                  "description": "What it is, as map data names it; walkers use footways and paths."
                },
                "points": {
                  "minItems": 2,
                  "maxItems": 256,
                  "type": "array",
                  "items": {
                    "type": "array",
                    "prefixItems": [
                      {
                        "type": "number"
                      },
                      {
                        "type": "number"
                      }
                    ],
                    "items": false,
                    "minItems": 2,
                    "maxItems": 2,
                    "description": "[x, z] in meters from the area center: +x east, +z south before the area heading."
                  },
                  "description": "Its center line; cut at the rectangle edge."
                },
                "width": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 30,
                  "description": "Meters; default by kind."
                }
              },
              "required": [
                "id",
                "kind",
                "points"
              ],
              "additionalProperties": false
            },
            "description": "Footways, paths, cycleways and service roads laid in the rectangle."
          },
          "scene": {
            "type": "object",
            "properties": {
              "ref": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,127}(?:\\/[A-Za-z0-9][A-Za-z0-9._-]{0,127})?$",
                "description": "A diorama scene of the open content packs: its directory name (ferris-wheel) or <pack id>/<name>."
              },
              "config": {
                "type": "object",
                "propertyNames": {
                  "type": "string"
                },
                "additionalProperties": {
                  "$ref": "#/$defs/__schema0"
                },
                "description": "The host's settings, handed to the scene."
              },
              "position": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number"
                  },
                  {
                    "type": "number"
                  }
                ],
                "items": false,
                "minItems": 2,
                "maxItems": 2,
                "description": "Its origin in the override frame; default the area center."
              },
              "yaw": {
                "type": "number",
                "description": "Radians about +Y in the override frame; default 0."
              },
              "groundFootprint": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "exclusiveMinimum": 0
                  },
                  {
                    "type": "number",
                    "exclusiveMinimum": 0
                  }
                ],
                "items": false,
                "minItems": 2,
                "maxItems": 2,
                "description": "Half-extents it stands on, meters; default half the rectangle."
              },
              "groundLift": {
                "type": "number",
                "minimum": 0,
                "maximum": 10,
                "description": "Meters its origin stands above the highest ground under groundFootprint; default 0.15."
              },
              "enterDistance": {
                "type": "number",
                "minimum": 0,
                "maximum": 100000,
                "description": "Meters within which it plays; default 350."
              },
              "exitDistance": {
                "type": "number",
                "minimum": 0,
                "maximum": 100000,
                "description": "Meters beyond which a playing scene is released; default 1.2 times enter."
              },
              "holdDistance": {
                "type": "number",
                "minimum": 0,
                "maximum": 100000,
                "description": "Meters within which, beyond where it plays, it stays loaded and drawn but paused; at least exit; default none."
              }
            },
            "required": [
              "ref"
            ],
            "additionalProperties": false,
            "description": "Kept for the host view: a diorama standing on the rectangle (see the dioramas guide); not read by the map edit."
          },
          "minLevel": {
            "type": "integer",
            "minimum": 0,
            "maximum": 26,
            "description": "Coarsest tile level the map is edited at; default 11. Landmarks hide at every level."
          },
          "actors": {
            "maxItems": 256,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                }
              },
              "required": [
                "id"
              ],
              "additionalProperties": {}
            },
            "description": "Kept for the host view (see the Earth view guide); not read by the map edit."
          },
          "vehicles": {
            "maxItems": 256,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}$",
                  "description": "Lowercase letters, digits, \".\", \"_\" and \"-\"; at most 64 characters."
                }
              },
              "required": [
                "id"
              ],
              "additionalProperties": {}
            },
            "description": "Kept for the host view (see the Earth view guide); not read by the map edit."
          }
        },
        "required": [
          "id",
          "area"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "format",
    "overrides"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "boolean"
        },
        {
          "type": "null"
        },
        {
          "type": "array",
          "items": {
            "$ref": "#/$defs/__schema0"
          }
        },
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "$ref": "#/$defs/__schema0"
          }
        }
      ]
    }
  }
}
```
