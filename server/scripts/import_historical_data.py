#!/usr/bin/env python3
"""
Import 30 years of NFL historical data (1995-2024) into the fantasy football SQLite database.
Uses nfl_data_py (nflverse) for comprehensive player and team statistics.
"""

import sqlite3
import os
import sys
import nfl_data_py as nfl
import pandas as pd
import numpy as np

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'fantasy.db')
SEASONS = list(range(1995, 2025))  # 1995 through 2024

def get_db():
    db = sqlite3.connect(DB_PATH)
    db.execute("PRAGMA journal_mode = WAL")
    db.execute("PRAGMA foreign_keys = ON")
    return db

def safe_int(val, default=0):
    if pd.isna(val):
        return default
    return int(val)

def safe_float(val, default=0.0):
    if pd.isna(val):
        return default
    return float(val)

def calculate_fantasy_points(row):
    """Calculate standard, half-PPR, and PPR fantasy points from stats."""
    pts = 0.0
    pts += safe_float(row.get('passing_yards', 0)) * 0.04
    pts += safe_float(row.get('passing_tds', 0)) * 4
    pts += safe_float(row.get('interceptions', 0)) * -1
    pts += safe_float(row.get('rushing_yards', 0)) * 0.1
    pts += safe_float(row.get('rushing_tds', 0)) * 6
    pts += safe_float(row.get('receiving_yards', 0)) * 0.1
    pts += safe_float(row.get('receiving_tds', 0)) * 6
    fumbles = safe_float(row.get('rushing_fumbles_lost', 0)) + safe_float(row.get('receiving_fumbles_lost', 0)) + safe_float(row.get('sack_fumbles_lost', 0))
    pts += fumbles * -2
    pts += safe_float(row.get('passing_2pt_conversions', 0)) * 2
    pts += safe_float(row.get('rushing_2pt_conversions', 0)) * 2
    pts += safe_float(row.get('receiving_2pt_conversions', 0)) * 2

    receptions = safe_float(row.get('receptions', 0))
    standard = pts
    half_ppr = pts + receptions * 0.5
    ppr = pts + receptions * 1.0
    return round(standard, 2), round(half_ppr, 2), round(ppr, 2)


