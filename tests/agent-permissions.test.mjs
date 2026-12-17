import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const framework = "get_competency_framework";
const reads = [framework, "get_demo_growth_cycle", "get_curriculum_map", "get_core_disciplines",
  "get_knowledge_graph", "get_learning_system", "get_instructional_system", "get_pilot_module", "get_micro_modules"];
const front = [...reads,"get_growth_cycle_state","set_growth_cycle_draft","save_growth_cycle"];
const roles = {
  web: {growth_companion:front, challenge_diagnoser:[framework],
    learning_path_designer:[framework,"get_curriculum_map","get_pilot_module"],reflection_partner:[framework]},
  peer: {peer_companion:["get_peer_contract","get_public_catalog","search_public_catalog"],viewpoint_specialist:["get_peer_contract"]}
};
const delegates = {growth_companion:["challenge_diagnoser","learning_path_designer","reflection_partner",
  "https://open-educator-peer.pages.dev/open_educator_peer"],peer_companion:["viewpoint_specialist"]};
const read = async path => JSON.parse(await readFile(new URL(path,import.meta.url)));
for (const site of ["web","peer"]) {
  const dir = site === "web" ? "../" : "../peer/";
  const name = "open_educator_"+site;
  const config = await read(dir+name+".network.json");
  const manifest = await read(dir+"agent-manifest.json");
  const {AgentNetwork} = await import(dir+"runtime/kernel.js");
  const {ActionRegistry} = await import(dir+"runtime/actions.js");
  const {registerActions} = await import(dir+"site-actions.js");
  const {buildToolTable,dispatchToolCall,runAgent} = await import(dir+"runtime/runner.js");
  const network = new AgentNetwork(config,name);
  const actions = new ActionRegistry();
  const base = "https://open-educator-"+site+".pages.dev/";
  await registerActions({register:actions.register.bind(actions,{base,network:name})});
  const ctx = {trace:new (await import(dir+"runtime/trace.js")).TraceBus(),actions, network, manifest, baseOrigin:base,isTop:true,confirmWebsiteActions:()=>false};
  test(site+" exact roster, local action ceiling and closed peer policy",()=>{
    assert.deepEqual(config.tools.map(x=>x.name).sort(),[...Object.keys(roles[site]),...Object.values(roles[site])[0].map(x=>"website_"+x)].sort());
    assert.deepEqual([...manifest.actions.agentTools].sort(),[...Object.values(roles[site])[0]].sort());
    assert.equal(manifest.peer_policy.mode,"closed");
    assert.deepEqual(manifest.allowed_peers,site==="web"?["https://open-educator-peer.pages.dev","https://open-stack.pages.dev"]:[]);
  });
  for (const [agent,expected] of Object.entries(roles[site])) test(agent+" actual tool table, delegation, presentation and dispatch",async()=>{
    const spec = network.getAgentSpec(agent);
    assert.deepEqual([...spec.tools].sort(),[...(delegates[agent]||[]),...expected.map(x=>"website_"+x)].sort());
    const {toolByName} = await buildToolTable(ctx,spec,[],null);
    const got = [...toolByName.keys()].filter(x=>x.startsWith("website_")).map(x=>x.slice(8));
    assert.deepEqual(got.sort(),[...expected].sort());
    const refs = actions.catalog({base,network:name}).filter(x=>expected.includes(x.name)).map(x=>x.ref);
    let checked=false;
    await runAgent({...ctx,externalRunner:async local=>{
      assert.deepEqual(local.allowedActionRefs,new Set(refs));
      checked=true;
      return "permission probe";
    }},agent,"test",null,[]);
    assert.ok(checked);
    for(const a of actions.catalog({base,network:name}).filter(x=>!expected.includes(x.name))){
      await assert.rejects(dispatchToolCall({...ctx,oewAgent:agent},{kind:"website",owner:agent,ref:a.ref},{},null,[]),/not callable/);
    }
  });
}
test("identical policies on both origins and unknown roles denied",async()=>{
  assert.equal(await readFile("runtime/oew-policy.js","utf8"),await readFile("peer/runtime/oew-policy.js","utf8"));
  const {permitted}=await import("../runtime/oew-policy.js");
  assert.equal(permitted("open_educator_web","unknown",{name:framework,effect:"read"}),false);
  assert.equal(permitted("open_educator_web","growth_companion",{name:"get_growth_cycle_state",effect:"read",availability:"bridge"}),false);
});
