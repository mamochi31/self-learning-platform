import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Prisma } from '@repo/database';

const PASSWORD_HASH_FIELD = 'passwordHash';
const PASSWORD_HASH_TYPE_TOKEN = 'String?';
const PLAINTEXT_PASSWORD_FIELD = 'password';
const USER_MODEL_NAME = 'User';
const SCHEMA_PRISMA_FILE_NAME = 'schema.prisma';
const MIGRATION_SQL_FILE_NAME = 'migration.sql';
const PRISMA_DIR = resolve(__dirname, '../../../../packages/database/prisma');
const SCHEMA_PRISMA_PATH = join(PRISMA_DIR, SCHEMA_PRISMA_FILE_NAME);
const MIGRATIONS_DIR = join(PRISMA_DIR, 'migrations');
const FORBIDDEN_SQL_STRING_LITERALS = [PLAINTEXT_PASSWORD_FIELD] as const;
const ADD_PASSWORD_HASH_COLUMN = `ADD COLUMN "${PASSWORD_HASH_FIELD}"`;

function extractModelBlock(schema: string, modelName: string): string {
  const header = `model ${modelName}`;
  const headerIndex = schema.indexOf(header);
  if (headerIndex < 0) {
    throw new Error(`Prisma schema is missing ${header}`);
  }

  const openBrace = schema.indexOf('{', headerIndex);
  if (openBrace < 0) {
    throw new Error(`${header} has no opening brace`);
  }

  let depth = 0;
  for (let index = openBrace; index < schema.length; index += 1) {
    const character = schema[index];
    if (character === '{') {
      depth += 1;
    }
    if (character === '}') {
      depth -= 1;
      if (depth === 0) {
        return schema.slice(headerIndex, index + 1);
      }
    }
  }

  throw new Error(`${header} is unclosed`);
}

function extractFieldNames(modelBlock: string): string[] {
  const bodyStart = modelBlock.indexOf('{');
  const bodyEnd = modelBlock.lastIndexOf('}');
  if (bodyStart < 0 || bodyEnd < 0) {
    throw new Error('User model block is missing braces');
  }

  const names: string[] = [];
  const body = modelBlock.slice(bodyStart + 1, bodyEnd);
  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('//') || trimmed.startsWith('@@')) {
      continue;
    }
    const match = /^([A-Za-z_][A-Za-z0-9_]*)\s+/.exec(trimmed);
    if (match) {
      names.push(match[1]);
    }
  }
  return names;
}

function extractFieldTypeToken(modelBlock: string, fieldName: string): string {
  const bodyStart = modelBlock.indexOf('{');
  const bodyEnd = modelBlock.lastIndexOf('}');
  if (bodyStart < 0 || bodyEnd < 0) {
    throw new Error('User model block is missing braces');
  }

  const typeTokenPattern = new RegExp(
    `^${fieldName}\\s+([A-Za-z_][A-Za-z0-9_]*\\??)(?:\\s|$)`,
  );
  const body = modelBlock.slice(bodyStart + 1, bodyEnd);
  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('//') || trimmed.startsWith('@@')) {
      continue;
    }
    const match = typeTokenPattern.exec(trimmed);
    if (match) {
      return match[1];
    }
  }

  throw new Error(`User model is missing a type token for ${fieldName}`);
}

function stripSqlLineComments(sql: string): string {
  return sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
}

