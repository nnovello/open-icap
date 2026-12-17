import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import worker from '../src/worker.mjs';
import { hash, now } from '../src/security.mjs';
import { emptyStudent, schools } from '../public/model.mjs';
import { D1Adapter } from './d1-adapter.mjs';
import { privacyQueueSelection, privacyQueueMarkup, privacyDetailMarkup } from '../public/privacy-requests.mjs';
import { createDisplayPrivacy } from '../public/display-privacy.mjs';

async function privacyFixture(role = 'district_admin') {
  const sql = new DatabaseSync(':memory:'); sql.exec('PRAGMA foreign_keys=ON');
  for (const file of readdirSync(new URL('../drizzle/',import.meta.url)).filter((name) => name.endsWith('.sql')).sort()) sql.exec(readFileSync(new URL('../drizzle/' + file,import.meta.url),'utf8'));
  sql.exec("INSERT INTO tenants(id,name,edition) VALUES('a','District A','self_hosted'),('b','District B','self_hosted'); INSERT INTO schools(id,tenant_id,name) VALUES('a1','a','First High'),('a2','a','Second High'),('b1','b','Other District');");
  sql.prepare('INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES(?,?,?,?,?,?)').run('admin','a','bootstrap:admin','Records Officer',role === 'staff' ? 'school_admin' : role,role === 'district_admin' ? null : 'a1');
  if (role === 'staff') sql.exec("INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role) VALUES('admin','a','a1','Records Officer','staff@example.test',1,1,'staff');");
  sql.exec("INSERT INTO memberships(id,tenant_id,subject,name,role,school_id) VALUES('school-owner','a','school-owner','School Owner','school_admin','a1'),('wrong-school','a','wrong-school','Wrong School','school_admin','a2'),('other-owner','b','other-owner','Other District','district_admin',NULL),('inactive','a','inactive','Inactive','district_admin',NULL),('educator','a','educator','Educator','school_admin','a1'); UPDATE memberships SET active=0 WHERE id='inactive'; INSERT INTO staff_access(membership_id,tenant_id,school_id,owner_name,email,can_edit,can_reassign,role) VALUES('educator','a','a1','Educator','educator@example.test',1,1,'staff');");
  const student = emptyStudent({id:'shared',name:'Private Student A',school:schools[0],owner:'Records Officer',grade:10});
  for (const [tenant,school,id,name] of [['a','a1','shared','Private Student A'],['a','a2','outside-school','Private Student A2'],['b','b1','shared','Private Student B']]) sql.prepare('INSERT INTO students(id,tenant_id,school_id,payload,mutation_id) VALUES(?,?,?,?,?)').run(id,tenant,school,JSON.stringify({...student,id,name}),'seed');
  const sid = 'c'.repeat(64), secret = 'a'.repeat(64);
  sql.prepare('INSERT INTO sessions(token_hash,membership_id,credential_hash,expires_at) VALUES(?,?,?,?)').run(await hash(sid),'admin',await hash(secret),now()+3600);
  const env = {DB:new D1Adapter(sql),ENABLE_BOOTSTRAP:'true',BOOTSTRAP_TOKEN:secret};
  const call = (path,body,method = body ? 'PUT' : 'GET') => worker.fetch(new Request('https://icap.test' + path,{method,headers:{Origin:'https://icap.test',Cookie:'__Host-icap='+sid,...(body ? {'Content-Type':'application/json'} : {})},body:body ? JSON.stringify(body) : undefined}),env);
  const create = (id = 'case',student_id = 'shared',extra = {}) => call('/api/privacy',{request:{id,student_id,type:'Correction',received:'2026-11-01',requester:'Parent / guardian',status:'Identity review',note:'Private process note',...extra}},'POST');
  const step = (version,action,data = {},id = 'case') => call('/api/privacy/requests/' + id,{version,action,data});
  return {sql,env,call,create,step};
}
const verification = {method:'school_record',rightsHolder:'Parent / guardian',reference:'Restricted verification reference',confirmed:true};
const ready = {decision:'fulfilled',summary:'Factual correction reviewed and response redacted.',reviewed:true};
const delivery = {date:'2026-11-30',channel:'secure_portal',reference:'Restricted delivery receipt',recipientVerified:true};
async function expectStatus(response, status) { assert.equal(response.status,status,await response.clone().text()); return response; }

