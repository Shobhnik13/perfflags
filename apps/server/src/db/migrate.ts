import {readFile} from 'node:fs/promises';

import {databasePool} from './databasePool.js';

const schemaSql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');

try {
  await databasePool.query(schemaSql);
  console.log('Database schema is up to date');
} finally {
  await databasePool.end();
}