def import_players(db):
    """Import all NFL players from nflverse."""
    print("Importing players...")
    players = nfl.import_players()

    # Get team abbreviation -> id mapping
    teams = {row[0]: row[1] for row in db.execute("SELECT abbreviation, id FROM nfl_teams").fetchall()}

    # Handle team abbreviation differences
    team_alias = {
        'OAK': 'LV', 'STL': 'LAR', 'SD': 'LAC', 'WAS': 'WAS',
        'LA': 'LAR', 'WSH': 'WAS',
    }

    count = 0
    cursor = db.cursor()
    for _, p in players.iterrows():
        pos = str(p.get('position', '')).strip()
        if not pos or pos == 'nan':
            pos = str(p.get('position_group', 'UNK')).strip()
        if pos in ('nan', '', 'None'):
            pos = 'UNK'

        team_abbr = str(p.get('team_abbr', '')).strip()
        team_abbr = team_alias.get(team_abbr, team_abbr)
        team_id = teams.get(team_abbr)

        name = str(p.get('display_name', '')).strip()
        if not name or name == 'nan':
            continue

        espn_id = str(p.get('espn_id', '')).strip()
        if espn_id == 'nan':
            espn_id = None
        gsis_id = str(p.get('gsis_id', '')).strip()
        if gsis_id == 'nan':
            gsis_id = None

        headshot = str(p.get('headshot', '')).strip()
        if headshot == 'nan':
            headshot = None

        status = str(p.get('status', 'RET')).strip().lower()
        if status == 'nan':
            status = 'retired'
        elif status == 'act':
            status = 'active'
        elif status == 'ret':
            status = 'retired'

        try:
            cursor.execute("""
                INSERT OR IGNORE INTO nfl_players (external_id, espn_id, full_name, position, nfl_team_id, status, headshot_url)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (gsis_id, espn_id, name, pos, team_id, status, headshot))
            count += 1
        except Exception as e:
            pass

    db.commit()
    print(f"  Imported {count} players")
    return count


def import_seasonal_stats(db):
    """Import seasonal player stats for all seasons."""
    print(f"Importing seasonal stats for {SEASONS[0]}-{SEASONS[-1]}...")

    # Build player name -> id mapping
    player_map = {}
    for row in db.execute("SELECT id, full_name, espn_id, external_id FROM nfl_players").fetchall():
        player_map[row[1]] = row[0]  # name -> id
        if row[2]:
            player_map[f"espn_{row[2]}"] = row[0]
        if row[3]:
            player_map[f"gsis_{row[3]}"] = row[0]

    # Import player ID mapping from nflverse
    print("  Loading player ID mappings...")
    try:
        id_map_df = nfl.import_ids()
        for _, r in id_map_df.iterrows():
            gsis = str(r.get('gsis_id', '')).strip()
            name = str(r.get('name', '')).strip()
            if gsis and gsis != 'nan':
                player_map[f"gsis_{gsis}"] = player_map.get(name, player_map.get(f"gsis_{gsis}"))
    except:
        pass

    total_stats = 0

    # Process in chunks to manage memory
    chunk_size = 5
    for i in range(0, len(SEASONS), chunk_size):
        chunk_seasons = SEASONS[i:i+chunk_size]
        print(f"  Fetching stats for {chunk_seasons[0]}-{chunk_seasons[-1]}...")

        try:
            seasonal = nfl.import_seasonal_data(chunk_seasons)
        except Exception as e:
            print(f"  Warning: Could not fetch seasonal data for {chunk_seasons}: {e}")
            continue

        # Need player info to map IDs to names
        try:
            roster_seasons = [s for s in chunk_seasons]
            rosters = nfl.import_seasonal_rosters(roster_seasons)
            # Build player_id -> (name, player_db_id) mapping
            pid_map = {}
            for _, r in rosters.iterrows():
                pid = str(r.get('player_id', '')).strip()
                name = str(r.get('player_name', '')).strip()
                if pid and pid != 'nan' and name and name != 'nan':
                    db_id = player_map.get(name) or player_map.get(f"gsis_{pid}")
                    if db_id:
                        pid_map[pid] = db_id
        except:
            pid_map = {}

        cursor = db.cursor()
        for _, row in seasonal.iterrows():
            pid = str(row.get('player_id', '')).strip()
            season = safe_int(row.get('season'))
            season_type = str(row.get('season_type', 'REG')).strip()
            if season_type != 'REG':
                continue

            player_db_id = pid_map.get(pid)
            if not player_db_id:
                continue

            std, half, ppr = calculate_fantasy_points(row)

            try:
                cursor.execute("""
                    INSERT OR REPLACE INTO nfl_player_season_stats
                    (nfl_player_id, season, games_played, pass_yards, pass_tds, interceptions,
                     pass_attempts, pass_completions, rush_yards, rush_tds, rush_attempts,
                     receptions, rec_yards, rec_tds, targets, fumbles_lost, two_pt_conversions,
                     fantasy_pts_standard, fantasy_pts_half_ppr, fantasy_pts_ppr)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    player_db_id, season,
                    safe_int(row.get('games')),
                    safe_int(row.get('passing_yards')),
                    safe_int(row.get('passing_tds')),
                    safe_int(row.get('interceptions')),
                    safe_int(row.get('attempts')),
                    safe_int(row.get('completions')),
                    safe_int(row.get('rushing_yards')),
                    safe_int(row.get('rushing_tds')),
                    safe_int(row.get('carries')),
                    safe_int(row.get('receptions')),
                    safe_int(row.get('receiving_yards')),
                    safe_int(row.get('receiving_tds')),
                    safe_int(row.get('targets')),
                    safe_int(row.get('rushing_fumbles_lost', 0)) + safe_int(row.get('receiving_fumbles_lost', 0)),
                    safe_int(row.get('passing_2pt_conversions', 0)) + safe_int(row.get('rushing_2pt_conversions', 0)) + safe_int(row.get('receiving_2pt_conversions', 0)),
                    std, half, ppr
                ))
                total_stats += 1
            except Exception as e:
                pass

        db.commit()

    print(f"  Imported {total_stats} season stat rows")
    return total_stats


