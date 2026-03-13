import db from './connection.js';
import { up } from './migrations/001_initial_schema.js';

console.log('Running migrations...');
up(db);
console.log('Migrations complete.');
