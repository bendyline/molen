# Scatter rules (`molen/scatter@1`)

Label-keyed deterministic prop placement (density, clustering, slope and clearance limits, weighted species with jitter, detail tiers) plus per-label surface colors.

## Example

```json
{
  "format": "molen/scatter@1",
  "id": "molen.worldgen.scatter.pnw",
  "title": "Pacific Northwest vegetation",
  "version": 1,
  "surface": {
    "default": "#6f7d64",
    "colors": {
      "forest": "#3f6347",
      "wood": "#3a5f43",
      "grassland": "#7d9562",
      "grass": "#79915e",
      "farmland": "#999866",
      "scrub": "#6e8060",
      "park": "#64845c",
      "residential": "#8a8b7f",
      "commercial": "#8d8a84",
      "industrial": "#827c72",
      "urban_area": "#85857d",
      "beach": "#c0ae7d",
      "sand": "#b6a777",
      "glacier": "#d7e3e5",
      "barren": "#8a806c",
      "wetland": "#6e8a72"
    }
  },
  "defaults": {
    "avoid": {
      "roads": 5,
      "buildings": 3,
      "water": 1.5
    },
    "slopeMax": 0.75,
    "lod": {
      "keepByTier": [
        1,
        0.45,
        0.18,
        0.06
      ],
      "maxInstancesPerBatch": 6000
    }
  },
  "rules": [
    {
      "id": "conifer-forest",
      "classes": [
        "forest",
        "wood"
      ],
      "densityPerHectare": 140,
      "minSpacing": 3.2,
      "clustering": {
        "scale": 160,
        "threshold": 0.35,
        "contrast": 1.4,
        "seedOffset": 0
      },
      "slopeMax": 0.8,
      "altitude": {
        "max": 1700
      },
      "populations": [
        {
          "model": "molen.entities.tree.conifer.fir",
          "weight": 6,
          "scale": {
            "min": 0.85,
            "max": 1.4
          },
          "yaw": "random",
          "align": "up",
          "tint": {
            "hue": 0.02,
            "saturation": 0.08,
            "lightness": 0.08
          }
        },
        {
          "model": "molen.entities.tree.conifer.pine",
          "weight": 3,
          "scale": {
            "min": 0.8,
            "max": 1.3
          },
          "yaw": "random",
          "align": "up"
        }
      ]
    },
    {
      "id": "park-trees",
      "classes": [
        "park",
        "garden",
        "cemetery",
        "grass",
        "meadow"
      ],
      "densityPerHectare": 18,
      "minSpacing": 6,
      "populations": [
        {
          "model": "molen.entities.tree.deciduous.oak",
          "weight": 3,
          "scale": {
            "min": 0.8,
            "max": 1.2
          },
          "yaw": "random",
          "align": "up"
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
      "const": "molen/scatter@1",
      "description": "Format envelope; always 'molen/scatter@1'."
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
      "description": "Rule set id under the pack namespace, e.g. 'molen.worldgen.scatter.pnw'."
    },
    "title": {
      "type": "string",
      "minLength": 1,
      "description": "Human title."
    },
    "doc": {
      "type": "string"
    },
    "version": {
      "default": 1,
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991,
      "description": "Bump to re-roll every placement."
    },
    "surface": {
      "type": "object",
      "properties": {
        "default": {
          "type": "string",
          "pattern": "^#[0-9a-fA-F]{6}$",
          "description": "Surface color for unlisted labels."
        },
        "colors": {
          "default": {},
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "description": "Label pattern to '#rrggbb' surface color (exact, then word match)."
        },
        "detail": {
          "description": "Exact label to [brush, bare] ground detail, each 0..1: the share of dark shrub speckle the ground shows where single shrubs are too small or too many to place (from the air, scrubland is its sum), and how often lighter bare-soil patches (vacant lots, worn ground) break it up.",
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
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
        "water": {
          "description": "Open water's color seen from above where this rule set applies, from matched orthophotos: deep, cold or turbid water reads far darker than the sky it reflects. A host tints its water with the color of the region under its camera; absent, its own or the default.",
          "type": "string",
          "pattern": "^#[0-9a-fA-F]{6}$"
        },
        "river": {
          "description": "Still water's color where this rule set applies (rivers, canals, docks and basins), where it is not `water`'s: a river carries its silt and its algae past clear lakes and a blue sea. Absent, `water`'s.",
          "type": "string",
          "pattern": "^#[0-9a-fA-F]{6}$"
        },
        "pond": {
          "description": "A pond's color where this rule set applies (standing water a few hundred meters across at most), where it is neither `water`'s nor `river`'s: a village tank is dark green beside a brown river. Absent, `water`'s.",
          "type": "string",
          "pattern": "^#[0-9a-fA-F]{6}$"
        },
        "fixed": {
          "description": "Labels of `colors` that a host's land palette does not repaint here: what the ground is made of in this region, not a shade of the usual material (school grounds of bare soil, stone cemeteries, paved yards where the usual ones are lawn). A host palette restyles every other label.",
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          }
        },
        "seasons": {
          "description": "Colors some labels take for part of the year here, such as the straw of unwatered grass in a dry summer (the Pacific Northwest's lowlands, the Mediterranean). Drawn only when the host names a month (the real-world view's vegetationMonth); without one the ground keeps `colors`. A season is what the ground is made of in those months, so like `fixed` a host's land palette does not repaint its labels while it lasts. Seasons may not share a month.",
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "title": {
                "type": "string",
                "minLength": 1,
                "description": "What the season is, for people: 'dry summer'."
              },
              "months": {
                "minItems": 1,
                "maxItems": 11,
                "type": "array",
                "items": {
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 12
                },
                "description": "Calendar months 1..12 north of the equator; south of it the same season falls six months later."
              },
              "colors": {
                "type": "object",
                "propertyNames": {
                  "type": "string",
                  "minLength": 1
                },
                "additionalProperties": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "description": "Label to '#rrggbb' while the season lasts; open_ground is also the surface's default."
              }
            },
            "required": [
              "title",
              "months",
              "colors"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "default"
      ],
      "additionalProperties": false
    },
    "defaults": {
      "type": "object",
      "properties": {
        "avoid": {
          "type": "object",
          "properties": {
            "roads": {
              "type": "number",
              "minimum": 0,
              "description": "Clearance from road edges, meters; from footpaths at most 1.5 of it."
            },
            "buildings": {
              "type": "number",
              "minimum": 0,
              "description": "Clearance from building outlines, meters."
            },
            "water": {
              "type": "number",
              "minimum": 0,
              "description": "Clearance from water, meters."
            }
          },
          "required": [
            "roads",
            "buildings",
            "water"
          ],
          "additionalProperties": false
        },
        "slopeMax": {
          "default": 0.75,
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Default slope limit."
        },
        "lod": {
          "type": "object",
          "properties": {
            "keepByTier": {
              "minItems": 1,
              "maxItems": 8,
              "type": "array",
              "items": {
                "type": "number",
                "minimum": 0,
                "maximum": 1
              },
              "description": "Keep fraction per detail tier (index 0 = full detail); must be non-increasing."
            },
            "maxInstancesPerBatch": {
              "type": "integer",
              "exclusiveMinimum": 0,
              "maximum": 9007199254740991,
              "description": "Hard cap per batch for this rule."
            },
            "coverGrowth": {
              "description": "Largest crown widening that holds canopy and understory cover while a coarser tier or an instance budget thins them: kept instances widen by 1/sqrt(kept share) up to this factor and grow by its square root in height. Default 1 (none).",
              "type": "number",
              "minimum": 1,
              "maximum": 4
            }
          },
          "required": [
            "keepByTier",
            "maxInstancesPerBatch"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "avoid",
        "lod"
      ],
      "additionalProperties": false
    },
    "rules": {
      "default": [],
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_-]*$",
            "description": "Rule id; part of every placement seed."
          },
          "classes": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            },
            "description": "Labels this rule applies to (word match)."
          },
          "notClasses": {
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            },
            "description": "Labels that exclude the rule."
          },
          "densityPerHectare": {
            "type": "number",
            "minimum": 0,
            "maximum": 20000,
            "description": "Target instances per hectare before clustering and polygon density."
          },
          "minSpacing": {
            "default": 2,
            "type": "number",
            "minimum": 0,
            "description": "Minimum spacing hint in meters. Plants stand one to a jittered cell 1/0.3 of it across, so it also caps the stand: at most 900 / minSpacing² plants a hectare."
          },
          "rows": {
            "type": "object",
            "properties": {
              "headland": {
                "type": "number",
                "minimum": 0,
                "maximum": 30
              },
              "spacing": {
                "type": "number",
                "minimum": 0.5,
                "maximum": 100,
                "description": "Distance between cultivation rows, meters."
              },
              "interval": {
                "type": "number",
                "minimum": 0.5,
                "maximum": 100,
                "description": "Distance between plants along a row, meters."
              },
              "angle": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 180,
                "description": "Grid rotation in degrees from world X."
              },
              "jitter": {
                "default": 0.04,
                "type": "number",
                "minimum": 0,
                "maximum": 0.2,
                "description": "Fractional cell jitter; 0 gives exact rows."
              }
            },
            "required": [
              "spacing",
              "interval"
            ],
            "additionalProperties": false,
            "description": "Optional world-anchored cultivation grid. Density may thin it, but cannot overfill it."
          },
          "nearWater": {
            "type": "object",
            "properties": {
              "maxDistance": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 500,
                "description": "Maximum horizontal distance from mapped water edges, meters."
              },
              "classes": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Optional water labels; omitted accepts any mapped water."
              }
            },
            "required": [
              "maxDistance"
            ],
            "additionalProperties": false,
            "description": "Require mapped water nearby, at the exclusion raster resolution. Water itself remains excluded."
          },
          "awayFromWater": {
            "type": "object",
            "properties": {
              "minDistance": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 500,
                "description": "Minimum horizontal distance from mapped water edges, meters."
              },
              "classes": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Optional water labels; omitted counts any mapped water."
              }
            },
            "required": [
              "minDistance"
            ],
            "additionalProperties": false,
            "description": "Require no mapped water within this distance, at the exclusion raster resolution: the complement of nearWater."
          },
          "clustering": {
            "type": "object",
            "properties": {
              "scale": {
                "type": "number",
                "exclusiveMinimum": 0,
                "description": "Noise wavelength in meters."
              },
              "threshold": {
                "default": 0.35,
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Noise value below which density is zero."
              },
              "contrast": {
                "default": 1.4,
                "type": "number",
                "exclusiveMinimum": 0,
                "description": "Steepness of the density ramp."
              },
              "seedOffset": {
                "default": 0,
                "type": "integer",
                "minimum": -9007199254740991,
                "maximum": 9007199254740991,
                "description": "Decorrelates rules sharing a class."
              },
              "sharedSeed": {
                "type": "integer",
                "minimum": -9007199254740991,
                "maximum": 9007199254740991,
                "description": "Shared density field across layers; does not change placement seeds."
              },
              "detailScale": {
                "type": "number",
                "exclusiveMinimum": 0,
                "description": "Wavelength of smaller clumps inside density patches, meters."
              }
            },
            "required": [
              "scale"
            ],
            "additionalProperties": false,
            "description": "Noise-modulated density for natural clumps and clearings."
          },
          "canopy": {
            "type": "object",
            "properties": {
              "full": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 0.95,
                "description": "Observed share of the ground under trees at which densityPerHectare stands."
              },
              "unknown": {
                "default": 1,
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Share of densityPerHectare planted where the host observes no canopy data."
              }
            },
            "required": [
              "full"
            ],
            "additionalProperties": false,
            "description": "Plant to the tree cover observed from above, where the host has it (ScatterSampleInput.canopyAt): none on ground seen treeless, densityPerHectare on ground with `full` of it under trees, and between them the density whose crowns cover the observed share."
          },
          "standHeight": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 100,
            "description": "Height in meters of the rule's taller plants as authored. Where the host observes how tall the trees stand (ScatterSampleInput.canopyHeightAt) plants scale by the ratio, 0.3 to 1.35 of their size, low ones with relatively wide crowns and closer together. Omitted: plants keep their size."
          },
          "stand": {
            "type": "object",
            "properties": {
              "spacing": {
                "type": "number",
                "minimum": 3,
                "maximum": 20,
                "description": "Meters from one crown to the next, about."
              },
              "gaps": {
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Share of the crowns missing, where a tree has fallen."
              },
              "crowns": {
                "minItems": 1,
                "maxItems": 6,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "model": {
                      "type": "string",
                      "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$",
                      "description": "Asset id or builtin:<name> of the tree."
                    },
                    "weight": {
                      "default": 1,
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "width": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 60
                        },
                        {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 60
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "Least and greatest crown width, meters."
                    },
                    "height": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 3
                        },
                        {
                          "type": "number",
                          "exclusiveMinimum": 0,
                          "maximum": 3
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2,
                      "description": "Least and greatest height, as shares of the rule's standHeight."
                    }
                  },
                  "required": [
                    "model",
                    "width",
                    "height"
                  ],
                  "additionalProperties": false
                },
                "description": "The kinds of crown, weighted."
              }
            },
            "required": [
              "spacing",
              "crowns"
            ],
            "additionalProperties": false,
            "description": "Draw this ground as a closed canopy: patches of crowns that meet, the same crowns at every detail tier and distance, in place of densityPerHectare single trees. Needs standHeight, and a host with a lattice (ScatterFrame.cell) and room for patches (maxStands); elsewhere the rule plants its populations. Clustering, rows and edges do not apply to it."
          },
          "edges": {
            "type": "object",
            "properties": {
              "within": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 60,
                "description": "Distance from the mapped edge of the ground that counts as its edge, meters."
              },
              "gain": {
                "type": "number",
                "minimum": 1,
                "maximum": 20,
                "description": "Cover planted at the edge, times the rule."
              },
              "inside": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 1,
                "description": "Cover planted away from the edge, times the rule."
              },
              "classes": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "Labels this holds for; elsewhere the rule plants evenly. Omitted, all of its own."
              }
            },
            "required": [
              "within",
              "gain"
            ],
            "additionalProperties": false,
            "description": "Gather the rule along the mapped edge of its own ground, as hedgerow trees stand round a field and not in it. Multiplies the observed cover of a rule with canopy, else its density."
          },
          "layer": {
            "default": "canopy",
            "type": "string",
            "enum": [
              "canopy",
              "understory",
              "groundcover",
              "agriculture",
              "garden"
            ],
            "description": "Budget pool: canopy uses the batch instance and model caps; understory (shrubs and thickets), groundcover (low patches) and garden (planted ornamental shrubs, hedges and small trees in yards, parks and verges) have independent caps and never thin canopy trees or each other."
          },
          "slopeMax": {
            "type": "number",
            "minimum": 0,
            "maximum": 1,
            "description": "Slope limit for this rule (0 = flat, 1 = vertical)."
          },
          "altitude": {
            "type": "object",
            "properties": {
              "min": {
                "type": "number",
                "description": "Lowest ground height in meters."
              },
              "max": {
                "type": "number",
                "description": "Highest ground height in meters."
              },
              "fade": {
                "type": "number",
                "exclusiveMinimum": 0,
                "description": "Meters of height, centered on each limit, over which plants thin to none."
              }
            },
            "additionalProperties": false
          },
          "avoid": {
            "type": "object",
            "properties": {
              "roads": {
                "type": "number",
                "minimum": 0
              },
              "buildings": {
                "type": "number",
                "minimum": 0
              },
              "water": {
                "type": "number",
                "minimum": 0
              }
            },
            "additionalProperties": false,
            "description": "Overrides of the default clearances, meters."
          },
          "populations": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "model": {
                  "type": "string",
                  "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$",
                  "description": "Model: an asset id (e.g. 'molen.entities.tree.conifer.fir') or 'builtin:<name>'."
                },
                "weight": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1000,
                  "description": "Relative weight among sibling entries; 0 disables the entry."
                },
                "variants": {
                  "minItems": 1,
                  "maxItems": 16,
                  "type": "array",
                  "items": {
                    "type": "object",
                    "properties": {
                      "model": {
                        "type": "string",
                        "pattern": "^(builtin:[a-z][a-z0-9_.]*|[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+)$"
                      },
                      "weight": {
                        "type": "number",
                        "exclusiveMinimum": 0,
                        "maximum": 1000
                      }
                    },
                    "required": [
                      "model",
                      "weight"
                    ],
                    "additionalProperties": false
                  },
                  "description": "Interchangeable model forms sampled independently of species. Unretained forms fall back to model under the model budget; all must share habitat and scale bounds."
                },
                "scale": {
                  "type": "object",
                  "properties": {
                    "min": {
                      "type": "number",
                      "description": "Minimum uniform scale."
                    },
                    "max": {
                      "type": "number",
                      "description": "Maximum uniform scale (>= min)."
                    }
                  },
                  "required": [
                    "min",
                    "max"
                  ]
                },
                "widthScale": {
                  "type": "object",
                  "properties": {
                    "min": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    },
                    "max": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    }
                  },
                  "required": [
                    "min",
                    "max"
                  ],
                  "additionalProperties": false,
                  "description": "Independent X/Z scale multiplier for crown width/bushiness; omitted means 1."
                },
                "width": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 50,
                  "description": "Crown width in meters of the model at scale 1. A crowns rule fits the plant to its painted crown's width with it; scale then varies its height alone."
                },
                "yaw": {
                  "default": "random",
                  "type": "string",
                  "enum": [
                    "random",
                    "none",
                    "rows"
                  ],
                  "description": "Random, fixed, or aligned with cultivation rows."
                },
                "align": {
                  "default": "up",
                  "type": "string",
                  "enum": [
                    "up",
                    "normal"
                  ],
                  "description": "Upright, or tilted to the ground normal."
                },
                "tint": {
                  "type": "object",
                  "properties": {
                    "hue": {
                      "default": 0,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 0.5,
                      "description": "Hue jitter ± (0..0.5)."
                    },
                    "saturation": {
                      "default": 0,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Saturation jitter ± (0..1)."
                    },
                    "lightness": {
                      "default": 0,
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1,
                      "description": "Lightness jitter ± (0..1)."
                    }
                  },
                  "additionalProperties": false,
                  "description": "Per-instance HSL jitter applied as instance color."
                },
                "slopeMax": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1,
                  "description": "Species-specific slope limit (0 = flat, 1 = vertical)."
                },
                "altitude": {
                  "type": "object",
                  "properties": {
                    "min": {
                      "type": "number",
                      "description": "Lowest ground height in meters."
                    },
                    "max": {
                      "type": "number",
                      "description": "Highest ground height in meters."
                    },
                    "fade": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "description": "Meters of height, centered on each limit, over which plants thin to none."
                    }
                  },
                  "additionalProperties": false,
                  "description": "Species-specific ground height limits."
                }
              },
              "required": [
                "model",
                "weight",
                "scale"
              ],
              "additionalProperties": false
            },
            "description": "Weighted species."
          },
          "crowns": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "type": "number",
              "minimum": 0,
              "maximum": 1
            },
            "description": "Stand one plant on each shrub crown the ground paints (see surface.detail), at its center and fitted to its width, in place of densityPerHectare. Maps a ground appearance class to the brush (0..1) the ground paints it with, normally that class's surface.detail brush. Up close the painted crown gives way to the plant. Crowns are kept whole: keepByTier only switches the rule off, and the plants come out apart from the rule's layer, for a host to draw near its camera (WorldgenBatchOutput.near), bounded only by the batch's maxNearInstances. Needs a host that supplies the ground's crowns; populations should give their width."
          },
          "lod": {
            "type": "object",
            "properties": {
              "keepByTier": {
                "minItems": 1,
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 1
                }
              },
              "maxInstancesPerBatch": {
                "type": "integer",
                "exclusiveMinimum": 0,
                "maximum": 9007199254740991
              },
              "coverGrowth": {
                "type": "number",
                "minimum": 1,
                "maximum": 4
              }
            },
            "additionalProperties": false,
            "description": "Overrides of the default detail policy."
          }
        },
        "required": [
          "id",
          "classes",
          "densityPerHectare",
          "populations"
        ],
        "additionalProperties": false
      },
      "description": "Placement rules, all matching rules apply."
    },
    "streetTrees": {
      "description": "How sparsely this region's towns plant their streets: shares of the street tree plan's trees kept where this rule set applies (a desert town waters fewer than a leafy one). A share only drops trees of the default plan, never moves one, so the surface, which keeps its furniture clear of that plan, still clears every tree. Absent, all of them.",
      "type": "object",
      "properties": {
        "rowTrees": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Share of the plan's planted-row trees kept, by whole 80 m patches of frontage (and the pits that stand in a row's place). Default 1."
        },
        "yardTrees": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Share of the plan's front-yard trees by the street kept (and the pits that stand in a yard's place). Default 1."
        }
      },
      "additionalProperties": false
    }
  },
  "required": [
    "format",
    "id",
    "title",
    "surface",
    "defaults"
  ],
  "additionalProperties": false
}
```
