import * as catalog from './schema/catalog'
import * as identity from './schema/identity'

export const drizzleSchema = { ...catalog, ...identity }
