export type LeaguePickRow = { user_id: string; game_id: string; picked_team_id: string }

// Supabase caps a select at 1,000 rows, and a league passes that mid-season
// (7 members × 17 weeks of games). Read every pick in pages, ordered by the
// table's unique key so pages never overlap or skip a row.
const PAGE_SIZE = 1000

export async function fetchLeaguePicks(
  client: ReturnType<typeof useSupabaseClient>,
  leagueId: string,
): Promise<LeaguePickRow[]> {
  const rows: LeaguePickRow[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('picks')
      .select('user_id, game_id, picked_team_id')
      .eq('league_id', leagueId)
      .order('user_id')
      .order('game_id')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(error.message)
    const page = (data ?? []) as LeaguePickRow[]
    rows.push(...page)
    if (page.length < PAGE_SIZE) return rows
  }
}
