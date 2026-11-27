import { run } from '../db/index.js';
import type { AuthUser } from './auth.js';

export function audit(user: AuthUser | undefined, entityType: string, entityId: string | number | null, action: string, before?: unknown, after?: unknown) {
  run(
    'INSERT INTO audit_logs (user_id, entity_type, entity_id, action, before_json, after_json) VALUES (?, ?, ?, ?, ?, ?)',
    user?.id ?? null,
    entityType,
    entityId === null ? null : String(entityId),
    action,
    before === undefined ? null : JSON.stringify(before),
    after === undefined ? null : JSON.stringify(after),
  );
}