def import_weekly_stats(db):
    """Import weekly player stats for all seasons."""
    print(f"Importing weekly stats for {SEASONS[0]}-{SEASONS[-1]}...")

    # Build player mapping
    player_map = {}
    for row in db.execute("SELECT id, full_name FROM nfl_players").fetchall():
        player_map[row[1]] = row[0]

    teams = {row[0]: row[1] for row in db.execute("SELECT abbreviation, id FROM nfl_teams").fetchall()}
    team_alias = {'OAK': 'LV', 'STL': 'LAR', 'SD': 'LAC', 'LA': 'LAR', 'WSH': 'WAS'}

    total = 0

    # Process in chunks
    chunk_size = 3
    for i in range(0, len(SEASONS), chunk_size):
        chunk = SEASONS[i:i+chunk_size]
        print(f"  Fetching weekly data for {chunk[0]}-{chunk[-1]}...")

        try:
            weekly = nfl.import_weekly_data(chunk)
        except Exception as e:
            print(f"  Warning: Could not fetch weekly data for {chunk}: {e}")
            continue

        # Build pid -> db_id mapping from rosters
        try:
            rosters = nfl.import_seasonal_rosters(chunk)
            pid_name = {}
            for _, r in rosters.iterrows():
                pid = str(r.get('player_id', '')).strip()
                name = str(r.get('player_name', '')).strip()
                if pid != 'nan' and name != 'nan':
                    pid_name[pid] = name
        except:
            pid_name = {}

        cursor = db.cursor()
        for _, row in weekly.iterrows():
            pid = str(row.get('player_id', '')).strip()
            player_name = str(row.get('player_display_name', '')).strip()
            if player_name == 'nan':
                player_name = pid_name.get(pid, '')

            player_db_id = player_map.get(player_name)
            if not player_db_id:
                continue

            season = safe_int(row.get('season'))
            week = safe_int(row.get('week'))
            season_type = str(row.get('season_type', 'REG')).strip()
            if season_type != 'REG' or week < 1:
                continue

            opp = str(row.get('opponent_team', '')).strip()
            opp = team_alias.get(opp, opp)
            opp_id = teams.get(opp)

            std, half, ppr = calculate_fantasy_points(row)

            try:
                cursor.execute("""
                    INSERT OR REPLACE INTO nfl_player_weekly_stats
                    (nfl_player_id, season, week, opponent_team_id,
                     pass_yards, pass_tds, interceptions, rush_yards, rush_tds,
                     receptions, rec_yards, rec_tds, targets, fumbles_lost,
                     fantasy_pts_standard, fantasy_pts_half_ppr, fantasy_pts_ppr)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    player_db_id, season, week, opp_id,
                    safe_int(row.get('passing_yards')),
                    safe_int(row.get('passing_tds')),
                    safe_int(row.get('interceptions')),
                    safe_int(row.get('rushing_yards')),
                    safe_int(row.get('rushing_tds')),
                    safe_int(row.get('receptions')),
                    safe_int(row.get('receiving_yards')),
                    safe_int(row.get('receiving_tds')),
                    safe_int(row.get('targets')),
                    safe_int(row.get('rushing_fumbles_lost', 0)) + safe_int(row.get('receiving_fumbles_lost', 0)),
                    std, half, ppr
                ))
                total += 1
            except:
                pass

        db.commit()

    print(f"  Imported {total} weekly stat rows")
    return total


def import_team_season_stats(db):
    """Import team season records from schedule data."""
    print(f"Importing team season stats for {SEASONS[0]}-{SEASONS[-1]}...")

    teams = {row[0]: row[1] for row in db.execute("SELECT abbreviation, id FROM nfl_teams").fetchall()}
    team_alias = {'OAK': 'LV', 'STL': 'LAR', 'SD': 'LAC', 'LA': 'LAR', 'WSH': 'WAS'}

    total = 0

    print("  Fetching schedules...")
    try:
        schedules = nfl.import_schedules(SEASONS)
    except Exception as e:
        print(f"  Error fetching schedules: {e}")
        return 0

    # Only regular season
    reg = schedules[schedules['game_type'] == 'REG'].copy()

    # Calculate team records per season
    team_seasons = {}  # (team_abbr, season) -> stats dict

    for _, game in reg.iterrows():
        season = safe_int(game.get('season'))
        home = str(game.get('home_team', '')).strip()
        away = str(game.get('away_team', '')).strip()
        home_score = safe_int(game.get('home_score'))
        away_score = safe_int(game.get('away_score'))

        if home_score == 0 and away_score == 0:
            continue  # game not played yet

        for team_abbr, is_home in [(home, True), (away, False)]:
            canonical = team_alias.get(team_abbr, team_abbr)
            key = (canonical, season)
            if key not in team_seasons:
                team_seasons[key] = {'wins': 0, 'losses': 0, 'ties': 0, 'pf': 0, 'pa': 0}

            my_score = home_score if is_home else away_score
            opp_score = away_score if is_home else home_score

            team_seasons[key]['pf'] += my_score
            team_seasons[key]['pa'] += opp_score

            if my_score > opp_score:
                team_seasons[key]['wins'] += 1
            elif my_score < opp_score:
                team_seasons[key]['losses'] += 1
            else:
                team_seasons[key]['ties'] += 1

    # Check for playoff results
    playoffs = schedules[schedules['game_type'] != 'REG'].copy()
    playoff_teams = {}  # (team_abbr, season) -> best result

    game_type_rank = {'WC': 'wildcard', 'DIV': 'divisional', 'CON': 'conference', 'SB': 'superbowl_loss'}

    for _, game in playoffs.iterrows():
        season = safe_int(game.get('season'))
        game_type = str(game.get('game_type', '')).strip()
        home = team_alias.get(str(game.get('home_team', '')).strip(), str(game.get('home_team', '')).strip())
        away = team_alias.get(str(game.get('away_team', '')).strip(), str(game.get('away_team', '')).strip())
        home_score = safe_int(game.get('home_score'))
        away_score = safe_int(game.get('away_score'))

        result = game_type_rank.get(game_type, game_type.lower())

        for team_abbr in [home, away]:
            key = (team_abbr, season)
            current = playoff_teams.get(key, 'none')
            rank_order = ['none', 'wildcard', 'divisional', 'conference', 'superbowl_loss', 'champion']
            if result in rank_order and rank_order.index(result) > rank_order.index(current):
                playoff_teams[key] = result

        # Determine SB winner
        if game_type == 'SB' and home_score != 0:
            winner = home if home_score > away_score else away
            playoff_teams[(winner, season)] = 'champion'

    cursor = db.cursor()
    for (team_abbr, season), stats in team_seasons.items():
        team_id = teams.get(team_abbr)
        if not team_id:
            continue

        playoff_result = playoff_teams.get((team_abbr, season), 'none')

        try:
            cursor.execute("""
                INSERT OR REPLACE INTO nfl_team_season_stats
                (nfl_team_id, season, wins, losses, ties, points_for, points_against, playoff_result)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (team_id, season, stats['wins'], stats['losses'], stats['ties'],
                  stats['pf'], stats['pa'], playoff_result))
            total += 1
        except:
            pass

    db.commit()
    print(f"  Imported {total} team-season records")
    return total


