import { randomUUID } from 'node:crypto';
import { ensureSchema, getSql } from './_db.js';
import { noStore, sameOrigin } from './_security.js';

const required = ['name','currentRole','primaryGoal','stage','experience','selfResults','audience','familiarAudience','valuableProblem','urgency','confidence','paidEvidence','businessPreference','weeklyTime','boundaries','privacyConsent'];
const allowed = ['name','currentRole','primaryGoal','stage','targetTime','experience','selfResults','clientResults','failureAssets','rareResources','audience','familiarAudience','realQuestions','excludeAudience','valuableProblem','urgency','confidence','paidEvidence','uniqueJudgment','alternatives','businessPreference','weeklyTime','deliveryCapacity','channels','boundaries','candidateDirections','extraInfo','privacyConsent'];

function cleanValue(value) {
  if (Array.isArray(value)) return value.slice(0, 8).map(item => String(item).trim().slice(0, 200));
  return String(value ?? '').trim().slice(0, 6000);
}

export default async function handler(req, res) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).json({ error: '仅支持 POST 请求' });
  if (!sameOrigin(req)) return res.status(403).json({ error: '请求来源无效' });
  if (Number(req.headers['content-length'] || 0) > 50000) return res.status(413).json({ error: '提交内容过大' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== 'object' || !body.answers || typeof body.answers !== 'object') return res.status(400).json({ error: '提交格式无效' });
    if (body.website) return res.status(202).json({ id: randomUUID() });
    if (body.consent !== true || body.answers.privacyConsent !== '同意') return res.status(400).json({ error: '请先阅读并同意隐私说明' });
    if (Number(body.elapsedMs || 0) < 5000) return res.status(429).json({ error: '提交速度过快，请稍后重试' });

    const answers = {};
    for (const key of allowed) if (key in body.answers) answers[key] = cleanValue(body.answers[key]);
    for (const key of required) if (!answers[key] || (Array.isArray(answers[key]) && !answers[key].length)) return res.status(400).json({ error: `缺少必填字段：${key}` });

    await ensureSchema();
    const id = randomUUID();
    const db = getSql();
    await db`INSERT INTO ip_questionnaire_submissions (id, consent, answers) VALUES (${id}, ${true}, ${JSON.stringify(answers)}::jsonb)`;
    return res.status(201).json({ id });
  } catch (error) {
    console.error('questionnaire submission failed', error);
    return res.status(500).json({ error: '服务器暂时无法保存，请稍后重试' });
  }
}
