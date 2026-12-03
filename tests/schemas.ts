// The ONLY place tests import schema files. `with { type: 'json' }` is an import attribute:
// native ES modules in Node refuse to import JSON without it (Vite, used by the app, doesn't need it).
import claimSchemaJson from '../src/schemas/vehicle-damage-claim.schema.json' with { type: 'json' };
import type { JsonSchemaObject } from './engine/json-schema';

export const vehicleDamageClaimSchema = claimSchemaJson as JsonSchemaObject;

/**
 * The field names of the claim form, read from the JSON file by TypeScript itself:
 *   typeof claimSchemaJson.properties  → the TYPE of the "properties" object in the JSON
 *   keyof (that type)                  → its keys: 'damageType' | 'description' | 'incidentDate'
 * plus the keys of the conditional "then" branch ('crackLength'), joined with | ("or").
 * Result: 'damageType' | 'description' | 'incidentDate' | 'crackLength'.
 * Add a field to the JSON and it appears here automatically. Used for autocomplete
 * and typo protection in form.fill({...}).
 * (The leading | on the first line is optional formatting, so every option starts the same way.)
 */
export type ClaimField =
  | keyof typeof claimSchemaJson.properties
  | keyof typeof claimSchemaJson.then.properties;
