import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceCatalog,findResource,worksheetAIField} from '../public/resource-catalog.mjs';
import {exportResource,fixtures,exportStudent} from '../public/model.mjs';
import {newLearningActivity,validateLearningActivities,plannedWorksheetRecord} from '../public/learning-policy.mjs';
import {worksheetEditor} from '../public/learning-ui.mjs';
import {AI_FIELDS,WORKSHEET_HELP_FOCUS,worksheetHelpField} from '../public/ai-policy.mjs';
import {generateAIQuestions,validateAIRequest} from '../src/ai.mjs';
import {safeCompletion} from '../safe-ai/runtime.mjs';
import {worksheetProgressModel} from '../public/worksheet-progress.mjs';

test('current worksheets guide every prompt while the task determines the count',()=>{
 assert.equal(resourceCatalog.length,45);
 assert.deepEqual([...new Set(resourceCatalog.map(r=>r.questions.length))].sort(),[2,3,4,5]);
 for(const r of resourceCatalog){
  const activity=newLearningActivity(r,{id:'guided',date:'2026-11-30',owner:'Staff'});
  const html=exportResource(r.id).html;
  const editor=worksheetEditor(activity,r,[],{mode:'none',available:{none:true}});
  assert.equal((html.match(/class="worksheet-answer"/g)||[]).length,r.questions.length);
  assert.equal((editor.match(/class="worksheet-guidance"/g)||[]).length,r.questions.length);
  assert.ok(Object.values(activity.responses).every(v=>v===''),'Examples must not become saved answers');
  for(const q of r.questions){assert.ok(q.topics.length>0);assert.ok(q.example);assert.ok(html.includes(q.example.replaceAll('&','&amp;')));}
  assert.ok(!editor.includes('Three short responses'));
 }
});

test('new two-, four- and five-prompt copies save and print independently of retained three-prompt versions',()=>{
 for(const id of ['support-network','sample-budget','aid-practice']){
  const r=findResource(id),old=findResource(id,String(Number(r.version)-1));
  const student={...fixtures()[0],grade:12};
  const previous=newLearningActivity(old,{id:'retained',date:'2026-11-30',owner:'Staff'});
  previous.responses[old.questions[0].id]='Original saved answer';
  student.learningActivities=[previous];
  const next=plannedWorksheetRecord(student,r,{id:'new-guided',date:'2026-11-30',assignment:{id:'guided-run',assignedAt:'2026-11-30T20:00:00.000Z',assignedBy:'Staff'}});
  const record=next.learningActivities.at(-1);
  assert.equal(Object.keys(record.responses).length,r.questions.length);
  record.responses[r.questions.at(-1).id]='A fictional final-prompt answer';record.status='Recorded';record.shareResponses=true;
  next.learningActivities=validateLearningActivities(next.learningActivities);
  assert.equal(next.learningActivities[0].responses[old.questions[0].id],'Original saved answer');
  assert.equal(worksheetProgressModel([next],{status:'completed'}).completed,1);
  const printed=exportStudent(next,{documentType:'resource',resourceId:r.id,resourceVersion:r.version,activityId:record.id}).html;
  assert.ok(printed.includes('A fictional final-prompt answer'));assert.ok(!printed.includes('Original saved answer'));
  assert.throws(()=>validateLearningActivities([{...record,responses:{...record.responses,unknownPrompt:'Unapproved content'}}]));
 }
});

test('each AI help focus uses bounded authored guidance in Full AI and isolated Safe AI',async()=>{
 const original=globalThis.fetch,requests=[];
 const respond=async(req,options)=>{requests.push(JSON.parse(options?options.body:await req.text()));return Response.json({choices:[{message:{content:'Tip: Choose one topic already shown.\nStarter: My next step is ___.'}}]});};
 globalThis.fetch=respond;
 try{
  const r=findResource('sample-budget'),base=worksheetAIField(r,r.questions[0]);
  for(const focus of Object.keys(WORKSHEET_HELP_FOCUS))for(const mode of ['full','safe']){
   const field=worksheetHelpField(base,focus);
   assert.equal(validateAIRequest({field,version:1}).field,field);
   await generateAIQuestions({FULL_AI_API_KEY:'test-key',FULL_AI_MODEL:'test-model',SAFE_AI:{fetch:respond}},mode,field);
   const request=requests.at(-1);
   assert.match(request.messages[1].content,/Topic ideas:/);assert.match(request.messages[1].content,/Example only, fictional:/);
   assert.match(request.messages[0].content,/never student answers or records/);
   if(mode==='safe')assert.equal(safeCompletion(request).max_tokens,180);
   assert.ok(!JSON.stringify(request).includes('PRIVATE-SENTINEL'));
   assert.throws(()=>validateAIRequest({field,version:1,answer:'PRIVATE-SENTINEL'}));
  }
  assert.equal(requests.length,6);
  assert.throws(()=>validateAIRequest({field:base+':custom-free-text',version:1}));
  for(const [key,value]of Object.entries(AI_FIELDS))if(key.startsWith('worksheet:'))assert.ok(value.length+120<1000,key);
 }finally{globalThis.fetch=original;}
});


test('worksheet AI starter extraction accepts real single-line provider replies without accepting embedded instructions',async()=>{
 const {worksheetAnswerStarter}=await import('../public/ai-assistance.mjs');
 const scaffold='Income $___ minus total $___ leaves $___.';
 assert.equal(worksheetAnswerStarter('Tip: Subtract the expenses and savings. Starter: '+scaffold),scaffold);
 assert.equal(worksheetAnswerStarter('Tip: Try one amount.\nStarter: '+scaffold),scaffold);
 assert.equal(worksheetAnswerStarter('Tip: Try one amount. starter: '+scaffold),scaffold);
 assert.equal(worksheetAnswerStarter('Tip: Say the word Starter: ___ when you speak.'),'');
 assert.equal(worksheetAnswerStarter('Tip: Start here. Starter: <script>___</script>'),'');
 assert.equal(worksheetAnswerStarter('Tip: Start here. Starter: A completed personal answer.'),'');
 assert.equal(worksheetAnswerStarter('Tip: Start here. Starter: ___ https://example.test'),'');
});
