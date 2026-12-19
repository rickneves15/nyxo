import { subject } from '@casl/ability'
import { describe, expect, it } from 'vitest'
import { defineProductionAbility, releaseReadScopes } from './production'

describe('authorization', () => {
  it('should create ability for team admin', () => {
    const ability = defineProductionAbility('user-1', [
      {
        teamId: 'team-1',
        role: 'team_admin',
        ledSeries: [],
        reviewedSeries: [],
        contributorSeries: [],
      },
    ])

    expect(ability.can('read', subject('Release', { teamId: 'team-1' }))).toBe(true)
    expect(ability.can('create', subject('Release', { teamId: 'team-1' }))).toBe(true)
    expect(ability.can('publish', subject('Publication', { teamId: 'team-1' }))).toBe(true)
  })

  it('should create ability for member with led series', () => {
    const ability = defineProductionAbility('user-1', [
      {
        teamId: 'team-1',
        role: 'member',
        ledSeries: ['serie-1'],
        reviewedSeries: [],
        contributorSeries: [],
      },
    ])

    expect(ability.can('read', subject('Release', { teamId: 'team-1', serieId: 'serie-1' }))).toBe(
      true
    )
    expect(ability.can('read', subject('Release', { teamId: 'team-1', serieId: 'serie-2' }))).toBe(
      false
    )
  })

  it('should extract release read scopes', () => {
    const ability = defineProductionAbility('user-1', [
      {
        teamId: 'team-1',
        role: 'team_admin',
        ledSeries: ['serie-1'],
        reviewedSeries: ['serie-2'],
        contributorSeries: [],
      },
    ])

    const scopes = releaseReadScopes(ability)
    expect(scopes).toHaveLength(2)
    expect(scopes).toContainEqual({ teamId: 'team-1', serieId: undefined })
    expect(scopes).toContainEqual({ teamId: 'team-1', serieId: 'serie-2' })
  })
})