test('privacy requests require structured verification, review and actual delivery; history survives reopening',async () => {
  const {sql,create,call,step} = await privacyFixture();
  await expectStatus(await create('forged','shared',{status:'Responded',workflow:{verification}}),400);
  const created = await (await expectStatus(await create(),200)).json();
  assert.equal(created.detail.request.due,'2026-12-16'); assert.equal(created.detail.request.version,1);
  await expectStatus(await step(1,'prepare',ready),400);
  await expectStatus(await step(1,'close',{outcome:'responded',reason:'No actual delivery'}),400);
  await expectStatus(await step(1,'verify',{...verification,confirmed:false}),400);
  await expectStatus(await step(1,'verify',{...verification,method:'constructor'}),400);
  let detail = await (await expectStatus(await step(1,'verify',{...verification,at:'1900-01-01',by:'Forged actor'}),200)).json();
  assert.equal(JSON.parse(detail.request.workflow).verification.by,'Records Officer');
  assert.notEqual(JSON.parse(detail.request.workflow).verification.at,'1900-01-01');
  await expectStatus(await step(1,'note',{note:'Stale overwrite'}),409);
  detail = await (await expectStatus(await step(2,'prepare',ready),200)).json();
  assert.equal(detail.request.status,'Verified · in progress'); assert.equal(JSON.parse(detail.request.workflow).delivery,null);
  await expectStatus(await step(3,'deliver',{...delivery,date:'2099-01-01'}),400);
  await expectStatus(await step(3,'deliver',{...delivery,recipientVerified:false}),400);
  await expectStatus(await step(3,'deliver',{...delivery,channel:'__proto__'}),400);
  detail = await (await expectStatus(await step(3,'deliver',delivery),200)).json();
  assert.equal(detail.request.status,'Responded');
  await expectStatus(await step(4,'prepare',ready),400);
  detail = await (await expectStatus(await step(4,'close',{outcome:'responded',reason:'Response delivery reviewed; case complete.'}),200)).json();
  assert.equal(detail.request.status,'Closed');
  detail = await (await expectStatus(await step(5,'reopen',{reason:'Requester clarified the requested correction.'}),200)).json();
  assert.equal(detail.request.status,'Verified · in progress'); assert.equal(JSON.parse(detail.request.workflow).delivery,null);
  const oldDelivery = detail.events.find((event) => event.kind === 'deliver');
  assert.equal(JSON.parse(oldDelivery.detail).workflow.delivery.reference,delivery.reference);
  assert.equal(detail.events.length,6);
  assert.equal(sql.prepare("SELECT COUNT(*) n FROM audit_events WHERE action LIKE 'Privacy request%'").get().n,6);
  // The legacy writer cannot bypass version checks or fabricate terminal status.
  await expectStatus(await create('case','shared',{status:'Closed'}),400);
  await expectStatus(await create(),409);
  assert.equal((await (await call('/api/privacy/requests/case')).json()).request.version,6);
});

