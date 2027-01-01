# Regional content catalog (`molen/regional-catalog@1`)

Composable ecological and architectural channels with explicit dependency versions and replacements. Resolve catalogs together to check cross-document references and selector ambiguity.

## Example

```json
{
  "format": "molen/regional-catalog@1",
  "id": "example.regional",
  "version": 1,
  "title": "Regional content",
  "requires": [],
  "overrides": [],
  "profiles": [],
  "scatters": []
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
      "const": "molen/regional-catalog@1"
    },
    "id": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
    },
    "version": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "requires": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "version": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          }
        },
        "required": [
          "id",
          "version"
        ],
        "additionalProperties": false
      }
    },
    "overrides": {
      "type": "array",
      "items": {
        "type": "string",
        "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
      }
    },
    "profiles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "priority": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "match": {
            "type": "object",
            "properties": {
              "biomes": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 14
                }
              },
              "realms": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              },
              "ecoregions": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "integer",
                  "minimum": 0,
                  "maximum": 9007199254740991
                }
              },
              "regions": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "string",
                  "minLength": 1
                }
              }
            },
            "additionalProperties": false
          },
          "scatter": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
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
          "rules": {
            "minItems": 1,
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
            }
          },
          "omitRules": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            }
          },
          "shore": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "buildings": {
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
            }
          },
          "wildlife": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "agriculture": {
            "type": "object",
            "properties": {
              "crops": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "crop": {
                      "type": "string",
                      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
                    },
                    "weight": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    }
                  },
                  "required": [
                    "crop",
                    "weight"
                  ],
                  "additionalProperties": false
                }
              },
              "orchards": {
                "minItems": 1,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "crop": {
                      "type": "string",
                      "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
                    },
                    "weight": {
                      "type": "number",
                      "exclusiveMinimum": 0
                    }
                  },
                  "required": [
                    "crop",
                    "weight"
                  ],
                  "additionalProperties": false
                }
              },
              "tropical": {
                "type": "boolean"
              },
              "soil": {
                "description": "The region's soil between rows and on bare ground, in place of each crop's own.",
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "pasture": {
                "description": "The color of the region's grazed and mown fields, in place of the crop's own.",
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "plots": {
                "description": "Smallholdings: on the finest tiles each field is divided into plots about this size, laid along the field's edges, each with its own crop from the mixture. A visual prior, not surveyed parcels.",
                "type": "object",
                "properties": {
                  "width": {
                    "type": "number",
                    "minimum": 4,
                    "maximum": 500,
                    "description": "Plot width across its rows, in meters."
                  },
                  "length": {
                    "type": "number",
                    "minimum": 4,
                    "maximum": 1000,
                    "description": "Plot length along its rows, in meters."
                  }
                },
                "required": [
                  "width",
                  "length"
                ],
                "additionalProperties": false
              },
              "fields": {
                "description": "The region's usual field. Farmland known only from a land-cover classification, with no field mapped in it, is divided into fields about this size. A visual prior.",
                "type": "object",
                "properties": {
                  "width": {
                    "type": "number",
                    "minimum": 20,
                    "maximum": 2000,
                    "description": "Field width across its rows, in meters."
                  },
                  "length": {
                    "type": "number",
                    "minimum": 20,
                    "maximum": 4000,
                    "description": "Field length along its rows, in meters."
                  },
                  "compass": {
                    "description": "Fields lie north and south, as in surveyed townships.",
                    "type": "boolean"
                  }
                },
                "required": [
                  "width",
                  "length"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "crops"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "id",
          "title",
          "priority",
          "match"
        ],
        "additionalProperties": false
      }
    },
    "scatters": {
      "type": "array",
      "items": {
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
    },
    "plants": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "version": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "family": {
            "type": "string",
            "enum": [
              "broadleaf",
              "conifer",
              "palm",
              "cactus",
              "succulent",
              "bamboo",
              "banana",
              "grass",
              "fern",
              "reed",
              "mangrove",
              "deadwood",
              "shrub",
              "thicket",
              "forb",
              "vine",
              "mat",
              "fallenwood",
              "hedge",
              "rock",
              "crop"
            ]
          },
          "form": {
            "type": "string",
            "enum": [
              "round",
              "columnar",
              "umbrella",
              "feather",
              "fan",
              "branching",
              "paddle",
              "bottle",
              "candelabra",
              "clump"
            ]
          },
          "height": {
            "type": "number",
            "minimum": 0.1,
            "maximum": 100
          },
          "width": {
            "type": "number",
            "minimum": 0.1,
            "maximum": 60
          },
          "crownBase": {
            "type": "number",
            "minimum": 0,
            "maximum": 0.95
          },
          "stemRadius": {
            "type": "number",
            "minimum": 0.01,
            "maximum": 6
          },
          "lean": {
            "type": "number",
            "minimum": 0,
            "maximum": 0.5
          },
          "foliage": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "bark": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "shapeSeed": {
            "type": "integer",
            "minimum": 0,
            "maximum": 65535
          },
          "patch": {
            "type": "boolean"
          },
          "climber": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "bloom": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "cropKind": {
            "type": "string",
            "enum": [
              "maize",
              "cereal",
              "rice",
              "broadleaf",
              "cotton",
              "cane",
              "sunflower",
              "roots"
            ]
          },
          "cropStage": {
            "type": "string",
            "enum": [
              "sown",
              "growing",
              "mature",
              "ripe",
              "stubble"
            ]
          },
          "taxa": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            }
          },
          "leafType": {
            "type": "string",
            "enum": [
              "broadleaved",
              "needleleaved"
            ]
          },
          "phenology": {
            "type": "object",
            "properties": {
              "spring": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "autumn": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              }
            },
            "required": [
              "spring",
              "autumn"
            ],
            "additionalProperties": false
          },
          "leafless": {
            "type": "boolean"
          }
        },
        "required": [
          "id",
          "version",
          "title",
          "family",
          "form",
          "height",
          "width",
          "crownBase",
          "stemRadius",
          "lean",
          "foliage",
          "bark"
        ],
        "additionalProperties": false
      }
    },
    "crops": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "aliases": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            }
          },
          "model": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "variants": {
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
            }
          },
          "kind": {
            "type": "string",
            "enum": [
              "annual",
              "orchard",
              "vineyard",
              "pasture",
              "fallow"
            ]
          },
          "spacing": {
            "type": "number",
            "minimum": 0.25,
            "maximum": 30
          },
          "interval": {
            "type": "number",
            "minimum": 0.25,
            "maximum": 30
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "soil": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "ripe": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "sowingMonth": {
            "type": "integer",
            "minimum": 1,
            "maximum": 12
          },
          "growingMonths": {
            "type": "integer",
            "minimum": 2,
            "maximum": 11
          },
          "continuous": {
            "description": "Grown in succession the year round (market-garden vegetables): each field or plot is at its own stage, whatever the month.",
            "type": "boolean"
          }
        },
        "required": [
          "id",
          "aliases",
          "model",
          "kind",
          "spacing",
          "interval",
          "color",
          "soil",
          "ripe",
          "sowingMonth",
          "growingMonths"
        ],
        "additionalProperties": false
      }
    },
    "waters": {
      "description": "Named waters whose color is not their habitat's: a silty river, a clear lake. The nearest path within its own reach answers.",
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "path": {
            "minItems": 1,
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
            "description": "The water's course as coarse [longitude, latitude] points."
          },
          "reach": {
            "type": "number",
            "exclusiveMinimum": 0,
            "maximum": 200000,
            "description": "Metres to either side of the path within which water is this one."
          },
          "water": {
            "description": "Open water's color there, over the habitat's `surface.water`.",
            "type": "string",
            "pattern": "^#[0-9a-f]{6}$"
          },
          "river": {
            "description": "Still water's color there, over the habitat's `surface.river`.",
            "type": "string",
            "pattern": "^#[0-9a-f]{6}$"
          }
        },
        "required": [
          "id",
          "title",
          "path",
          "reach"
        ],
        "additionalProperties": false
      }
    },
    "styleMixes": {
      "description": "Architectural styles and their shares in a region or a city, read ahead of the profile's own `buildings`.",
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "regions": {
            "description": "Architectural atlas region IDs it answers for.",
            "minItems": 1,
            "type": "array",
            "items": {
              "type": "string",
              "minLength": 1
            }
          },
          "places": {
            "description": "Cities it answers for, ahead of any region. The nearest for its reach wins.",
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "title": {
                  "type": "string",
                  "minLength": 1
                },
                "at": {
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
                  "description": "Its middle, [longitude, latitude]."
                },
                "reach": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 100000,
                  "description": "Meters around it."
                },
                "centre": {
                  "description": "Meters around it that are downtown (a style rule's `setting` of `downtown`) however few of their buildings the map has. Omitted, only built-up ground makes a centre.",
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 20000
                }
              },
              "required": [
                "title",
                "at",
                "reach"
              ],
              "additionalProperties": false
            }
          },
          "plan": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$",
            "description": "The `stylePlans` entry that says which buildings read which table."
          },
          "tables": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "type": "object",
              "propertyNames": {
                "type": "string",
                "minLength": 1
              },
              "additionalProperties": {
                "type": "number",
                "exclusiveMinimum": 0
              }
            },
            "description": "Weights by archstyle id, per table; `local` is the region's own family."
          },
          "local": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "minItems": 1,
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1
              }
            },
            "description": "The region's own archstyles by building type, drawn evenly."
          }
        },
        "required": [
          "id",
          "title",
          "plan",
          "tables",
          "local"
        ],
        "additionalProperties": false
      }
    },
    "stylePlans": {
      "description": "Which buildings read which table of a style mix: conditions that mixes share.",
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "rules": {
            "minItems": 1,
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
                  "additionalProperties": false
                },
                "shares": {
                  "type": "object",
                  "propertyNames": {
                    "type": "string",
                    "minLength": 1
                  },
                  "additionalProperties": {
                    "type": "number",
                    "exclusiveMinimum": 0
                  },
                  "description": "How much a building draws from each of a mix's tables; `local` is its region's own family. A rule none of whose tables a mix has is not read."
                },
                "storeys": {
                  "description": "Draw only on styles built at least this many storeys high, by `styleStoreys`. A rule this leaves nothing of is not read.",
                  "type": "integer",
                  "minimum": 1,
                  "maximum": 200
                },
                "local": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The entry of the mix's `local` that stands for the family here."
                }
              },
              "required": [
                "shares",
                "local"
              ],
              "additionalProperties": false
            },
            "description": "The first match wins."
          }
        },
        "required": [
          "id",
          "title",
          "rules"
        ],
        "additionalProperties": false
      }
    },
    "styleStoreys": {
      "description": "The most storeys a style was built to, by archstyle id, for a plan rule's `storeys`. A style with no entry is built to any height.",
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "integer",
        "minimum": 1,
        "maximum": 200
      }
    },
    "animals": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "version": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "taxon": {
            "type": "string",
            "minLength": 1
          },
          "range": {
            "type": "string",
            "minLength": 1
          },
          "winterColor": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "inactiveInWinter": {
            "type": "boolean"
          },
          "body": {
            "type": "object",
            "properties": {
              "family": {
                "type": "string",
                "enum": [
                  "ungulate",
                  "canid",
                  "feline",
                  "rodent",
                  "lagomorph",
                  "hopper",
                  "elephant",
                  "bird",
                  "reptile",
                  "fish",
                  "insect"
                ]
              },
              "height": {
                "type": "number",
                "minimum": 0.01,
                "maximum": 7
              },
              "length": {
                "type": "number",
                "minimum": 0.01,
                "maximum": 12
              },
              "width": {
                "type": "number",
                "minimum": 0.005,
                "maximum": 5
              },
              "color": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "accent": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "details": {
                "type": "array",
                "items": {
                  "type": "string",
                  "enum": [
                    "antlers",
                    "palmate",
                    "horns",
                    "straight-horns",
                    "mane",
                    "long-neck",
                    "bushy-tail",
                    "stripes",
                    "spots",
                    "wader",
                    "waterfowl",
                    "raptor",
                    "parrot",
                    "long-tail"
                  ]
                }
              }
            },
            "required": [
              "family",
              "height",
              "length",
              "width",
              "color",
              "accent",
              "details"
            ],
            "additionalProperties": false
          },
          "motion": {
            "type": "string",
            "enum": [
              "walk",
              "hop",
              "fly",
              "swim",
              "crawl"
            ]
          },
          "speed": {
            "type": "number",
            "minimum": 0.01,
            "maximum": 30
          },
          "roam": {
            "type": "number",
            "minimum": 1,
            "maximum": 200
          },
          "clearance": {
            "type": "number",
            "minimum": 0,
            "maximum": 80
          },
          "rest": {
            "type": "number",
            "minimum": 0,
            "maximum": 1
          },
          "margin": {
            "type": "number",
            "minimum": 0.02,
            "maximum": 8
          }
        },
        "required": [
          "id",
          "version",
          "title",
          "body",
          "motion",
          "speed",
          "roam",
          "clearance",
          "rest",
          "margin"
        ],
        "additionalProperties": false
      }
    },
    "populations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
          },
          "title": {
            "type": "string",
            "minLength": 1
          },
          "rules": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "animal": {
                  "type": "string",
                  "pattern": "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$"
                },
                "density": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 100
                },
                "habitats": {
                  "minItems": 1,
                  "type": "array",
                  "items": {
                    "type": "string",
                    "minLength": 1
                  }
                },
                "match": {
                  "type": "object",
                  "properties": {
                    "biomes": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "integer",
                        "minimum": 0,
                        "maximum": 14
                      }
                    },
                    "realms": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    },
                    "ecoregions": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "integer",
                        "minimum": 0,
                        "maximum": 9007199254740991
                      }
                    },
                    "regions": {
                      "minItems": 1,
                      "type": "array",
                      "items": {
                        "type": "string",
                        "minLength": 1
                      }
                    }
                  },
                  "additionalProperties": false
                },
                "nearWater": {
                  "type": "number",
                  "minimum": 0,
                  "maximum": 500
                },
                "protectedOnly": {
                  "type": "boolean"
                }
              },
              "required": [
                "animal",
                "density",
                "habitats",
                "match"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "id",
          "title",
          "rules"
        ],
        "additionalProperties": false
      }
    },
    "stylePack": {
      "type": "string",
      "minLength": 1
    }
  },
  "required": [
    "format",
    "id",
    "version",
    "title",
    "requires",
    "overrides",
    "profiles",
    "scatters"
  ],
  "additionalProperties": false
}
```
