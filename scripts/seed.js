// Adds the posts from server/siasPosts.js to the database named by DATABASE_URL.
// Safe to run repeatedly, but posts that an admin deleted come back; hide those instead.
import { seedPosts } from '../server/posts.js';

console.log(`${await seedPosts()} posts added.`);
