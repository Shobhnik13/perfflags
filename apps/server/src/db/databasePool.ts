import pg from 'pg';

import {environment} from '../config/environment.js';

export const databasePool = new pg.Pool({connectionString: environment.DATABASE_URL});
