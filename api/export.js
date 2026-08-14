import { ensureSchema, getSql } from './_db.js';
import { noStore, safeEqual } from './_security.js';

const columns = ['id','created_at','name','currentRole','primaryGoal','stage','targetTime','experience','selfResults','clientResults','failureAssets','rareResources','audience','familiarAudience','realQuestions','excludeAudience','valuableProblem','urgency','confidence','paidEvidence','uniqueJudgment','alternatives','businessPreference','weeklyTime','deliveryCapacity','channels','boundaries','candidateDirections','extraInfo'];

function csvCell(value) {
  const text = Array.isArray(value) ? value.join('、') : String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
}

export default async function handler(req, res) {
  noStore(res);
  if (req.method !== 'GET') return res.status(405).json({ error: '仅支持 GET 请求' });
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!safeEqual(token, process.env.ADMIN_TOKEN)) return res.status(401).json({ error: '管理员口令无效' });

  try {
    await ensureSchema();
    const db = getSql();
    const rows = await db`SELECT id, created_at, answers FROM ip_questionnaire_submissions ORDER BY created_at DESC LIMIT 5000`;
    const lines = [columns.map(csvCell).join(',')];
    for (const row of rows) lines.push(columns.map(key => csvCell(key === 'id' || key === 'created_at' ? row[key] : row.answers?.[key])).join(','));
    const csv = '\uFEFF' + lines.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ip-questionnaire-${new Date().toISOString().slice(0,10)}.csv"`);
    return res.status(200).send(csv);
  } catch (error) {
    console.error('questionnaire export failed', error);
    return res.status(500).json({ error: '导出失败，请稍后重试' });
  }
}
