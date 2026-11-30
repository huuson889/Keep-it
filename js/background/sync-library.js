// Live library synchronization boundary. Explicit internal API only; no UI,
// runtime receiver, automatic binding, scheduler or network transport.
(() => {
  'use strict';
  const P=KeepitSyncPayload,M=KeepitSyncMerge,I=KeepitSyncInbox,S=KeepitSyncSources;
  const equal=(a,b)=>P.canonical(a??null)===P.canonical(b??null),token=key=>P.canonical(key);
  const fail=code=>{throw Object.assign(new Error(code),{code});};
  const scope=ctx=>({accountId:ctx.accountId,datasetId:ctx.datasetId,datasetEpoch:ctx.datasetEpoch});
  async function packetFor(events,ctx){
    const files=new Map();for(const e of events)if(e.record.entityType==='document'&&e.record.operation==='upsert')files.set(e.record.data.file.sha256,e.record.data.file);
    const body={schema:2,scope:scope(ctx),events:[...events].sort((a,b)=>a.opId<b.opId?-1:a.opId>b.opId?1:0),files:[...files.values()].sort((a,b)=>a.sha256<b.sha256?-1:1)};
    return {...body,packetId:await P.hash(body)};
  }
  async function open(context){
    const initial=structuredClone(context);await KeepitSyncScope.validate(initial);
    const replica=await I.open('library',initial);let closed=false;
    const locked=(ctx,run)=>{
      const active=structuredClone(ctx);
      return navigator.locks.request('keepit-sync-library:v1',async()=>{
        if(closed)fail('library-closed');await KeepitSyncScope.validate(active);
        return S.withSources(active,sources=>run(active,sources));
      });
    };
    async function capture(ctx,sources){
      const before=await replica.export(ctx),events=new Map(before.packet.events.map(e=>[e.opId,e])),evaluate=M.evaluator(events),wire=[],blobs=new Map(),selected=[];
      for(const row of sources.rows){
        if(equal(row.checkpoint?.record,row.record))continue;
        const old=events.get(row.state.opId);
        if(old){if(!equal(old.record,row.record))fail('library-untracked-source-mutation');selected.push({row,heads:[old.opId]});continue;}
        const parents=[...(row.checkpoint?.heads||[])].sort(),base=evaluate.project(parents);
        if(base.conflict)fail('library-unresolved-local-base');
        const intent=row.record.operation==='delete'?'delete':base.record?.operation==='delete'?'restore':'edit';
        const event={schema:2,opId:row.state.opId,replicaId:row.state.replicaId,seq:row.state.revision,parents,baseHash:await P.hash(base),intent,record:row.record,sourceHash:null};
        wire.push({...event,hash:await P.hash({scope:scope(ctx),event})});selected.push({row,heads:[event.opId]});
        if(row.blob)blobs.set(row.record.data.file.sha256,{sha256:row.record.data.file.sha256,blob:row.blob});
      }
      if(wire.length)await replica.receive(await packetFor(wire,ctx),[...blobs.values()],ctx);
      // Checkpoint only after the causal events are durable. Native source/state
      // and local pending markers are unchanged by this capture checkpoint.
      for(const {row,heads}of selected)await sources.commit(row,row.record,heads,row.blob);
      return wire.length;
    }
    async function apply(ctx,sources){
      const state=await replica.state(ctx),out=await replica.export(ctx),files=new Map(out.blobs.map(b=>[b.sha256,b.blob])),blocked=[],applied=[];
      const order=row=>row.projection.record?.operation==='delete'?row.key[0]==='document'?4:0:row.key[0]==='document'?1:2;
      for(const item of state.entities.slice().sort((a,b)=>order(a)-order(b)||token(a.key).localeCompare(token(b.key)))){
        if(item.projection.conflict){blocked.push({key:item.key,reason:'conflict',projection:item.projection});continue;}
        const record=item.projection.record;if(!record)continue;
        try{
          const row=sources.locate(record);
          if(equal(row.checkpoint?.heads,item.heads)&&equal(row.record,record))continue;
          await sources.commit(row,record,item.heads,record.entityType==='document'&&record.operation==='upsert'?files.get(record.data.file.sha256):null);applied.push(item.key);
        }catch(error){
          // A failed transaction may have left an owner's durable intent. Stop,
          // recover before the next attempt; never run a second write over it.
          blocked.push({key:item.key,reason:error.code||error.message||'source-write'});
          if(!String(error.code||error.message).startsWith('incoming-'))throw error;
        }
      }
      if(applied.length){
        LHN_ANNOTATIONS.notifyAnnotationsChanged({type:'refresh'});
        KeepitDocumentsStore.changes?.postMessage({documentId:null});
      }
      return {applied,blocked,conflicts:state.conflicts.map(c=>({key:c.key,heads:c.heads,projectionHash:c.projectionHash,reason:c.reason,fields:c.fields,candidates:c.candidates,base:c.base}))};
    }
    const api={
      capture:ctx=>locked(ctx,async(active,sources)=>{const captured=await capture(active,sources);return {captured,...await apply(active,sources)};}),
      receive:(packet,blobs,ctx)=>{const input=structuredClone(packet),binary=structuredClone(blobs);return locked(ctx,async(active,sources)=>{
        const captured=await capture(active,sources),received=await replica.receive(input,binary,active);return {captured,received,...await apply(active,sources)};
      });},
      export:ctx=>locked(ctx,async(active,sources)=>{await capture(active,sources);const result=await apply(active,sources);return {...await replica.export(active),...result};}),
      recover:ctx=>locked(ctx,async(active,sources)=>{await capture(active,sources);await replica.recover(active);return apply(active,sources);}),
      state:ctx=>replica.state(structuredClone(ctx)),
      resolve:(key,record,expectedHeads,ctx)=>{
        const identity=structuredClone(key),value=P.validate(structuredClone(record)),heads=structuredClone(expectedHeads);
        return locked(ctx,async(active,sources)=>{
          await capture(active,sources);
          if(!equal(identity,[value.entityType,value.entityId]))fail('library-resolution-identity');
          const current=await replica.read(...identity,active);if(!current?.projection.conflict)fail('library-not-conflicted');
          await replica.write(value,active,{expectedHeads:heads,intent:'resolve'});return apply(active,sources);
        });
      },
      close:()=>navigator.locks.request('keepit-sync-library:v1',async()=>{closed=true;await replica.close();})
    };
    return Object.freeze(api);
  }
  globalThis.KeepitSyncLibrary=Object.freeze({open});
})();
