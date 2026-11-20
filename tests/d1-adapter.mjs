export class D1Adapter {
  constructor(db) {
    this.db = db;
  }
  withSession() {
    return this;
  }
  prepare(sql) {
    return new D1Statement(this.db, sql);
  }
  async batch(statements) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const out = [];
      for (const s of statements) out.push(await s.run());
      this.db.exec("COMMIT");
      return out;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
}
class D1Statement {
  constructor(db, sql, args = []) {
    this.db = db;
    this.sql = sql;
    this.args = args.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value);
  }
  bind(...args) {
    return new D1Statement(this.db, this.sql, args);
  }
  async first() {
    return this.db.prepare(this.sql).get(...this.args) || null;
  }
  async all() {
    return {
      results: this.db.prepare(this.sql).all(...this.args),
      success: true,
    };
  }
  async run() {
    const r = this.db.prepare(this.sql).run(...this.args);
    return {
      success: true,
      meta: {
        changes: Number(r.changes),
        last_row_id: Number(r.lastInsertRowid),
      },
    };
  }
}
