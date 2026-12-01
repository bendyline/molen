/**
 * The parts document as a JSON schema, for the `parts/schema` arm's constrained decoding. It
 * holds the shape of the document; the compiler still checks what a schema cannot (references to
 * earlier parts, one relation per part, sizes that make sense).
 */
import { SHAPES } from './formats/parts.mjs';

const vec3 = { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 };

export const PARTS_SCHEMA = {
  type: 'object',
  properties: {
    format: { type: 'string', enum: ['parts@1'] },
    name: { type: 'string' },
    colors: { type: 'object', additionalProperties: { type: 'string' } },
    parts: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          shape: { type: 'string', enum: SHAPES },
          size: vec3,
          color: { type: 'string' },
          axis: { type: 'string', enum: ['x', 'y', 'z'] },
          ridge: { type: 'string', enum: ['x', 'z'] },
          profile: {
            type: 'array',
            items: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2 },
          },
          from: vec3,
          to: vec3,
          radius: { type: 'number' },
          section: { type: 'string', enum: ['round', 'square'] },
          at: vec3,
          on: { type: 'string' },
          under: { type: 'string' },
          against: {
            type: 'object',
            properties: {
              part: { type: 'string' },
              side: { type: 'string', enum: ['front', 'back', 'left', 'right', 'top', 'bottom'] },
            },
            required: ['part', 'side'],
            additionalProperties: false,
          },
          offset: vec3,
          rotate: vec3,
          repeat: {
            type: 'object',
            properties: { count: { type: 'integer' }, step: vec3 },
            required: ['count', 'step'],
            additionalProperties: false,
          },
          mirror: { type: 'string', enum: ['x', 'z'] },
          segments: { type: 'integer' },
        },
        required: ['id', 'shape', 'color'],
        additionalProperties: false,
      },
    },
  },
  required: ['format', 'parts'],
  additionalProperties: false,
};
