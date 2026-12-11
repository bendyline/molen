# Vehicle number plates (`molen/vehicle-plates@1`)

Number plate designs by region (field, shapes, fixed lines, serial formats) and the regions that take them; serials are made up from a seed.

## Example

```json
{
  "format": "molen/vehicle-plates@1",
  "version": 1,
  "designs": {
    "plain": {
      "title": "Plain plate",
      "size": [
        0.305,
        0.152
      ],
      "field": "#f4f5f2",
      "serial": {
        "font": "condensed",
        "ink": "#1d2c5e",
        "box": [
          0.08,
          0.2,
          0.92,
          0.78
        ]
      },
      "patterns": [
        {
          "pattern": "AAA####"
        }
      ]
    }
  },
  "regions": {
    "us": "plain"
  },
  "fallback": "plain"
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
      "const": "molen/vehicle-plates@1"
    },
    "version": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "notes": {
      "type": "string",
      "maxLength": 4000
    },
    "designs": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[a-z0-9][a-z0-9-]*$"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "notes": {
            "type": "string",
            "maxLength": 2000
          },
          "sources": {
            "maxItems": 20,
            "type": "array",
            "items": {
              "type": "string",
              "pattern": "^https:\\/\\/\\S+$"
            }
          },
          "extends": {
            "type": "string",
            "minLength": 1
          },
          "size": {
            "type": "array",
            "prefixItems": [
              {
                "type": "number",
                "minimum": 0.1,
                "maximum": 0.7
              },
              {
                "type": "number",
                "minimum": 0.05,
                "maximum": 0.4
              }
            ],
            "items": false,
            "minItems": 2,
            "maxItems": 2
          },
          "field": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "border": {
            "anyOf": [
              {
                "type": "object",
                "properties": {
                  "color": {
                    "type": "string",
                    "pattern": "^#[0-9a-fA-F]{6}$"
                  },
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 0.2,
                    "description": "Share of the plate's height."
                  }
                },
                "required": [
                  "color",
                  "width"
                ],
                "additionalProperties": false
              },
              {
                "type": "null"
              }
            ]
          },
          "layers": {
            "maxItems": 12,
            "type": "array",
            "items": {
              "anyOf": [
                {
                  "type": "object",
                  "properties": {
                    "color": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "box": {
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
                        },
                        {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 1
                        }
                      ],
                      "items": false,
                      "minItems": 4,
                      "maxItems": 4
                    }
                  },
                  "required": [
                    "color",
                    "box"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "color": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "polygon": {
                      "minItems": 3,
                      "maxItems": 64,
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
                  },
                  "required": [
                    "color",
                    "polygon"
                  ],
                  "additionalProperties": false
                }
              ]
            }
          },
          "texts": {
            "maxItems": 4,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "text": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 32
                },
                "font": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 64
                },
                "ink": {
                  "type": "string",
                  "pattern": "^#[0-9a-fA-F]{6}$"
                },
                "box": {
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
                    },
                    {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 1
                    }
                  ],
                  "items": false,
                  "minItems": 4,
                  "maxItems": 4
                },
                "letterSpacing": {
                  "type": "number",
                  "minimum": -0.2,
                  "maximum": 1
                }
              },
              "required": [
                "text",
                "font",
                "ink",
                "box"
              ],
              "additionalProperties": false
            }
          },
          "serial": {
            "type": "object",
            "properties": {
              "font": {
                "type": "string",
                "minLength": 1,
                "maxLength": 64
              },
              "ink": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "box": {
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
                  },
                  {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 1
                  }
                ],
                "items": false,
                "minItems": 4,
                "maxItems": 4
              },
              "letterSpacing": {
                "type": "number",
                "minimum": -0.2,
                "maximum": 1
              }
            },
            "required": [
              "font",
              "ink",
              "box"
            ],
            "additionalProperties": false
          },
          "patterns": {
            "minItems": 1,
            "maxItems": 12,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "pattern": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 24
                },
                "weight": {
                  "type": "number",
                  "exclusiveMinimum": 0
                }
              },
              "required": [
                "pattern"
              ],
              "additionalProperties": false
            }
          },
          "letters": {
            "type": "string",
            "pattern": "^[A-Z]+$"
          },
          "front": {
            "type": "boolean"
          },
          "rear": {
            "type": "object",
            "properties": {
              "field": {
                "type": "string",
                "pattern": "^#[0-9a-fA-F]{6}$"
              },
              "border": {
                "type": "object",
                "properties": {
                  "color": {
                    "type": "string",
                    "pattern": "^#[0-9a-fA-F]{6}$"
                  },
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 0.2,
                    "description": "Share of the plate's height."
                  }
                },
                "required": [
                  "color",
                  "width"
                ],
                "additionalProperties": false
              },
              "layers": {
                "maxItems": 12,
                "type": "array",
                "items": {
                  "anyOf": [
                    {
                      "type": "object",
                      "properties": {
                        "color": {
                          "type": "string",
                          "pattern": "^#[0-9a-fA-F]{6}$"
                        },
                        "box": {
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
                            },
                            {
                              "type": "number",
                              "minimum": 0,
                              "maximum": 1
                            }
                          ],
                          "items": false,
                          "minItems": 4,
                          "maxItems": 4
                        }
                      },
                      "required": [
                        "color",
                        "box"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "color": {
                          "type": "string",
                          "pattern": "^#[0-9a-fA-F]{6}$"
                        },
                        "polygon": {
                          "minItems": 3,
                          "maxItems": 64,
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
                      },
                      "required": [
                        "color",
                        "polygon"
                      ],
                      "additionalProperties": false
                    }
                  ]
                }
              },
              "texts": {
                "maxItems": 4,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "text": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 32
                    },
                    "font": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 64
                    },
                    "ink": {
                      "type": "string",
                      "pattern": "^#[0-9a-fA-F]{6}$"
                    },
                    "box": {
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
                        },
                        {
                          "type": "number",
                          "minimum": 0,
                          "maximum": 1
                        }
                      ],
                      "items": false,
                      "minItems": 4,
                      "maxItems": 4
                    },
                    "letterSpacing": {
                      "type": "number",
                      "minimum": -0.2,
                      "maximum": 1
                    }
                  },
                  "required": [
                    "text",
                    "font",
                    "ink",
                    "box"
                  ],
                  "additionalProperties": false
                }
              },
              "serial": {
                "type": "object",
                "properties": {
                  "font": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 64
                  },
                  "ink": {
                    "type": "string",
                    "pattern": "^#[0-9a-fA-F]{6}$"
                  },
                  "box": {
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
                      },
                      {
                        "type": "number",
                        "minimum": 0,
                        "maximum": 1
                      }
                    ],
                    "items": false,
                    "minItems": 4,
                    "maxItems": 4
                  },
                  "letterSpacing": {
                    "type": "number",
                    "minimum": -0.2,
                    "maximum": 1
                  }
                },
                "additionalProperties": false
              }
            },
            "additionalProperties": false
          }
        },
        "required": [
          "title"
        ],
        "additionalProperties": false
      }
    },
    "regions": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[a-z]{2}(-[a-z0-9]{1,3})?$"
      },
      "additionalProperties": {
        "type": "string",
        "minLength": 1
      }
    },
    "fallback": {
      "type": "string",
      "minLength": 1
    },
    "banned": {
      "maxItems": 500,
      "type": "array",
      "items": {
        "type": "string",
        "pattern": "^[A-Z]{2,8}$"
      }
    }
  },
  "required": [
    "format",
    "version",
    "designs",
    "regions",
    "fallback"
  ],
  "additionalProperties": false
}
```
