import db from './connection.js';
import { NFL_TEAMS, PLATFORMS } from 'shared';

console.log('Seeding database...');

const insertTeam = db.prepare(
  'INSERT OR IGNORE INTO nfl_teams (abbreviation, name, city, conference, division) VALUES (?, ?, ?, ?, ?)'
);

const insertPlatform = db.prepare(
  'INSERT OR IGNORE INTO fantasy_platforms (name) VALUES (?)'
);

const seedAll = db.transaction(() => {
  for (const team of NFL_TEAMS) {
    insertTeam.run(team.abbreviation, team.name, team.city, team.conference, team.division);
  }
  for (const platform of PLATFORMS) {
    insertPlatform.run(platform);
  }
});

seedAll();
console.log(`Seeded ${NFL_TEAMS.length} NFL teams and ${PLATFORMS.length} platforms.`);
