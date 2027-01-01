# Worldgen batch (`molen/worldgen-batch@1`)

A serialized generation request: labeled building outlines, optional labeled polygons and exclusions for scatter, style rules, and a synthetic ground. Used as fixture, preview and bake input, and worker payload.

## Example

```json
{
  "format": "molen/worldgen-batch@1",
  "name": "two houses",
  "ground": {
    "kind": "flat",
    "height": 0
  },
  "buildings": [
    {
      "identity": "room:hall-1",
      "labels": [
        "hall"
      ],
      "outline": [
        [
          0,
          0
        ],
        [
          14,
          0
        ],
        [
          14,
          8
        ],
        [
          0,
          8
        ]
      ],
      "levels": 2
    },
    {
      "identity": "f:42",
      "labels": [
        "house",
        "building"
      ],
      "context": "residential",
      "outline": [
        [
          20,
          0
        ],
        [
          32,
          0
        ],
        [
          32,
          6
        ],
        [
          26,
          6
        ],
        [
          26,
          12
        ],
        [
          20,
          12
        ]
      ]
    }
  ],
  "tier": 0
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
      "const": "molen/worldgen-batch@1",
      "description": "Format envelope; always 'molen/worldgen-batch@1'."
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "description": "Fixture name."
    },
    "ground": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "enum": [
            "flat",
            "slope"
          ],
          "description": "Flat plane or a plane rising by dx/dz per meter."
        },
        "height": {
          "default": 0,
          "type": "number",
          "description": "Ground height at the origin, meters."
        },
        "dx": {
          "default": 0,
          "type": "number",
          "description": "Rise per meter along +x (slope only)."
        },
        "dz": {
          "default": 0,
          "type": "number",
          "description": "Rise per meter along +z (slope only)."
        }
      },
      "required": [
        "kind"
      ],
      "additionalProperties": false,
      "description": "Synthetic ground under the batch."
    },
    "buildings": {
      "default": [],
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "yard": {
            "description": "Lot driveway and open fence segments, in local meters; attach once per house.",
            "type": "object",
            "properties": {
              "driveway": {
                "type": "object",
                "properties": {
                  "from": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number"
                    },
                    "description": "[x, z] in local meters."
                  },
                  "to": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number"
                    },
                    "description": "[x, z] in local meters."
                  },
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 12
                  },
                  "lift": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1
                  }
                },
                "required": [
                  "from",
                  "to",
                  "width"
                ],
                "additionalProperties": false
              },
              "fence": {
                "type": "object",
                "properties": {
                  "kind": {
                    "type": "string",
                    "enum": [
                      "timber",
                      "masonry",
                      "rail"
                    ]
                  },
                  "height": {
                    "type": "number",
                    "minimum": 0.3,
                    "maximum": 2
                  },
                  "segments": {
                    "maxItems": 64,
                    "type": "array",
                    "items": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "minItems": 2,
                          "maxItems": 2,
                          "type": "array",
                          "items": {
                            "type": "number"
                          },
                          "description": "[x, z] in local meters."
                        },
                        {
                          "minItems": 2,
                          "maxItems": 2,
                          "type": "array",
                          "items": {
                            "type": "number"
                          },
                          "description": "[x, z] in local meters."
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    }
                  }
                },
                "required": [
                  "kind",
                  "height",
                  "segments"
                ],
                "additionalProperties": false
              }
            },
            "additionalProperties": false
          },
          "priority": {
            "type": "number"
          },
          "access": {
            "type": "object",
            "properties": {
              "from": {
                "minItems": 2,
                "maxItems": 2,
                "type": "array",
                "items": {
                  "type": "number"
                },
                "description": "[x, z] in local meters."
              },
              "to": {
                "minItems": 2,
                "maxItems": 2,
                "type": "array",
                "items": {
                  "type": "number"
                },
                "description": "[x, z] in local meters."
              },
              "width": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 12
              },
              "lift": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "garage": {
                "type": "boolean"
              }
            },
            "required": [
              "from",
              "to",
              "width"
            ],
            "additionalProperties": false
          },
          "identity": {
            "type": "string",
            "minLength": 1,
            "description": "Caller-owned stable identity, e.g. 'f:123' or 'room:hall-1'."
          },
          "streetIdentity": {
            "description": "Optional shared roof, wall and bay choices within one style.",
            "type": "string",
            "minLength": 1
          },
          "labels": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            },
            "description": "Category labels, most specific first."
          },
          "context": {
            "type": "string",
            "minLength": 1,
            "description": "Surrounding label (e.g. land class)."
          },
          "setting": {
            "type": "string",
            "minLength": 1,
            "description": "How built-up the surroundings are, for a style rule's setting (e.g. core)."
          },
          "appearance": {
            "type": "object",
            "properties": {
              "wall": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "trim": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "roofType": {
                "description": "The roof this building is known to have, whatever its style would choose.",
                "type": "string",
                "enum": [
                  "flat",
                  "gable",
                  "hip",
                  "half-hip",
                  "gablet",
                  "pyramid",
                  "shed",
                  "mansard",
                  "gambrel"
                ]
              },
              "known": {
                "description": "What its walls and roof are known to be made of, or their color.",
                "type": "object",
                "properties": {
                  "wall": {
                    "type": "object",
                    "properties": {
                      "color": {
                        "description": "The color the surface shows; its texture is allowed for.",
                        "type": "string",
                        "pattern": "^#[0-9a-fA-F]{6}$"
                      },
                      "material": {
                        "description": "Material reference in place of the style's choices.",
                        "type": "string",
                        "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$"
                      },
                      "uvScale": {
                        "description": "Meters per repeat of `material`.",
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
                        "maxItems": 2
                      }
                    },
                    "additionalProperties": false
                  },
                  "roof": {
                    "type": "object",
                    "properties": {
                      "color": {
                        "description": "The color the surface shows; its texture is allowed for.",
                        "type": "string",
                        "pattern": "^#[0-9a-fA-F]{6}$"
                      },
                      "material": {
                        "description": "Material reference in place of the style's choices.",
                        "type": "string",
                        "pattern": "^(palette:#[0-9a-fA-F]{6}|matgraph:\\S+|pixelgrid:\\S+)$"
                      },
                      "uvScale": {
                        "description": "Meters per repeat of `material`.",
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
                        "maxItems": 2
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "additionalProperties": false
              }
            },
            "additionalProperties": false
          },
          "storefronts": {
            "maxItems": 12,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "identity": {
                  "type": "string",
                  "minLength": 1
                },
                "at": {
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
                  "description": "Desired frontage anchor in local meters; projected to a non-seam exterior edge."
                },
                "signModel": {
                  "type": "string",
                  "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$"
                },
                "signSize": {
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
                  "maxItems": 2
                },
                "accent": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "width": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 100
                },
                "rank": {
                  "description": "Order for the bays of an edge with more storefronts than bays (lowest first).",
                  "type": "number"
                },
                "sign": {
                  "description": "A name set from the batch glyph atlas in place of the sign model text; without an atlas holding every character the sign model shows.",
                  "type": "object",
                  "properties": {
                    "text": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64,
                      "description": "The name as shown; it may break over two lines."
                    },
                    "plate": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "ink": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "stripe": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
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
                    "style": {
                      "description": "A flat board (the default), a board with a painted line, a deeper box in a dark case, a board with round ends, letters mounted on the fascia with no board, or a marquee: a cabinet with a border of chasing bulbs.",
                      "type": "string",
                      "enum": [
                        "plate",
                        "framed",
                        "cabinet",
                        "pill",
                        "letters",
                        "marquee"
                      ]
                    },
                    "trim": {
                      "description": "Frame line, cabinet case, letter shadow and projecting sign edges.",
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "second": {
                      "description": "A second, smaller line set apart from the name.",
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
                      "description": "A pictogram from the glyph atlas set beside the name.",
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
                    "blade": {
                      "description": "A projecting sign at the end of the bay: an icon, or text (default the name).",
                      "type": "object",
                      "properties": {
                        "icon": {
                          "type": "string",
                          "maxLength": 40,
                          "pattern": "^[a-z0-9][a-z0-9_-]*$"
                        },
                        "text": {
                          "type": "string",
                          "minLength": 1,
                          "maxLength": 32
                        },
                        "color": {
                          "type": "string",
                          "pattern": "^#[0-9a-fA-F]{6}$"
                        },
                        "form": {
                          "description": "A small square board, or a tall one up the wall with the name set down it.",
                          "type": "string",
                          "enum": [
                            "square",
                            "vertical"
                          ]
                        }
                      },
                      "additionalProperties": false
                    },
                    "light": {
                      "description": "How it lights at night; default by its style and mount.",
                      "type": "string",
                      "enum": [
                        "none",
                        "wash",
                        "face",
                        "letters",
                        "neon"
                      ]
                    },
                    "effect": {
                      "description": "How a neon sign moves; default a share of neon signs by the identity's hash.",
                      "type": "string",
                      "enum": [
                        "none",
                        "neon",
                        "blink",
                        "pulse"
                      ]
                    },
                    "hours": {
                      "description": "When its business is open; default whenever it is dark.",
                      "type": "string",
                      "enum": [
                        "dark",
                        "retail",
                        "restaurant",
                        "nightlife",
                        "cafe",
                        "grocery",
                        "pharmacy",
                        "fastFood",
                        "allHours",
                        "office"
                      ]
                    }
                  },
                  "required": [
                    "text",
                    "plate",
                    "ink"
                  ],
                  "additionalProperties": false
                },
                "open": {
                  "description": "A neon sign in the window beside the door, lit while the business is open.",
                  "type": "object",
                  "properties": {
                    "text": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 12
                    },
                    "hours": {
                      "type": "string",
                      "enum": [
                        "dark",
                        "retail",
                        "restaurant",
                        "nightlife",
                        "cafe",
                        "grocery",
                        "pharmacy",
                        "fastFood",
                        "allHours",
                        "office"
                      ]
                    },
                    "ink": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    }
                  },
                  "required": [
                    "text",
                    "hours"
                  ],
                  "additionalProperties": false
                }
              },
              "required": [
                "identity",
                "at",
                "signModel",
                "accent"
              ],
              "additionalProperties": false
            }
          },
          "signage": {
            "type": "object",
            "properties": {
              "baysPerEdge": {
                "description": "Bays an edge holds; storefronts past them, by rank, take none of their own.",
                "type": "integer",
                "minimum": 1,
                "maximum": 12
              },
              "stack": {
                "description": "Storefronts past the bays hang their names in a column of boards up the wall.",
                "type": "boolean"
              },
              "wallEdge": {
                "description": "Outline edge whose wall carries a large sign naming the first storefront.",
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "roof": {
                "description": "A sign on posts on the flat roof over the frontage.",
                "type": "boolean"
              }
            },
            "additionalProperties": false
          },
          "interiorLabels": {
            "maxItems": 32,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            }
          },
          "night": {
            "description": "Who lives behind its windows, for how many are lit by the hour.",
            "type": "object",
            "properties": {
              "row": {
                "type": "string",
                "enum": [
                  "home",
                  "work",
                  "shop",
                  "late",
                  "always"
                ]
              }
            },
            "required": [
              "row"
            ],
            "additionalProperties": false
          },
          "parking": {
            "type": "object",
            "properties": {
              "levels": {
                "type": "integer",
                "minimum": 1,
                "maximum": 16,
                "description": "Storeys below the roof deck."
              },
              "entrances": {
                "maxItems": 8,
                "type": "array",
                "items": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                },
                "description": "Mapped vehicle entrances near the footprint, strongest first."
              }
            },
            "required": [
              "levels"
            ],
            "additionalProperties": false,
            "description": "Model a multi-storey car park: decks, ramps and bays instead of rooms."
          },
          "outline": {
            "minItems": 3,
            "type": "array",
            "items": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number"
              },
              "description": "[x, z] in local meters."
            },
            "description": "Open ring of [x, z] points (no repeated closing point)."
          },
          "holes": {
            "type": "array",
            "items": {
              "minItems": 3,
              "type": "array",
              "items": {
                "minItems": 2,
                "maxItems": 2,
                "type": "array",
                "items": {
                  "type": "number"
                },
                "description": "[x, z] in local meters."
              },
              "description": "Open ring of [x, z] points (no repeated closing point)."
            }
          },
          "groundOutline": {
            "minItems": 3,
            "type": "array",
            "items": {
              "minItems": 2,
              "maxItems": 2,
              "type": "array",
              "items": {
                "type": "number"
              },
              "description": "[x, z] in local meters."
            },
            "description": "Shared ground-fitting footprint for related parts."
          },
          "height": {
            "type": "number",
            "minimum": 0,
            "description": "Known total height above the base, including the roof and minimum height, meters."
          },
          "levels": {
            "type": "number",
            "minimum": 0,
            "description": "Known floor count."
          },
          "minHeight": {
            "type": "number",
            "minimum": 0,
            "description": "Lowest floor above the base, meters."
          },
          "waterline": {
            "type": "number",
            "description": "The building floats: height of the water surface it rides on. It stands on a float, not on the ground under its outline."
          },
          "clipped": {
            "type": "boolean",
            "description": "The outline is a cut piece: flat roof and seam walls."
          },
          "seamEdges": {
            "type": "array",
            "items": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "description": "Outline edge indices on the cut boundary."
          },
          "partyEdges": {
            "type": "array",
            "items": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "description": "Outline edge indices shared with a neighbouring building: walls with no openings or trim."
          },
          "streetEdges": {
            "type": "array",
            "items": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "description": "Outline edge indices that face a street, for a building with neighbours: its door and its style's ornament are on these."
          },
          "keepClear": {
            "maxItems": 64,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "a": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                },
                "b": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                },
                "halfWidth": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 40
                }
              },
              "required": [
                "a",
                "b",
                "halfWidth"
              ],
              "additionalProperties": false
            },
            "description": "Roads passing close, as centreline stretches with half their width in local meters: verandas, awnings, porches, steps, balconies and eaves stay out of them."
          },
          "fallbackLevelsMax": {
            "type": "integer",
            "minimum": 1,
            "maximum": 200,
            "description": "Most storeys the style may guess when neither height nor levels is supplied; ignored otherwise."
          },
          "crown": {
            "maxItems": 3,
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "spire",
                "belfry",
                "dome",
                "minaret",
                "shikhara"
              ]
            },
            "description": "Towers and domes the building carries, in its style materials."
          },
          "materialIdentity": {
            "description": "Seeds the materials and tints in place of identity: buildings sharing it are built of the same brick and roofing.",
            "type": "string",
            "minLength": 1
          },
          "stack": {
            "type": "object",
            "properties": {
              "capped": {
                "type": "boolean",
                "description": "Another stage stands on this one: a plain flat deck under it."
              },
              "tower": {
                "type": "boolean",
                "description": "A stage of a tower: tiers of small plain openings, one to a level."
              },
              "spire": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 0.9,
                "description": "A pointed roof over the whole outline, rising this share of the height."
              }
            },
            "additionalProperties": false,
            "description": "Where the building stands among mapped parts stacked on one another."
          },
          "style": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
            "description": "Explicit archstyle id (bypasses rules)."
          }
        },
        "required": [
          "identity",
          "labels",
          "outline"
        ],
        "additionalProperties": false
      }
    },
    "scatter": {
      "type": "object",
      "properties": {
        "polygons": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string",
                "minLength": 1,
                "description": "Land label the scatter rules match against."
              },
              "ring": {
                "minItems": 3,
                "type": "array",
                "items": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                },
                "description": "Open ring of [x, z] points (no repeated closing point)."
              },
              "holes": {
                "type": "array",
                "items": {
                  "minItems": 3,
                  "type": "array",
                  "items": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number"
                    },
                    "description": "[x, z] in local meters."
                  },
                  "description": "Open ring of [x, z] points (no repeated closing point)."
                }
              },
              "density": {
                "type": "number",
                "minimum": 0,
                "description": "Density multiplier (default 1)."
              },
              "seed": {
                "type": "integer",
                "minimum": 0,
                "maximum": 4294967295,
                "description": "Owner seed for acceptance and appearance on the shared placement grid."
              },
              "appearance": {
                "type": "string",
                "minLength": 1,
                "description": "The ground's appearance class here, the key a crowns rule looks its brush up by (default: label)."
              },
              "ground": {
                "type": "boolean",
                "description": "False for a polygon only scatter sees (an inferred yard): crowns rules look through it to the polygon beneath."
              }
            },
            "required": [
              "label",
              "ring"
            ],
            "additionalProperties": false
          }
        },
        "exclusions": {
          "default": [],
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "ring": {
                "minItems": 3,
                "type": "array",
                "items": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                },
                "description": "Open ring of [x, z] points (no repeated closing point)."
              },
              "holes": {
                "type": "array",
                "items": {
                  "minItems": 3,
                  "type": "array",
                  "items": {
                    "minItems": 2,
                    "maxItems": 2,
                    "type": "array",
                    "items": {
                      "type": "number"
                    },
                    "description": "[x, z] in local meters."
                  },
                  "description": "Open ring of [x, z] points (no repeated closing point)."
                }
              },
              "polyline": {
                "minItems": 2,
                "type": "array",
                "items": {
                  "minItems": 2,
                  "maxItems": 2,
                  "type": "array",
                  "items": {
                    "type": "number"
                  },
                  "description": "[x, z] in local meters."
                }
              },
              "label": {
                "type": "string",
                "minLength": 1
              },
              "width": {
                "type": "number",
                "minimum": 0,
                "description": "Polyline width, meters."
              },
              "radius": {
                "type": "number",
                "minimum": 0,
                "description": "Clearance around the shape, meters."
              },
              "kind": {
                "type": "string",
                "enum": [
                  "roads",
                  "paths",
                  "buildings",
                  "landmarks",
                  "water"
                ]
              }
            },
            "required": [
              "radius"
            ],
            "additionalProperties": false
          }
        },
        "emitBounds": {
          "minItems": 4,
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "number"
          },
          "description": "[minX, minZ, maxX, maxZ] local meters."
        },
        "frame": {
          "type": "object",
          "properties": {
            "originX": {
              "default": 0,
              "type": "number"
            },
            "originZ": {
              "default": 0,
              "type": "number"
            },
            "unitsPerMeter": {
              "default": 1,
              "type": "number",
              "exclusiveMinimum": 0
            },
            "layoutUnitsPerMeter": {
              "type": "number",
              "exclusiveMinimum": 0,
              "description": "Frame units a rule's meters take when its cells are laid out."
            },
            "cell": {
              "type": "number",
              "exclusiveMinimum": 0,
              "description": "Edge of the cells closed woods are laid out on, frame units."
            }
          },
          "additionalProperties": false
        },
        "keep": {
          "default": 1,
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 1,
          "description": "Detail keep fraction in (0, 1]."
        },
        "turf": {
          "type": "object",
          "properties": {
            "swards": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "label": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Ground appearance the tufts are colored by."
                  },
                  "height": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Typical tuft height, meters."
                  },
                  "density": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Tufts per square meter."
                  }
                },
                "required": [
                  "label",
                  "height",
                  "density"
                ],
                "additionalProperties": false
              }
            },
            "ground": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ring": {
                    "minItems": 3,
                    "type": "array",
                    "items": {
                      "minItems": 2,
                      "maxItems": 2,
                      "type": "array",
                      "items": {
                        "type": "number"
                      },
                      "description": "[x, z] in local meters."
                    },
                    "description": "Open ring of [x, z] points (no repeated closing point)."
                  },
                  "holes": {
                    "type": "array",
                    "items": {
                      "minItems": 3,
                      "type": "array",
                      "items": {
                        "minItems": 2,
                        "maxItems": 2,
                        "type": "array",
                        "items": {
                          "type": "number"
                        },
                        "description": "[x, z] in local meters."
                      },
                      "description": "Open ring of [x, z] points (no repeated closing point)."
                    }
                  },
                  "sward": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Index into swards; absent, no grass."
                  }
                },
                "required": [
                  "ring"
                ],
                "additionalProperties": false
              },
              "description": "The ground's own polygons in paint order, later over earlier."
            },
            "clear": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "ring": {
                    "minItems": 3,
                    "type": "array",
                    "items": {
                      "minItems": 2,
                      "maxItems": 2,
                      "type": "array",
                      "items": {
                        "type": "number"
                      },
                      "description": "[x, z] in local meters."
                    },
                    "description": "Open ring of [x, z] points (no repeated closing point)."
                  },
                  "holes": {
                    "type": "array",
                    "items": {
                      "minItems": 3,
                      "type": "array",
                      "items": {
                        "minItems": 2,
                        "maxItems": 2,
                        "type": "array",
                        "items": {
                          "type": "number"
                        },
                        "description": "[x, z] in local meters."
                      },
                      "description": "Open ring of [x, z] points (no repeated closing point)."
                    }
                  },
                  "polyline": {
                    "minItems": 2,
                    "type": "array",
                    "items": {
                      "minItems": 2,
                      "maxItems": 2,
                      "type": "array",
                      "items": {
                        "type": "number"
                      },
                      "description": "[x, z] in local meters."
                    }
                  },
                  "label": {
                    "type": "string",
                    "minLength": 1
                  },
                  "width": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Polyline width, meters."
                  },
                  "radius": {
                    "type": "number",
                    "minimum": 0,
                    "description": "Clearance around the shape, meters."
                  },
                  "kind": {
                    "type": "string",
                    "enum": [
                      "roads",
                      "paths",
                      "buildings",
                      "landmarks",
                      "water"
                    ]
                  }
                },
                "required": [
                  "radius"
                ],
                "additionalProperties": false
              },
              "description": "What no grass grows on (paving, buildings, water), each cleared by its radius."
            }
          },
          "required": [
            "swards",
            "ground",
            "clear"
          ],
          "additionalProperties": false,
          "description": "Where the ground grows grass, for the batch turf cover (needs maxTurfCells)."
        }
      },
      "required": [
        "polygons",
        "emitBounds",
        "frame"
      ],
      "additionalProperties": false
    },
    "props": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "identity": {
            "type": "string",
            "minLength": 1
          },
          "model": {
            "type": "string",
            "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$"
          },
          "at": {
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
            "maxItems": 2
          },
          "yaw": {
            "type": "number"
          },
          "scale": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "exclusiveMinimum": 0
              },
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
            "minItems": 3,
            "maxItems": 3
          },
          "color": {
            "description": "Instance tint, sRGB-encoded red, green and blue in 0..1; default white.",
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
              },
              {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "lift": {
            "description": "World units the base stands above the ground sampled at `at`; default 0.",
            "type": "number"
          }
        },
        "required": [
          "identity",
          "model",
          "at"
        ],
        "additionalProperties": false
      }
    },
    "boards": {
      "maxItems": 256,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "identity": {
            "type": "string",
            "minLength": 1
          },
          "at": {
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
            "description": "Where the structure stands, local meters."
          },
          "yaw": {
            "type": "number",
            "description": "The way the first face looks, radians (+Z at 0)."
          },
          "mount": {
            "type": "string",
            "enum": [
              "pole",
              "posts",
              "pylon",
              "stand",
              "wall"
            ]
          },
          "width": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 40
          },
          "height": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 20
          },
          "clearance": {
            "type": "number",
            "minimum": 0,
            "maximum": 40,
            "description": "The panel's lower edge above the ground."
          },
          "frame": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$",
            "description": "The structure's color."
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
            ]
          },
          "rows": {
            "description": "A pylon's tenant panels.",
            "maxItems": 8,
            "type": "array",
            "items": {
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
          },
          "light": {
            "description": "How the board is lit at night: by lamps on it (front), from inside (back), or a screen; default by mount.",
            "type": "string",
            "enum": [
              "none",
              "front",
              "back",
              "screen"
            ]
          },
          "slides": {
            "description": "A screen's further faces, shown in turn with its first on both sides.",
            "maxItems": 2,
            "type": "array",
            "items": {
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
          }
        },
        "required": [
          "identity",
          "at",
          "yaw",
          "mount",
          "width",
          "height",
          "clearance",
          "frame",
          "faces"
        ],
        "additionalProperties": false
      },
      "description": "Free-standing signs, built with a glyph atlas."
    },
    "rules": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "when": {
            "type": "object",
            "properties": {
              "class": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match when any label equals or contains one of these words; \"house\" matches \"semidetached_house\" but not \"warehouse\"."
              },
              "notClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Reject when any label matches one of these words."
              },
              "contextClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match the surrounding label (e.g. the land class); 'none' matches an absent context."
              },
              "notContextClass": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Reject when the surrounding label matches."
              },
              "setting": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Match how built-up the surroundings are: 'core' is a dense town centre, 'downtown' the middle of a city a catalog lists. A building with no setting never matches."
              },
              "areaMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum footprint area in m²."
              },
              "areaMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum footprint area in m²."
              },
              "heightMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum known height in meters; never matches an unknown height."
              },
              "heightMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum known height in meters; never matches an unknown height."
              },
              "hasHeight": {
                "type": "boolean",
                "description": "Require (true) or forbid (false) a known source height."
              },
              "levelsMin": {
                "type": "number",
                "minimum": 0,
                "description": "Minimum floor count; roof choices also use resolved estimates."
              },
              "levelsMax": {
                "type": "number",
                "minimum": 0,
                "description": "Maximum floor count; roof choices also use resolved estimates."
              },
              "elongationMin": {
                "type": "number",
                "minimum": 1,
                "description": "Minimum long/short axis ratio of the oriented bounding box (>= 1)."
              },
              "elongationMax": {
                "type": "number",
                "minimum": 1,
                "description": "Maximum long/short axis ratio of the oriented bounding box (>= 1)."
              },
              "rectangularityMin": {
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Minimum area / (width * depth), 0..1."
              },
              "rectangularityMax": {
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Maximum area / (width * depth), 0..1."
              },
              "verticesMax": {
                "type": "integer",
                "minimum": 3,
                "maximum": 9007199254740991,
                "description": "Maximum outline vertex count after cleaning."
              },
              "holes": {
                "type": "boolean",
                "description": "Require (true) or forbid (false) holes (courtyards)."
              },
              "wingsMin": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991,
                "description": "Minimum roof wing count (archstyle rules only)."
              },
              "wingsMax": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991,
                "description": "Maximum roof wing count (archstyle rules only)."
              }
            },
            "additionalProperties": false,
            "description": "Conditions; omit for a catch-all rule."
          },
          "style": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
            "description": "Archstyle id to apply, e.g. 'molen.worldgen.pnw.house'."
          },
          "variants": {
            "minItems": 1,
            "maxItems": 120,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "style": {
                  "type": "string",
                  "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
                },
                "weight": {
                  "type": "number",
                  "exclusiveMinimum": 0
                }
              },
              "required": [
                "style",
                "weight"
              ],
              "additionalProperties": false
            },
            "description": "Optional weighted styles sampled from stable building identity. Without identity, use style."
          }
        },
        "required": [
          "style"
        ],
        "additionalProperties": false
      },
      "description": "Style rules for this batch (before pack defaults)."
    },
    "fallbackStyle": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
      "description": "Archstyle when nothing matches."
    },
    "scatterId": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
      "description": "Scatter rule set to use."
    },
    "tier": {
      "default": 0,
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Detail tier to generate at (0 = full)."
    },
    "interiors": {
      "type": "boolean",
      "description": "Cut real ground-floor openings and emit lazy interior descriptors."
    }
  },
  "required": [
    "format",
    "name",
    "ground"
  ],
  "additionalProperties": false
}
```
