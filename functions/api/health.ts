export const onRequestGet: PagesFunction = async () =>
  Response.json({ ok: true, service: 'LORD MUSIC API', timestamp: new Date().toISOString() });
