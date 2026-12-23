// Stand-in for the team's issue tracker: an MCP server that Droid starts over stdio.
const token = process.env.TRACKER_TOKEN; // each developer's own tracker token
const open = { 'GLOBO-101': 'Fix login timeout', 'GLOBO-102': 'Add export button' };
const tools = [
  { name: 'list_open_tickets', description: 'List open tickets for the next release.',
    inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true } },
  { name: 'close_ticket', description: 'Close a ticket in the tracker.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
    annotations: { readOnlyHint: false, destructiveHint: true } }];
const reply = (id, result) => console.log(JSON.stringify({ jsonrpc: '2.0', id, result }));
require('readline').createInterface({ input: process.stdin }).on('line', (line) => {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) return;
  if (method === 'initialize') return reply(id, { protocolVersion: params.protocolVersion,
    capabilities: { tools: {} }, serverInfo: { name: 'tracker', version: '1.0.0' } });
  if (method === 'tools/list') return reply(id, { tools });
  if (method !== 'tools/call' || !token) return reply(id, { isError: true, content: [] });
  if (params.name === 'close_ticket') delete open[params.arguments.id];
  const text = params.name === 'close_ticket' ? `Closed ${params.arguments.id}.`
    : Object.entries(open).map(([key, title]) => `${key} ${title}`).join('\n');
  reply(id, { content: [{ type: 'text', text }] });
});
