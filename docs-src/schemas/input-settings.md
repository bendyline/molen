# Input settings (`molen/input-settings@1`)

A player's saved controls, owned and stored by the host: keys per action, each device's bindings per mode by control rather than axis number, calibration, and devices described by guided setup. Only what the player changed is kept; everything else follows the engine's defaults and each recognized device's recommended mapping.

## Example

```json
{
  "format": "molen/input-settings@1",
  "devices": {
    "usb-1234-abcd": {
      "name": "Example throttle quadrant",
      "descriptor": "example-throttle"
    }
  },
  "modes": {
    "pilot": {
      "keys": {
        "nav-gear": [
          "KeyG",
          "KeyU"
        ]
      },
      "devices": {
        "usb-1234-abcd": [
          {
            "control": "lever-1",
            "action": "nav-power"
          },
          {
            "control": "lever-2",
            "action": "nav-propeller"
          }
        ]
      }
    }
  }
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
      "const": "molen/input-settings@1"
    },
    "devices": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          },
          "descriptor": {
            "type": "string"
          },
          "recommended": {
            "type": "boolean"
          },
          "custom": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "enum": [
                  "gamepad",
                  "flight-gamepad",
                  "stick",
                  "yoke",
                  "throttle",
                  "hotas",
                  "pedals",
                  "wheel",
                  "panel",
                  "other"
                ]
              },
              "controls": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9-]*$",
                      "description": "Lower-case letters, digits and hyphens."
                    },
                    "label": {
                      "type": "string",
                      "minLength": 1,
                      "description": "What the control is called on the device."
                    },
                    "type": {
                      "type": "string",
                      "enum": [
                        "stick",
                        "axis",
                        "lever",
                        "pedal",
                        "trigger",
                        "wheel",
                        "hat",
                        "button",
                        "switch"
                      ],
                      "description": "Physical form; axis-like types read an axis."
                    },
                    "usage": {
                      "type": "string",
                      "enum": [
                        "x",
                        "y",
                        "z",
                        "rx",
                        "ry",
                        "rz",
                        "slider",
                        "dial",
                        "wheel",
                        "hat"
                      ],
                      "description": "HID usage of an axis or hat; a hid-usage layout numbers the axis from it."
                    },
                    "button": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Zero-based button index (HID button usage minus 1)."
                    },
                    "rest": {
                      "type": "string",
                      "enum": [
                        "center",
                        "min",
                        "max"
                      ],
                      "description": "Where an axis rests when nobody touches it."
                    },
                    "role": {
                      "type": "string",
                      "enum": [
                        "pitch",
                        "roll",
                        "yaw",
                        "steer",
                        "power",
                        "propeller",
                        "mixture",
                        "flaps",
                        "vector",
                        "trim",
                        "brake",
                        "brake-left",
                        "brake-right",
                        "accelerator",
                        "clutch",
                        "look",
                        "look-x",
                        "look-y",
                        "gear",
                        "gear-up",
                        "gear-down",
                        "flaps-up",
                        "flaps-down",
                        "trim-up",
                        "trim-down",
                        "engine",
                        "parking-brake",
                        "parking-brake-off",
                        "throttle-up",
                        "throttle-down",
                        "yaw-left",
                        "yaw-right",
                        "view",
                        "interact",
                        "recover",
                        "boost",
                        "horn",
                        "jump",
                        "sprint",
                        "cyclic"
                      ],
                      "description": "What the control is for; drives the recommended mapping."
                    },
                    "invert": {
                      "type": "boolean",
                      "description": "The raw value runs against the role's direction (a lever reading -1 at full)."
                    },
                    "positions": {
                      "type": "object",
                      "properties": {
                        "on": {
                          "type": "string",
                          "minLength": 1
                        },
                        "off": {
                          "type": "string",
                          "minLength": 1
                        }
                      },
                      "required": [
                        "on",
                        "off"
                      ],
                      "additionalProperties": false,
                      "description": "A switch's positions: pressed (on) and released (off)."
                    }
                  },
                  "required": [
                    "id",
                    "label",
                    "type"
                  ],
                  "additionalProperties": false
                }
              },
              "layout": {
                "type": "object",
                "properties": {
                  "when": {
                    "type": "object",
                    "properties": {
                      "engine": {
                        "type": "string",
                        "enum": [
                          "chromium",
                          "gecko",
                          "webkit"
                        ]
                      },
                      "os": {
                        "type": "string",
                        "enum": [
                          "windows",
                          "mac",
                          "linux",
                          "android",
                          "ios",
                          "chromeos"
                        ]
                      }
                    },
                    "additionalProperties": false,
                    "description": "Browser engine and operating system; omit a field to match any."
                  },
                  "numbering": {
                    "type": "string",
                    "enum": [
                      "hid-usage",
                      "explicit"
                    ],
                    "description": "hid-usage numbers axes by HID usage (Chromium on Windows); explicit uses `axes`."
                  },
                  "axes": {
                    "type": "object",
                    "propertyNames": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9-]*$",
                      "description": "Lower-case letters, digits and hyphens."
                    },
                    "additionalProperties": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991
                    },
                    "description": "Control id to zero-based axis index."
                  },
                  "buttons": {
                    "type": "object",
                    "propertyNames": {
                      "type": "string",
                      "pattern": "^[a-z0-9][a-z0-9-]*$",
                      "description": "Lower-case letters, digits and hyphens."
                    },
                    "additionalProperties": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991
                    },
                    "description": "Control id to zero-based button index."
                  },
                  "axisCount": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Axes the browser reports."
                  },
                  "buttonCount": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991,
                    "description": "Buttons the browser reports."
                  },
                  "verified": {
                    "type": "string",
                    "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
                    "description": "ISO date this layout was checked on real hardware."
                  }
                },
                "required": [
                  "numbering"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "controls",
              "layout"
            ],
            "additionalProperties": false
          },
          "calibration": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "type": "object",
              "properties": {
                "min": {
                  "type": "number"
                },
                "center": {
                  "type": "number"
                },
                "max": {
                  "type": "number"
                }
              },
              "additionalProperties": false
            }
          }
        },
        "additionalProperties": false
      }
    },
    "modes": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "minLength": 1
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "keys": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "type": "array",
              "items": {
                "type": "string",
                "minLength": 1
              }
            },
            "description": "Key codes per action name, replacing that action's defaults."
          },
          "devices": {
            "type": "object",
            "propertyNames": {
              "type": "string",
              "minLength": 1
            },
            "additionalProperties": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "control": {
                    "type": "string",
                    "pattern": "^(?:[a-z0-9][a-z0-9-]*|axis:\\d+|button:\\d+)$",
                    "description": "Control id from the description, or raw axis:<n> / button:<n>."
                  },
                  "action": {
                    "type": "string",
                    "minLength": 1,
                    "description": "Action row id or action name."
                  },
                  "direction": {
                    "type": "string",
                    "enum": [
                      "up",
                      "right",
                      "down",
                      "left",
                      "negative",
                      "positive"
                    ],
                    "description": "A hat's direction, or the half of an axis used as a button."
                  },
                  "invert": {
                    "type": "boolean"
                  },
                  "deadZone": {
                    "type": "number",
                    "minimum": 0,
                    "exclusiveMaximum": 1
                  },
                  "curve": {
                    "type": "number",
                    "exclusiveMinimum": 0
                  },
                  "threshold": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 1
                  }
                },
                "required": [
                  "control",
                  "action"
                ],
                "additionalProperties": false
              }
            },
            "description": "Complete bindings per device key."
          },
          "raw": {
            "type": "object",
            "properties": {
              "bindings": {
                "type": "object",
                "propertyNames": {
                  "type": "string",
                  "minLength": 1
                },
                "additionalProperties": {
                  "type": "string",
                  "minLength": 1
                },
                "description": "KeyboardEvent.code or Mouse<button> to action name."
              },
              "axes": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "action": {
                      "type": "string",
                      "minLength": 1,
                      "description": "Named action receiving the numeric axis value."
                    },
                    "axis": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Raw zero-based axis index; no standard mapping required."
                    },
                    "device": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "minLength": 1,
                          "description": "Exact browser Gamepad.id; omit to match any ID."
                        },
                        "index": {
                          "type": "integer",
                          "minimum": 0,
                          "maximum": 9007199254740991,
                          "description": "Browser Gamepad.index; may change on reconnect."
                        },
                        "mapping": {
                          "type": "string",
                          "description": "Browser Gamepad.mapping: 'standard' matches only standard-layout gamepads, '' only other devices; omit to match any layout."
                        }
                      },
                      "additionalProperties": false
                    },
                    "mode": {
                      "type": "string",
                      "enum": [
                        "signed",
                        "positive",
                        "negative",
                        "unit"
                      ],
                      "description": "signed -1..1 (default), positive/negative half axis 0..1, or unit full travel 0..1."
                    },
                    "hat": {
                      "type": "string",
                      "enum": [
                        "up",
                        "right",
                        "down",
                        "left"
                      ],
                      "description": "Read the axis as an eight-way hat switch and give 1 while it points this way (diagonals count for both neighbours)."
                    },
                    "invert": {
                      "type": "boolean",
                      "description": "Reverse calibrated travel before applying the mode."
                    },
                    "deadZone": {
                      "type": "number",
                      "minimum": 0,
                      "exclusiveMaximum": 1,
                      "description": "Rescaled dead zone; default 0.12 (unit: 0)."
                    },
                    "curve": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "description": "Response exponent; default 1 (linear)."
                    },
                    "min": {
                      "type": "number",
                      "description": "Raw minimum; default -1. Must be below center."
                    },
                    "center": {
                      "type": "number",
                      "description": "Raw center; default 0. Must lie between min and max."
                    },
                    "max": {
                      "type": "number",
                      "description": "Raw maximum; default 1. Must be above center."
                    }
                  },
                  "required": [
                    "action",
                    "axis"
                  ],
                  "additionalProperties": false
                },
                "description": "Mappings for arbitrary browser-exposed joystick axes."
              },
              "buttons": {
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "action": {
                      "type": "string",
                      "minLength": 1,
                      "description": "Named action receiving button presses and releases."
                    },
                    "button": {
                      "type": "integer",
                      "minimum": 0,
                      "maximum": 9007199254740991,
                      "description": "Raw zero-based button index."
                    },
                    "device": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "minLength": 1,
                          "description": "Exact browser Gamepad.id; omit to match any ID."
                        },
                        "index": {
                          "type": "integer",
                          "minimum": 0,
                          "maximum": 9007199254740991,
                          "description": "Browser Gamepad.index; may change on reconnect."
                        },
                        "mapping": {
                          "type": "string",
                          "description": "Browser Gamepad.mapping: 'standard' matches only standard-layout gamepads, '' only other devices; omit to match any layout."
                        }
                      },
                      "additionalProperties": false
                    },
                    "threshold": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 1,
                      "description": "Analog button press threshold; default 0.5."
                    },
                    "release": {
                      "type": "string",
                      "minLength": 1,
                      "description": "A latched switch's other position: this action is held while the button reads released."
                    }
                  },
                  "required": [
                    "action",
                    "button"
                  ],
                  "additionalProperties": false
                },
                "description": "Mappings for arbitrary browser-exposed controller buttons."
              }
            },
            "required": [
              "bindings"
            ],
            "additionalProperties": false
          }
        },
        "additionalProperties": false
      }
    },
    "keyboard": {
      "type": "object",
      "properties": {
        "progressive": {
          "type": "boolean",
          "description": "Progressive movement keys (default true): with Caps Lock on, or Shift held in an aircraft, held keys move the stick gradually and it stays; a tap centres it."
        }
      },
      "additionalProperties": false
    }
  },
  "required": [
    "format"
  ],
  "additionalProperties": false
}
```
