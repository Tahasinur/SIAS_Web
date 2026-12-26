// Creates the tables in the database named by DATABASE_URL. Safe to run repeatedly.
import { migrate } from '../server/db.js';

await migrate();
console.log('Database is up to date.');