def main():
    print(f"=" * 60)
    print(f"NFL Historical Data Import (1995-2024)")
    print(f"Database: {DB_PATH}")
    print(f"=" * 60)

    if not os.path.exists(DB_PATH):
        print(f"ERROR: Database not found at {DB_PATH}")
        print("Run the server first to create and migrate the database.")
        sys.exit(1)

    db = get_db()

    # 1. Import players
    player_count = import_players(db)

    # 2. Import team season stats (records, playoff results)
    team_count = import_team_season_stats(db)

    # 3. Import player seasonal stats
    seasonal_count = import_seasonal_stats(db)

    # 4. Import weekly stats
    weekly_count = import_weekly_stats(db)

    print()
    print(f"=" * 60)
    print(f"IMPORT COMPLETE")
    print(f"  Players:       {player_count}")
    print(f"  Team Seasons:  {team_count}")
    print(f"  Season Stats:  {seasonal_count}")
    print(f"  Weekly Stats:  {weekly_count}")
    print(f"=" * 60)

    # Record import job
    db.execute("""
        INSERT INTO import_jobs (source, status, rows_imported, completed_at)
        VALUES ('historical_import', 'complete', ?, datetime('now'))
    """, (player_count + team_count + seasonal_count + weekly_count,))
    db.commit()
    db.close()


if __name__ == '__main__':
    main()
