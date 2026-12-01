const databases = new Map();

const createInMemoryDatabase = (name = 'strideai.db') => {
  const tables = new Map();
  let lastInsertId = 0;

  const normalizeTableName = (raw) => String(raw || '').replace(/["`[\]]/g, '').trim();

  const splitTopLevelComma = (str) => {
    const parts = [];
    let current = '';
    let depth = 0;
    let inQuote = false;
    let quoteChar = '';
    for (let i = 0; i < str.length; i += 1) {
      const ch = str[i];
      if (inQuote) {
        current += ch;
        if (ch === quoteChar && str[i - 1] !== '\\') {
          inQuote = false;
        }
      } else if (ch === "'" || ch === '"') {
        inQuote = true;
        quoteChar = ch;
        current += ch;
      } else if (ch === '(') {
        depth += 1;
        current += ch;
      } else if (ch === ')') {
        depth -= 1;
        current += ch;
      } else if (ch === ',' && depth === 0) {
        parts.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.trim()) {
      parts.push(current.trim());
    }
    return parts;
  };

  const parseValueToken = (token, params, paramCursor) => {
    const trimmed = token.trim();
    if (trimmed === '?') {
      const val = params[paramCursor.index];
      paramCursor.index += 1;
      return val;
    }
    if (/^null$/i.test(trimmed)) return null;
    if (/^true$/i.test(trimmed)) return 1;
    if (/^false$/i.test(trimmed)) return 0;
    if (
      (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('"') && trimmed.endsWith('"'))
    ) {
      return trimmed.slice(1, -1);
    }
    const num = Number(trimmed);
    if (!Number.isNaN(num) && trimmed !== '') {
      return num;
    }
    return trimmed;
  };

  const matchesWhere = (row, whereClause, params, paramCursor) => {
    if (!whereClause) return true;
    const conditions = whereClause.split(/\s+AND\s+/i);
    return conditions.every((cond) => {
      const eqMatch = cond.match(/^\s*([a-zA-Z0-9_."`]+)\s*=\s*(.+)\s*$/);
      if (eqMatch) {
        const col = normalizeTableName(eqMatch[1]);
        const val = parseValueToken(eqMatch[2], params, paramCursor);
        return row[col] === val;
      }
      const likeMatch = cond.match(/^\s*([a-zA-Z0-9_."`]+)\s+LIKE\s+(.+)\s*$/i);
      if (likeMatch) {
        const col = normalizeTableName(likeMatch[1]);
        const pattern = String(parseValueToken(likeMatch[2], params, paramCursor) || '')
          .replace(/%/g, '.*')
          .replace(/_/g, '.');
        return new RegExp(`^${pattern}$`, 'i').test(String(row[col] || ''));
      }
      return true;
    });
  };

  const executeStatement = (sql, params = []) => {
    const cleaned = String(sql || '').trim().replace(/;+$/, '');
    if (!cleaned) {
      return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
    }

    const paramCursor = { index: 0 };

    // CREATE TABLE
    const createMatch = cleaned.match(
      /^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_."`]+)\s*\(([\s\S]+)\)$/i
    );
    if (createMatch) {
      const tableName = normalizeTableName(createMatch[1]);
      if (!tables.has(tableName)) {
        const colDefs = splitTopLevelComma(createMatch[2]);
        const columns = [];
        let primaryKey = null;
        colDefs.forEach((def) => {
          if (/^(PRIMARY\s+KEY|FOREIGN\s+KEY|UNIQUE|CONSTRAINT|CHECK)/i.test(def)) {
            return;
          }
          const colName = normalizeTableName(def.split(/\s+/)[0]);
          columns.push(colName);
          if (/PRIMARY\s+KEY/i.test(def)) {
            primaryKey = colName;
          }
        });
        tables.set(tableName, { columns, primaryKey, rows: [] });
      }
      return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
    }

    // CREATE INDEX / PRAGMA / BEGIN / COMMIT / ROLLBACK
    if (/^(CREATE\s+(?:UNIQUE\s+)?INDEX|PRAGMA|BEGIN|COMMIT|ROLLBACK)/i.test(cleaned)) {
      return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
    }

    // DROP TABLE
    const dropMatch = cleaned.match(
      /^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?([a-zA-Z0-9_."`]+)$/i
    );
    if (dropMatch) {
      tables.delete(normalizeTableName(dropMatch[1]));
      return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
    }

    // INSERT
    const insertMatch = cleaned.match(
      /^INSERT\s+(?:OR\s+(REPLACE|IGNORE)\s+)?INTO\s+([a-zA-Z0-9_."`]+)\s*(?:\(([^)]+)\))?\s*VALUES\s*\(([\s\S]+)\)$/i
    );
    if (insertMatch) {
      const mode = insertMatch[1] ? insertMatch[1].toUpperCase() : null;
      const tableName = normalizeTableName(insertMatch[2]);
      if (!tables.has(tableName)) {
        tables.set(tableName, { columns: [], primaryKey: null, rows: [] });
      }
      const table = tables.get(tableName);
      const colNames = insertMatch[3]
        ? splitTopLevelComma(insertMatch[3]).map(normalizeTableName)
        : table.columns;
      const valueTokens = splitTopLevelComma(insertMatch[4]);
      const row = {};
      colNames.forEach((col, idx) => {
        row[col] =
          idx < valueTokens.length
            ? parseValueToken(valueTokens[idx], params, paramCursor)
            : null;
      });
      if (table.primaryKey && (row[table.primaryKey] === undefined || row[table.primaryKey] === null)) {
        lastInsertId += 1;
        row[table.primaryKey] = lastInsertId;
      } else {
        lastInsertId += 1;
      }

      if (table.primaryKey && row[table.primaryKey] !== undefined) {
        const existingIdx = table.rows.findIndex(
          (r) => r[table.primaryKey] === row[table.primaryKey]
        );
        if (existingIdx !== -1) {
          if (mode === 'REPLACE') {
            table.rows[existingIdx] = row;
            return { changes: 1, lastInsertRowId: lastInsertId, rows: [] };
          }
          if (mode === 'IGNORE') {
            return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
          }
          throw new Error(`UNIQUE constraint failed: ${tableName}.${table.primaryKey}`);
        }
      }

      table.rows.push(row);
      return { changes: 1, lastInsertRowId: lastInsertId, rows: [] };
    }

    // UPDATE
    const updateMatch = cleaned.match(
      /^UPDATE\s+([a-zA-Z0-9_."`]+)\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+))?$/i
    );
    if (updateMatch) {
      const tableName = normalizeTableName(updateMatch[1]);
      const table = tables.get(tableName);
      if (!table) return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };

      const assignments = splitTopLevelComma(updateMatch[2]).map((part) => {
        const eqIdx = part.indexOf('=');
        const col = normalizeTableName(part.slice(0, eqIdx));
        const val = parseValueToken(part.slice(eqIdx + 1), params, paramCursor);
        return { col, val };
      });

      const baseCursor = paramCursor.index;
      let changes = 0;
      table.rows.forEach((row) => {
        const rowCursor = { index: baseCursor };
        if (matchesWhere(row, updateMatch[3], params, rowCursor)) {
          assignments.forEach(({ col, val }) => {
            row[col] = val;
          });
          changes += 1;
        }
      });
      return { changes, lastInsertRowId: lastInsertId, rows: [] };
    }

    // DELETE
    const deleteMatch = cleaned.match(
      /^DELETE\s+FROM\s+([a-zA-Z0-9_."`]+)(?:\s+WHERE\s+([\s\S]+))?$/i
    );
    if (deleteMatch) {
      const tableName = normalizeTableName(deleteMatch[1]);
      const table = tables.get(tableName);
      if (!table) return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };

      if (!deleteMatch[2]) {
        const changes = table.rows.length;
        table.rows = [];
        return { changes, lastInsertRowId: lastInsertId, rows: [] };
      }

      const beforeCount = table.rows.length;
      const baseCursor = paramCursor.index;
      table.rows = table.rows.filter((row) => {
        const rowCursor = { index: baseCursor };
        return !matchesWhere(row, deleteMatch[2], params, rowCursor);
      });
      return {
        changes: beforeCount - table.rows.length,
        lastInsertRowId: lastInsertId,
        rows: [],
      };
    }

    // SELECT
    const selectMatch = cleaned.match(
      /^SELECT\s+([\s\S]+?)\s+FROM\s+([a-zA-Z0-9_."`]+)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([\s\S]+?))?(?:\s+LIMIT\s+(\d+|\?))?(?:\s+OFFSET\s+(\d+|\?))?$/i
    );
    if (selectMatch) {
      const selectCols = selectMatch[1].trim();
      const tableName = normalizeTableName(selectMatch[2]);
      const table = tables.get(tableName);
      if (!table) return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };

      const baseCursor = paramCursor.index;
      let matchedRows = table.rows.filter((row) => {
        const rowCursor = { index: baseCursor };
        return matchesWhere(row, selectMatch[3], params, rowCursor);
      });

      if (selectMatch[4]) {
        const orderParts = splitTopLevelComma(selectMatch[4]).map((part) => {
          const tokens = part.trim().split(/\s+/);
          return {
            col: normalizeTableName(tokens[0]),
            dir: tokens[1] && tokens[1].toUpperCase() === 'DESC' ? -1 : 1,
          };
        });
        matchedRows = [...matchedRows].sort((a, b) => {
          for (const { col, dir } of orderParts) {
            if (a[col] === b[col]) continue;
            if (a[col] === null || a[col] === undefined) return 1;
            if (b[col] === null || b[col] === undefined) return -1;
            return a[col] > b[col] ? dir : -dir;
          }
          return 0;
        });
      }

      if (selectMatch[6]) {
        const offset =
          selectMatch[6] === '?' ? Number(params[params.length - 1]) : Number(selectMatch[6]);
        matchedRows = matchedRows.slice(offset);
      }
      if (selectMatch[5]) {
        const limit =
          selectMatch[5] === '?' ? Number(params[params.length - 1]) : Number(selectMatch[5]);
        matchedRows = matchedRows.slice(0, limit);
      }

      if (/^COUNT\(\*\)/i.test(selectCols)) {
        const aliasMatch = selectCols.match(/AS\s+([a-zA-Z0-9_]+)/i);
        const key = aliasMatch ? aliasMatch[1] : 'count';
        return {
          changes: 0,
          lastInsertRowId: lastInsertId,
          rows: [{ [key]: matchedRows.length }],
        };
      }

      if (selectCols === '*') {
        return {
          changes: 0,
          lastInsertRowId: lastInsertId,
          rows: matchedRows.map((r) => ({ ...r })),
        };
      }

      const requestedCols = splitTopLevelComma(selectCols).map((c) => {
        const aliasMatch = c.match(/^([a-zA-Z0-9_."`]+)\s+AS\s+([a-zA-Z0-9_]+)$/i);
        if (aliasMatch) {
          return { src: normalizeTableName(aliasMatch[1]), dest: aliasMatch[2] };
        }
        const name = normalizeTableName(c);
        return { src: name, dest: name };
      });

      const projected = matchedRows.map((row) => {
        const out = {};
        requestedCols.forEach(({ src, dest }) => {
          out[dest] = row[src];
        });
        return out;
      });

      return { changes: 0, lastInsertRowId: lastInsertId, rows: projected };
    }

    return { changes: 0, lastInsertRowId: lastInsertId, rows: [] };
  };

  const normalizeParams = (args) => {
    if (args.length === 0) return [];
    if (args.length === 1 && Array.isArray(args[0])) return args[0];
    return args;
  };

  const db = {
    databaseName: name,
    execSync: jest.fn((sql) => {
      const statements = String(sql || '')
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
      statements.forEach((stmt) => executeStatement(stmt, []));
    }),
    execAsync: jest.fn(async (sql) => {
      db.execSync(sql);
    }),
    runSync: jest.fn((sql, ...args) => {
      const result = executeStatement(sql, normalizeParams(args));
      return {
        changes: result.changes,
        lastInsertRowId: result.lastInsertRowId,
      };
    }),
    runAsync: jest.fn(async (sql, ...args) => db.runSync(sql, ...args)),
    getFirstSync: jest.fn((sql, ...args) => {
      const result = executeStatement(sql, normalizeParams(args));
      return result.rows[0] || null;
    }),
    getFirstAsync: jest.fn(async (sql, ...args) => db.getFirstSync(sql, ...args)),
    getAllSync: jest.fn((sql, ...args) => {
      const result = executeStatement(sql, normalizeParams(args));
      return result.rows;
    }),
    getAllAsync: jest.fn(async (sql, ...args) => db.getAllSync(sql, ...args)),
    withTransactionSync: jest.fn((fn) => fn()),
    withTransactionAsync: jest.fn(async (fn) => fn()),
    withExclusiveTransactionAsync: jest.fn(async (fn) => fn(db)),
    prepareSync: jest.fn((sql) => ({
      executeSync: (params = []) => {
        const result = executeStatement(sql, Array.isArray(params) ? params : [params]);
        return {
          changes: result.changes,
          lastInsertRowId: result.lastInsertRowId,
          getAllSync: () => result.rows,
          getFirstSync: () => result.rows[0] || null,
        };
      },
      finalizeSync: jest.fn(),
    })),
    prepareAsync: jest.fn(async (sql) => ({
      executeAsync: async (params = []) => {
        const result = executeStatement(sql, Array.isArray(params) ? params : [params]);
        return {
          changes: result.changes,
          lastInsertRowId: result.lastInsertRowId,
          getAllAsync: async () => result.rows,
          getFirstAsync: async () => result.rows[0] || null,
        };
      },
      finalizeAsync: async () => {},
    })),
    closeSync: jest.fn(),
    closeAsync: jest.fn(async () => {}),
    __reset: () => {
      tables.clear();
      lastInsertId = 0;
    },
    __getTables: () => tables,
  };

  return db;
};

const openDatabaseSync = jest.fn((name = 'strideai.db') => {
  if (!databases.has(name)) {
    databases.set(name, createInMemoryDatabase(name));
  }
  return databases.get(name);
});

const openDatabaseAsync = jest.fn(async (name = 'strideai.db') => openDatabaseSync(name));

const deleteDatabaseSync = jest.fn((name = 'strideai.db') => {
  databases.delete(name);
});

const deleteDatabaseAsync = jest.fn(async (name = 'strideai.db') => {
  databases.delete(name);
});

const __resetMockSQLite = () => {
  databases.forEach((db) => db.__reset());
  databases.clear();
};

module.exports = {
  __esModule: true,
  openDatabaseSync,
  openDatabaseAsync,
  openDatabase: openDatabaseSync,
  deleteDatabaseSync,
  deleteDatabaseAsync,
  __resetMockSQLite,
};
