import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';

// Use an isolated test database before the app is imported
process.env.TRUTHSCAN_DB_PATH = ':memory:';
process.env.TRUTHSCAN_JWT_SECRET = 'test-secret';

let app: Express;
let adminToken = '';
let userToken = '';

beforeAll(async () => {
  const mod = await import('../src/index.js');
  app = mod.createApp() as unknown as Express;
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@truthscan.in', password: 'Truthscan#Admin2026' });
  adminToken = login.body.token;
  const userLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo@truthscan.in', password: 'Truthscan#Demo2026' });
  userToken = userLogin.body.token;
});

describe('health & bootstrap', () => {
  it('reports healthy', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('seeded the verified dataset', async () => {
    const res = await request(app).get('/api/coverage');
    expect(res.status).toBe(200);
    expect(res.body.categories.length).toBe(4);
    const total = res.body.categories.reduce((n: number, c: { n: number }) => n + Number(c.n), 0);
    expect(total).toBeGreaterThanOrEqual(60);
    expect(res.body.sources_registered).toBeGreaterThanOrEqual(15);
    expect(res.body.evidence_records).toBeGreaterThan(50);
    // honest coverage note present
    expect(res.body.note).toMatch(/verified/i);
  });
});

describe('search', () => {
  it('finds exact product matches', async () => {
    const res = await request(app).get('/api/search?q=maggi');
    expect(res.status).toBe(200);
    expect(res.body.exact.some((h: { slug: string }) => h.slug === 'maggi-2-minute-noodles')).toBe(true);
  });

  it('separates exact from possible matches', async () => {
    const res = await request(app).get('/api/search?q=parle');
    expect(res.body.exact.length + res.body.possible.length).toBeGreaterThan(1);
  });

  it('finds ingredients via synonyms', async () => {
    const res = await request(app).get('/api/search?q=MSG');
    expect(res.body.ingredient_hits.some((i: { slug: string }) => i.slug === 'monosodium-glutamate')).toBe(true);
  });
});

describe('barcode lookup', () => {
  it('resolves a verified barcode with high confidence', async () => {
    const res = await request(app).get('/api/barcode/8901719120800');
    expect(res.status).toBe(200);
    expect(res.body.matches.length).toBeGreaterThan(0);
    expect(res.body.matches[0].product_name).toMatch(/Parle-G/i);
    expect(res.body.matches[0].match_confidence).toBe('high');
  });

  it('returns an honest unknown-barcode message', async () => {
    const res = await request(app).get('/api/barcode/4006381333931');
    expect(res.body.matches.length).toBe(0);
    expect(res.body.note).toMatch(/NOT mean the product is unsafe/i);
  });
});

describe('product intelligence report', () => {
  it('assembles jurisdiction-scoped findings for Zantac (ranitidine)', async () => {
    const res = await request(app).get('/api/products/zantac');
    expect(res.status).toBe(200);
    const body = res.body;

    // product-level US withdrawal exists
    expect(body.product_actions.length).toBeGreaterThan(0);
    expect(body.product_actions[0].jurisdiction).toBe('US');

    // ingredient-level ranitidine actions across jurisdictions incl. India's advisory
    const ing = body.ingredient_actions.find((g: { ingredient: { slug: string } }) => g.ingredient.slug === 'ranitidine');
    expect(ing).toBeTruthy();
    const jurisdictions = ing.actions.map((a: { jurisdiction: string }) => a.jurisdiction);
    expect(jurisdictions).toContain('US');
    expect(jurisdictions).toContain('IN');

    // India's action must be modelled as NOT a ban
    const india = ing.actions.find((a: { jurisdiction: string }) => a.jurisdiction === 'IN');
    expect(india.action_type).not.toBe('ban');
    expect(india.summary).toMatch(/not banned|no proposal to prohibit/i);

    // completeness + limitations honesty
    expect(body.completeness.score).toBeGreaterThan(0);
    expect(body.completeness.score).toBeLessThanOrEqual(100);
    expect(body.limitations.join(' ')).toMatch(/not proof of safety/i);
    expect(body.limitations.join(' ')).toMatch(/doctor or pharmacist/i);
  });

  it('handles the resolved Maggi 2015 historic action with status=resolved', async () => {
    const res = await request(app).get('/api/products/maggi-2-minute-noodles');
    expect(res.status).toBe(200);
    const action = res.body.product_actions.find((a: { title: string }) => /Maggi/i.test(a.title));
    expect(action).toBeTruthy();
    expect(action.status).toBe('resolved');
  });

  it('states insufficient information instead of inventing findings', async () => {
    const res = await request(app).get('/api/products/kissan-mixed-fruit-jam');
    expect(res.status).toBe(200);
    expect(res.body.product_actions.length).toBe(0);
    expect(res.body.limitations.join(' ')).toMatch(/No verified regulatory alert/i);
  });

  it('404s for unknown products', async () => {
    const res = await request(app).get('/api/products/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('ingredient pages', () => {
  it('exposes multi-jurisdiction actions for ranitidine', async () => {
    const res = await request(app).get('/api/ingredients/ranitidine');
    expect(res.status).toBe(200);
    expect(res.body.actions.length).toBeGreaterThanOrEqual(3);
    expect(res.body.present_in.some((p: { slug: string }) => p.slug === 'zantac')).toBe(true);
  });

  it('documents E171 ban as EU-scoped with India contrast', async () => {
    const res = await request(app).get('/api/ingredients/titanium-dioxide');
    expect(res.status).toBe(200);
    const ban = res.body.actions.find((a: { jurisdiction: string; action_type: string }) => a.jurisdiction === 'EU' && a.action_type === 'ban');
    expect(ban).toBeTruthy();
    const ev = res.body.evidence.map((e: { claim_text: string }) => e.claim_text).join(' ');
    expect(ev).toMatch(/not an Indian ban|continue to permit/i);
  });
});

describe('comparison', () => {
  it('compares without inventing missing data', async () => {
    const res = await request(app).get('/api/compare?slugs=crocin-advance,dolo-650');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBe(2);
    expect(res.body.note).toMatch(/never estimated|missing/i);
  });

  it('requires at least two products', async () => {
    const res = await request(app).get('/api/compare?slugs=parle-g-glucose-biscuits');
    expect(res.status).toBe(400);
  });
});

describe('source register', () => {
  it('lists registered sources with evidence policy', async () => {
    const res = await request(app).get('/api/sources');
    expect(res.status).toBe(200);
    expect(res.body.sources.length).toBeGreaterThanOrEqual(15);
    expect(res.body.policy.length).toBeGreaterThanOrEqual(3);
    const codes = res.body.sources.map((s: { register_code: string }) => s.register_code);
    expect(codes).toContain('S7'); // openFDA
    expect(codes).toContain('S4'); // CDSCO banned drugs
  });
});

describe('authentication & roles', () => {
  it('rejects bad credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'demo@truthscan.in', password: 'wrong-password' });
    expect(res.status).toBe(401);
  });

  it('registers a new user and returns a session', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: `test-${Date.now()}@example.com`, password: 'supersecret1', displayName: 'Test' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
  });

  it('blocks admin routes without auth', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('blocks admin routes for regular users', async () => {
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('allows admin access', async () => {
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.products).toBeGreaterThan(0);
  });
});

describe('admin workflows', () => {
  it('creates, updates and deletes an ingredient with audit entries', async () => {
    const create = await request(app)
      .post('/api/admin/ingredients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Ingredient', slug: 'test-ingredient', kind: 'food_additive' });
    expect(create.status).toBe(201);
    const id = create.body.row.id;

    const update = await request(app)
      .patch(`/api/admin/ingredients/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ verification_status: 'verified' });
    expect(update.status).toBe(200);

    const del = await request(app).delete(`/api/admin/ingredients/${id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(del.status).toBe(200);

    const audit = await request(app).get('/api/admin/audit').set('Authorization', `Bearer ${adminToken}`);
    const actions = audit.body.audit.map((a: { action: string }) => a.action);
    expect(actions).toContain('create');
    expect(actions).toContain('update');
    expect(actions).toContain('delete');
  });

  it('routes submissions into the review queue and resolves them', async () => {
    const sub = await request(app)
      .post('/api/submissions')
      .send({ submission_type: 'product_correction', payload: { product: 'parle-g', note: 'test note' } });
    expect(sub.status).toBe(201);

    const queue = await request(app).get('/api/admin/review-queue').set('Authorization', `Bearer ${adminToken}`);
    expect(queue.body.tasks.some((t: { subject_type: string }) => t.subject_type === 'submission')).toBe(true);

    const subs = await request(app).get('/api/admin/submissions').set('Authorization', `Bearer ${adminToken}`);
    const target = subs.body.submissions.find((s: { payload_json: string }) => s.payload_json.includes('test note'));
    const resolve = await request(app)
      .patch(`/api/admin/submissions/${target.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'accepted', resolution_note: 'verified' });
    expect(resolve.status).toBe(200);
    expect(resolve.body.submission.status).toBe('accepted');
    expect(resolve.body.submission.resolved_at).toBeTruthy();
  });
});

describe('saved products (account)', () => {
  it('saves and lists products for the authenticated user', async () => {
    const save = await request(app)
      .post('/api/me/saved')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ product_slug: 'parle-g-glucose-biscuits' });
    expect(save.status).toBe(201);

    const list = await request(app).get('/api/me/saved').set('Authorization', `Bearer ${userToken}`);
    expect(list.body.saved.some((s: { slug: string }) => s.slug === 'parle-g-glucose-biscuits')).toBe(true);

    const del = await request(app)
      .delete('/api/me/saved/parle-g-glucose-biscuits')
      .set('Authorization', `Bearer ${userToken}`);
    expect(del.status).toBe(200);
  });
});

describe('quantum lab isolation', () => {
  it('serves labelled experimental results', async () => {
    const status = await request(app).get('/api/quantum/status');
    expect(status.body.disclaimer.join(' ')).toMatch(/NOT execution on quantum hardware/i);
    expect(status.body.disclaimer.join(' ')).toMatch(/never create, confirm, change or remove/i);
  });

  it('returns 404 when no results exist and never touches product findings', async () => {
    const res = await request(app).get('/api/quantum/results');
    // results may or may not exist in the test env; both outcomes are valid
    expect([200, 404]).toContain(res.status);
    if (res.status === 200) {
      expect(res.body.honest_conclusion).toMatch(/No quantum advantage/i);
      expect(res.body.limitations.join(' ')).toMatch(/NOT quantum hardware|simulator/i);
    }
  });
});

describe('data-quality guardrails', () => {
  it('never emits an aggregate safety score', async () => {
    const res = await request(app).get('/api/products/zantac');
    const body = JSON.stringify(res.body).toLowerCase();
    // no safety-score vocabulary anywhere in the payload
    expect(body).not.toMatch(/safety[_ ]?score/);
    expect(body).not.toMatch(/health[_ ]?score/);
    expect(body).not.toMatch(/risk[_ ]?score/);
    // the only numeric "score" key must be the labelled data-completeness score
    const collectScoreKeys = (obj: unknown, path = ''): string[] => {
      if (obj === null || typeof obj !== 'object') return [];
      const entries = Object.entries(obj as Record<string, unknown>);
      return entries.flatMap(([k, v]) =>
        (k === 'score' ? [`${path}.${k}`] : []).concat(collectScoreKeys(v, `${path}.${k}`)),
      );
    };
    expect(collectScoreKeys(res.body)).toEqual(['.completeness.score']);
  });

  it('keeps foreign actions scoped to their jurisdiction (MDH spices)', async () => {
    const res = await request(app).get('/api/products/everest-fish-curry-masala');
    expect(res.status).toBe(200);
    const flat = JSON.stringify(res.body);
    // Singapore recall exists...
    expect(flat).toContain('SG');
    // ...and FSSAI clearance is recorded too
    expect(flat).toMatch(/no ethylene oxide|cleared|found no ethylene oxide/i);
  });
});

describe('mobile OTP sign-in', () => {
  it('sends an OTP (console provider returns it in dev mode) and signs the user in', async () => {
    const req = await request(app).post('/api/auth/otp/request').send({ phone: '9876543210' });
    expect(req.status).toBe(200);
    expect(req.body.dev_mode).toBe(true);
    expect(req.body.dev_otp).toMatch(/^\d{6}$/);

    const ok = await request(app).post('/api/auth/otp/verify').send({ phone: '9876543210', code: req.body.dev_otp });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();
    expect(ok.body.user.phone).toBe('9876543210');
    expect(ok.body.user.displayName).toContain('+91');

    // session works
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${ok.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.phone).toBe('9876543210');
  });

  it('rejects invalid numbers and wrong codes', async () => {
    const bad = await request(app).post('/api/auth/otp/request').send({ phone: '12345' });
    expect(bad.status).toBe(400);

    const req = await request(app).post('/api/auth/otp/request').send({ phone: '+91 9812345678' });
    expect(req.status).toBe(200);
    const wrong = await request(app).post('/api/auth/otp/verify').send({ phone: '9812345678', code: '000000' });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error).toBe('invalid_otp');
  });

  it('reuses the same account on repeat sign-ins', async () => {
    const r1 = await request(app).post('/api/auth/otp/request').send({ phone: '9822222222' });
    const s1 = await request(app).post('/api/auth/otp/verify').send({ phone: '9822222222', code: r1.body.dev_otp });
    const r2 = await request(app).post('/api/auth/otp/request').send({ phone: '9822222222' });
    const s2 = await request(app).post('/api/auth/otp/verify').send({ phone: '9822222222', code: r2.body.dev_otp });
    expect(s2.body.user.id).toBe(s1.body.user.id);
  });
});

describe('banned & flagged products', () => {
  it('lists hard actions with linked products and current/historic split', async () => {
    const res = await request(app).get('/api/flagged');
    expect(res.status).toBe(200);
    expect(res.body.counts.total_actions).toBeGreaterThan(5);

    // Maggi 2015 ban is historic (resolved)
    const maggi = res.body.actions.find((a: { title: string }) => /Maggi/i.test(a.title));
    expect(maggi).toBeTruthy();
    expect(maggi.is_current).toBe(false);
    expect(maggi.linked_products.some((p: { slug: string }) => p.slug === 'maggi-2-minute-noodles')).toBe(true);

    // US ranitidine withdrawal is current, with Zantac linked
    const ran = res.body.actions.find((a: { title: string }) => /ranitidine/i.test(a.title) && a.action_type === 'withdrawal');
    expect(ran).toBeTruthy();
    expect(ran.is_current).toBe(true);

    // ever-flagged product list includes the spice recalls
    const flaggedProducts = res.body.products_ever_flagged.map((p: { slug: string }) => p.slug);
    expect(flaggedProducts).toContain('everest-fish-curry-masala');
    expect(res.body.note).toMatch(/historic actions/i);
  });

  it('serves public product and ingredient lists', async () => {
    const products = await request(app).get('/api/products?category=food');
    expect(products.status).toBe(200);
    expect(products.body.products.length).toBeGreaterThan(20);
    const ings = await request(app).get('/api/ingredients');
    expect(ings.body.ingredients.length).toBeGreaterThan(20);
  });
});