function splitSqlStatements(sql: string): string[] {
  return stripSqlLineComments(sql)
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function extractSqlStringLiterals(sql: string): string[] {
  const literals: string[] = [];
  let index = 0;
  while (index < sql.length) {
    if (sql[index] !== "'") {
      index += 1;
      continue;
    }

    let cursor = index + 1;
    let value = '';
    while (cursor < sql.length) {
      if (sql[cursor] === "'" && sql[cursor + 1] === "'") {
        value += "'";
        cursor += 2;
        continue;
      }
      if (sql[cursor] === "'") {
        literals.push(value);
        cursor += 1;
        break;
      }
      value += sql[cursor];
      cursor += 1;
    }
    index = cursor;
  }
  return literals;
}

function readMigrationSqlFiles(): { filePath: string; sql: string }[] {
  const entries = readdirSync(MIGRATIONS_DIR, { withFileTypes: true });
  const files: { filePath: string; sql: string }[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const filePath = join(MIGRATIONS_DIR, entry.name, MIGRATION_SQL_FILE_NAME);
    files.push({
      filePath,
      sql: readFileSync(filePath, 'utf8'),
    });
  }
  return files;
}

function normalizeSql(sql: string): string {
  return sql.replace(/\s+/g, ' ');
}

function isPasswordHashAddColumn(statement: string): boolean {
  const normalized = normalizeSql(statement);
  return (
    /^ALTER TABLE /i.test(normalized) &&
    normalized.includes(`"${USER_MODEL_NAME}"`) &&
    normalized.includes(ADD_PASSWORD_HASH_COLUMN)
  );
}

function isPasswordHashUpdate(statement: string): boolean {
  const normalized = normalizeSql(statement);
  return (
    /^UPDATE /i.test(normalized) &&
    normalized.includes(`"${PASSWORD_HASH_FIELD}"`)
  );
}

describe('User.passwordHash schema contract', () => {
  it('should include passwordHash on the User model when schema is read', () => {
    // Given: the Prisma schema file
    const schema = readFileSync(SCHEMA_PRISMA_PATH, 'utf8');

    // When: User model field names are extracted
    const fieldNames = extractFieldNames(extractModelBlock(schema, USER_MODEL_NAME));

    // Then: passwordHash is a declared field
    expect(fieldNames).toContain(PASSWORD_HASH_FIELD);
  });

  it('should not declare a plaintext password field on the User model', () => {
    // Given: the Prisma schema file
    const schema = readFileSync(SCHEMA_PRISMA_PATH, 'utf8');

    // When: User model field names are extracted as observation units
    const fieldNames = extractFieldNames(extractModelBlock(schema, USER_MODEL_NAME));

    // Then: no field is exactly named password
    expect(fieldNames).not.toContain(PLAINTEXT_PASSWORD_FIELD);
  });

  it('should add a nullable passwordHash column without dummy values', () => {
    // Given: all Prisma migration SQL files
    const migrations = readMigrationSqlFiles();

    // When: ADD COLUMN / UPDATE / string-literal statements are extracted
    const addColumnStatements = migrations.flatMap((migration) =>
      splitSqlStatements(migration.sql).filter(isPasswordHashAddColumn),
    );
    const updateStatements = migrations.flatMap((migration) =>
      splitSqlStatements(migration.sql).filter(isPasswordHashUpdate),
    );
    const passwordHashMigrationLiterals = migrations
      .filter((migration) =>
        splitSqlStatements(migration.sql).some(isPasswordHashAddColumn),
      )
      .flatMap((migration) => extractSqlStringLiterals(migration.sql));

    // Then: a nullable ADD COLUMN exists, with no dummy literals or UPDATE
    expect(addColumnStatements).toHaveLength(1);
    expect(normalizeSql(addColumnStatements[0])).not.toMatch(/NOT NULL/i);
    expect(normalizeSql(addColumnStatements[0])).not.toMatch(/\bDEFAULT\b/i);
    expect(updateStatements).toEqual([]);
    for (const literal of passwordHashMigrationLiterals) {
      expect(FORBIDDEN_SQL_STRING_LITERALS).not.toContain(literal);
    }
  });

  it('should type User.passwordHash as nullable after Prisma Client generate', () => {
    // Given: the Prisma schema file and generated Prisma Client scalar fields
    const schema = readFileSync(SCHEMA_PRISMA_PATH, 'utf8');
    const scalarFields = Prisma.UserScalarFieldEnum;

    // When: the User.passwordHash type token is extracted from the schema
    const passwordHashTypeToken = extractFieldTypeToken(
      extractModelBlock(schema, USER_MODEL_NAME),
      PASSWORD_HASH_FIELD,
    );

    // Then: the type token is exactly String? and the scalar field exists
    expect(passwordHashTypeToken).toBe(PASSWORD_HASH_TYPE_TOKEN);
    expect(scalarFields[PASSWORD_HASH_FIELD]).toBe(PASSWORD_HASH_FIELD);
  });
});
