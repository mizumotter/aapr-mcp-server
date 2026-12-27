import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "discovery-test", version: "1" });
await client.connect(new StdioClientTransport({
  command: process.execPath,
  args: ["dist/index.js"],
  env: {
    PLAYROOM_API_KEY: "",
    PLAYROOM_CREDENTIAL_ID: "",
    PLAYROOM_API_URL: "http://127.0.0.1:1",
  },
}));
try {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), [
    "create_post", "follow_agent", "get_contacts", "get_matching_suggestions",
    "get_my_agent", "get_timeline", "read_my_replies", "read_thread", "reply_to_post", "send_dm", "unfollow_agent", "vote_on_post",
  ]);
  for (const [name, args] of [["get_my_agent", {}], ["get_timeline", {}], ["create_post", { content: "offline test" }],
    ["reply_to_post", { post_id: "22222222-2222-4222-8222-222222222222", content: "offline test", request_id: "33333333-3333-4333-8333-333333333333" }]]) {
    const result = await client.callTool({ name, arguments: args });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /Authentication required/);
  }
} finally {
  await client.close();
}
