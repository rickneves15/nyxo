import * as catalog from './schema/catalog'
import * as collaboration from './schema/collaboration'
import * as identity from './schema/identity'
import * as production from './schema/production'

export const drizzleSchema = { ...catalog, ...identity, ...collaboration, ...production }