test('privacy detail, owner directory, events and amendments respect district and school boundaries with shared identifiers',async () => {
  const {sql,create,call,step} = await privacyFixture('school_admin');
  await expectStatus(await create(),200);
  sql.exec("INSERT INTO privacy_requests(id,tenant_id,student_id,type,received,due,requester,status,note) VALUES('case','b','shared','Correction','2026-11-01','2026-12-16','Private requester B','Identity review','Private note B'),('other-case','a','outside-school','Access','2026-11-01','2026-12-16','School A2','Identity review','Outside school note'); INSERT INTO record_amendments(id,tenant_id,student_id,request_id,kind,note,actor_id,actor) VALUES('foreign-amendment','b','shared','case','fields','Private amendment B','other-owner','Other District');");
  sql.prepare('INSERT INTO privacy_request_events(id,tenant_id,request_id,student_id,request_version,kind,actor_id,actor,detail,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run('foreign-event','b','case','shared',1,'created','other-owner','Other District',JSON.stringify({note:'Private event B'}),'2026-11-01T12:00:00Z');
  sql.exec("INSERT INTO retention_holds(id,tenant_id,student_id,reason) VALUES('foreign-hold','b','shared','Private hold B');");
  const response = await call('/api/privacy/requests/case'); assert.equal(response.headers.get('cache-control'),'private, no-store');
  const detail = await response.json();
  assert.deepEqual(detail.assignees.map((a) => a.id),['admin','school-owner']);
  assert.deepEqual(detail.amendments,[]); assert.equal(detail.events.length,1);
  assert.ok(!JSON.stringify(detail).includes('Private note B')); assert.ok(!JSON.stringify(detail).includes('Other District'));
  await expectStatus(await call('/api/privacy/requests/other-case'),404);
  await expectStatus(await step(1,'note',{note:'Attempt outside school'},'other-case'),404);
  for (const ownerId of ['wrong-school','other-owner','inactive','educator']) await expectStatus(await step(1,'assign',{ownerId,ownerName:'Forged'}),400);
  const assigned = await (await expectStatus(await step(1,'assign',{ownerId:'school-owner',ownerName:'Forged'}),200)).json();
  assert.equal(JSON.parse(assigned.request.workflow).owner.name,'School Owner');
  const list = await (await call('/api/privacy/requests')).json(); assert.equal(list.requests.length,1);
  assert.equal(sql.prepare("SELECT note FROM privacy_requests WHERE tenant_id='a' AND id='other-case'").get().note,'Outside school note');
  const exported = await (await expectStatus(await call('/api/exports/shared',{audience:'record',documentType:'plan',mode:'completed',verified:true,recipient:'Verified rights-holder',purpose:'Case review',basis:'parent_eligible'},'POST'),200)).json();
  const fullRecord = JSON.parse(exported.html);
  assert.equal(fullRecord.requestActivity.length,2); assert.ok(!exported.html.includes('Private event B')); assert.ok(!exported.html.includes('Private hold B'));

});

test('Educators cannot list, inspect, create or update privacy cases even with known request IDs',async () => {
  const {sql,call,create,step} = await privacyFixture('staff');
  sql.exec("INSERT INTO privacy_requests(id,tenant_id,student_id,type,received,due,requester,status) VALUES('case','a','shared','Access','2026-11-01','2026-12-16','Parent','Identity review');");
  for (const path of ['/api/privacy/requests','/api/privacy/requests/case','/api/privacy/requests/case?before=3']) await expectStatus(await call(path),403);
  await expectStatus(await create(),403); await expectStatus(await step(1,'verify',verification),403);
});

test('a changed student record requires a fresh response review before delivery',async () => {
  const {sql,create,step} = await privacyFixture(); await create(); await step(1,'verify',verification); await step(2,'prepare',ready);
  sql.exec("UPDATE students SET version=version+1 WHERE tenant_id='a' AND id='shared'");
  await expectStatus(await step(3,'deliver',delivery),409);
  const refreshed = await (await expectStatus(await step(3,'prepare',ready),200)).json();
  assert.equal(JSON.parse(refreshed.request.workflow).response.recordVersion,2);
  await expectStatus(await step(4,'deliver',delivery),200);
});

test('a withdrawn case requires a reason; approved student deletion cascades request activity',async () => {
  const {sql,create,call,step} = await privacyFixture(); await create();
  await expectStatus(await step(1,'close',{outcome:'withdrawn',reason:''}),400);
  await expectStatus(await step(1,'close',{outcome:'withdrawn',reason:'Restricted written withdrawal reference.'}),200);
  const purged = await call('/api/records/shared',{confirm:true,confirmName:'Private Student A',reason:'Approved fictional disposal'},'DELETE'); await expectStatus(purged,200);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM privacy_request_events').get().n,0);
  await expectStatus(await call('/api/privacy/requests/case'),404);
});

test('privacy activity pagination preserves every event without overlap and works after subscription or service end',async () => {
  const {sql,create,call,step} = await privacyFixture(); await create();
  for (let version=1;version<=53;version++) await expectStatus(await step(version,'note',{note:'Restricted process reference '+version}),200);
  sql.exec("UPDATE tenants SET edition='hosted',billing_status='inactive' WHERE id='a'; INSERT INTO service_lifecycle(tenant_id,state,authority_reference,updated_by) VALUES('a','retrieval','Fictional service-end agreement','admin');");
  const first = await (await call('/api/privacy/requests/case')).json();
  const second = await (await call('/api/privacy/requests/case?before='+first.cursor)).json();
  assert.equal(first.events.length,50); assert.equal(second.events.length,4); assert.equal(second.cursor,null);
  assert.equal(new Set([...first.events,...second.events].map((e) => e.request_version)).size,54);
  await expectStatus(await step(54,'verify',verification),200);
});

test('request search and case detail hide narrative, names and evidence references with display privacy',() => {
  const secret='PRIVATE-CASE-CONTENT', student={id:'s',name:secret}, mask=createDisplayPrivacy();
  const request={id:'case',student_id:'s',type:'Access',requester:secret,received:'2026-11-01',due:'2026-12-16',status:'Verified · in progress',note:secret,version:2,workflow:{verification:{rightsHolder:secret,reference:secret,method:'school_record',at:'2026-11-01T12:00:00Z',by:secret},owner:{id:'admin',name:secret}}};
  const filters={view:'open',search:secret,type:'',page:0}, ui={students:[student],visible:false,today:'2026-11-30',studentName:()=>mask.student(student),privateText:(value)=>mask.text(value)};
  const detail={request,holds:[{reason:secret,created_at:'2026-11-01'}],events:[{kind:'verify',actor:secret,request_version:2,detail:JSON.stringify({workflow:request.workflow}),created_at:'2026-11-01T12:00:00Z'}],amendments:[],assignees:[],cursor:null};
  assert.ok(!privacyQueueMarkup([request],filters,ui).includes(secret)); assert.ok(!privacyDetailMarkup(detail,ui).includes(secret));
  assert.equal(privacyQueueSelection([request],{...filters,search:'no match'},[student],false,ui.today).length,1);
  assert.equal(privacyQueueSelection([request],{...filters,search:'no match'},[student],true,ui.today).length,0);
  assert.equal(privacyQueueSelection([request],{...filters,view:'overdue'},[student],false,'2026-12-17').length,1);
  assert.equal(privacyQueueSelection([request],{...filters,view:'completed'},[student],false,ui.today).length,0);
});

test('a concurrent version change rejects the entire request mutation without orphan history or audit',async () => {
  const {sql,env,create,step} = await privacyFixture(); await create();
  const original = env.DB.batch.bind(env.DB);
  let interleaved = false;
  env.DB.batch = async (statements) => {
    if (!interleaved && statements[0].sql.startsWith('UPDATE privacy_requests')) {
      interleaved = true;
      sql.exec("UPDATE privacy_requests SET version=version+1,note='Competing saved version' WHERE tenant_id='a' AND id='case'");
    }
    return original(statements);
  };
  await expectStatus(await step(1,'verify',verification),409);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM privacy_request_events').get().n,1);
  assert.equal(sql.prepare('SELECT COUNT(*) n FROM audit_events').get().n,1);
  assert.equal(sql.prepare('SELECT note FROM privacy_requests').get().note,'Competing saved version');
  assert.equal(JSON.parse(sql.prepare('SELECT workflow FROM privacy_requests').get().workflow).verification,undefined);
});

test('legacy request identifiers and statuses remain accessible without inferred verification evidence',async () => {
  const {sql,call} = await privacyFixture();
  const id = 'legacy / request: 1';
  sql.prepare('INSERT INTO privacy_requests(id,tenant_id,student_id,type,received,due,requester,status,note) VALUES(?,?,?,?,?,?,?,?,?)').run(id,'a','shared','Correction','2026-11-01','2026-12-16','Parent / guardian','Verified · in progress','Legacy recorded decision');
  const path = '/api/privacy/requests/' + encodeURIComponent(id);
  const detail = await (await expectStatus(await call(path),200)).json();
  assert.equal(detail.request.status,'Verified · in progress');
  assert.deepEqual(JSON.parse(detail.request.workflow),{}); assert.deepEqual(detail.events,[]);
  await expectStatus(await call(path,{version:1,action:'verify',data:verification}),200);
  await expectStatus(await call('/api/privacy/requests/%ZZ'),400);
});
