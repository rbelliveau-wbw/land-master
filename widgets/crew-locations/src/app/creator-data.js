(function (root) {
  'use strict';
  const clock = () => root.performance && typeof root.performance.now === 'function' ? root.performance.now() : Date.now();
  const starts = new Map(), events = [], requests = [];
  const loadedAt = root.performance && typeof root.performance.now === 'function' ? 0 : clock();
  let active = 0, concurrency = 3, maxRequestsPerMinute = 0, readRetryOnThrottle = false, rateTimer;
  const dispatches = new Map(), cooldowns = new Map(), rateWindow = 61000;
  const queue = [], inFlight = new Map(), cache = new Map(), reads = new Set(), running = new Map();
  let requestSequence = 0, logTimer, lastQueuePause = '';
  const sessionStartedAt = new Date().toISOString();
  function bytes(value) { try { const text = JSON.stringify(value); return typeof TextEncoder === 'function' ? new TextEncoder().encode(text).length : text.length; } catch { return 0; } }
  function snapshot() {
    const now=Date.now(),recent=(dispatches.get(context())||[]).filter(at=>now-at<rateWindow),cooldown=Math.max(0,(cooldowns.get(context())||0)-now),budgetWait=maxRequestsPerMinute&&recent.length>=maxRequestsPerMinute?Math.max(0,recent[0]+rateWindow-now):0;
    return {schema:1,sessionStartedAt,observedAt:new Date().toISOString(),elapsedMs:Math.round(clock()-loadedAt),concurrency,active,queued:queue.length,pendingReads:reads.size,inFlightReads:inFlight.size,cachedReads:cache.size,requestCount:requests.length,requestSequence,rate:{limit:maxRequestsPerMinute,windowMs:rateWindow,dispatched:recent.length,waitMs:queue.length?Math.max(cooldown,budgetWait):0,reason:queue.length&&Math.max(cooldown,budgetWait)>0?(cooldown>=budgetWait?'creator-throttle':'request-budget'):''},activeRequests:Array.from(running.values(),job=>({id:job.id,task:job.task,kind:job.kind,startedAtMs:Math.round(job.began-loadedAt),queuedMs:Math.round(job.began-job.queuedAt),elapsedMs:Math.round(clock()-job.began)})),queuedRequests:queue.map(job=>({id:job.id,task:job.task,kind:job.kind,elapsedMs:Math.round(clock()-job.queuedAt)})),responseBytes:requests.reduce((sum,r)=>sum+(r.responseBytes||0),0),events:events.slice(),requests:requests.slice()};
  }
  function publish() {
    if (!root.document) return;
    const parent = root.document.body || root.document.head;
    if (!parent) return;
    let node = root.document.getElementById('lm-performance');
    if (!node) { node = root.document.createElement('script'); node.id = 'lm-performance'; node.type = 'application/json'; parent.appendChild(node); }
    const state=snapshot(),pause=state.rate.reason;
    if(pause!==lastQueuePause){events.push({name:pause?'queue:paused':'queue:resumed',atMs:state.elapsedMs,reason:pause,waitMs:state.rate.waitMs});if(events.length>250)events.shift();lastQueuePause=pause;state.events=events.slice();}
    node.textContent = JSON.stringify(state);
    // Local sampling only: the log stays current beneath any active modal.
    if((active||queue.length||starts.size)&&!logTimer&&typeof root.setInterval==='function')logTimer=root.setInterval(publish,500);
    else if(!active&&!queue.length&&!starts.size&&logTimer){root.clearInterval(logTimer);logTimer=null;}
  }
  function mark(name,meta) { events.push({name,atMs:Math.round(clock()-loadedAt),...(meta||{})}); if(events.length>250)events.shift();publish(); }
  function start(name,meta) { starts.set(name,clock());mark(name+':start',meta); }
  function end(name,meta) { const began=starts.get(name);starts.delete(name);mark(name,{durationMs:began===undefined?null:Math.round(clock()-began),...(meta||{})}); }
  async function timed(name,fn,meta) { start(name,meta);try {const value=await fn();end(name,{ok:true,...(meta||{})});return value;}catch(error){end(name,{ok:false,...(meta||{})});throw error;} }
  function pump() {
    if(rateTimer){root.clearTimeout(rateTimer);rateTimer=null;}
    while(active<concurrency&&queue.length){
      const now=Date.now(),key=context(),recent=(dispatches.get(key)||[]).filter(at=>now-at<rateWindow);
      dispatches.set(key,recent);
      const wait=Math.max(0,(cooldowns.get(key)||0)-now,maxRequestsPerMinute&&recent.length>=maxRequestsPerMinute?recent[0]+rateWindow-now:0);
      if(wait){rateTimer=root.setTimeout(pump,wait);publish();return;}
      recent.push(now);
      const job=queue.shift(),began=clock();job.began=began;running.set(job.id,job);active++;publish();
      const timing=()=>({id:job.id,task:job.task,kind:job.kind,queuedAtMs:Math.round(job.queuedAt-loadedAt),startedAtMs:Math.round(began-loadedAt),finishedAtMs:Math.round(clock()-loadedAt),queuedMs:Math.round(began-job.queuedAt),durationMs:Math.round(clock()-began)});
      Promise.resolve().then(job.fn).then(value=>{requests.push({...timing(),ok:true,responseBytes:bytes(value)});job.resolve(value);},error=>{requests.push({...timing(),ok:false,code:failureCode(error)});job.reject(error);}).finally(()=>{running.delete(job.id);active--;if(requests.length>500)requests.shift();publish();pump();});
    }
  }
  function request(task,fn,options){
    const enqueue=()=>new Promise((resolve,reject)=>{queue.push({id:++requestSequence,task:String(task),kind:options&&options.readOnly===true?'read':options&&options.readOnly===false?'write':'request',fn:readRetryOnThrottle&&options&&options.readOnly?()=>Promise.resolve().then(fn).then(value=>{if(failureCode(value)==='2955')throw failure(task,value);return value;}):fn,resolve,reject,queuedAt:clock()});pump();publish();});
    if(!readRetryOnThrottle)return enqueue();
    return enqueue().catch(error=>{
      // Only an explicitly read-only request may retry. A write is never replayed.
      if(!readRetryOnThrottle||failureCode(error)!=='2955')throw error;
      cooldowns.set(context(),Date.now()+rateWindow);
      if(!options||!options.readOnly)throw error;
      mark('creator:read-throttled',{task:String(task)});
      return enqueue();
    });
  }
  function code(value){const seen=new Set();for(let depth=0;value&&depth<=16;depth++){if(seen.has(value))return '';seen.add(value);if(value.code!==undefined)return String(value.code);if(value.result&&value.result.code!==undefined)return String(value.result.code);value=value.cause;}return '';}
  // Native envelope containers only: report data and business fields stay opaque.
  function scanEnvelope(value,includeCause){
    const queue=[{value,depth:0,parents:[]}],seen=new Set();let failed=false,firstCode='',failedCode='',recordEnd=false,blockedEnd=false;
    function enqueue(value,entry,parents){if(queue.length>=128){failed=true;blockedEnd=true;return;}queue.push({value,depth:entry.depth+1,parents});}
    for(let index=0;index<queue.length;index++){
      const entry=queue[index];let item=entry.value;
      if(typeof item==='string'){
        const text=item.trim();if(!/^[{[]/.test(text))continue;
        try{item=JSON.parse(text);}catch(ignore){failed=true;blockedEnd=true;continue;}
      }
      if(!item||typeof item!=='object')continue;
      if(entry.parents.includes(item)||entry.depth>16){failed=true;blockedEnd=true;continue;}
      if(seen.has(item))continue;seen.add(item);
      const parents=entry.parents.concat([item]);
      if(Array.isArray(item)){for(const child of item){if(queue.length>=128){failed=true;blockedEnd=true;break;}enqueue(child,entry,parents);}continue;}
      if(item.code!=null){const native=String(item.code);if(!firstCode)firstCode=native;if(native!=='3000'){failed=true;if(!failedCode)failedCode=native;if(native==='3100'||native==='9280')recordEnd=true;else blockedEnd=true;}}
      if(item.permissionDenied)blockedEnd=true;
      if(item.error||item.success===false||/^(error|failed|failure)$/i.test(String(item.status||'').trim()))failed=true;
      for(const key of includeCause?['result','details','response','output','responseText','cause']:['result','details','response','output','responseText'])if(Object.prototype.hasOwnProperty.call(item,key))enqueue(item[key],entry,parents);
    }
    return {failed,code:failedCode||firstCode,recordEnd:recordEnd&&!blockedEnd};
  }
  function responseFailed(value){return !value||typeof value!=='object'||Array.isArray(value)||scanEnvelope(value,false).failed;}
  function failureCode(value){return scanEnvelope(value,true).code;}
  // A delete may commit without returning the documented record-ID envelope.
  // Only resolved-success ambiguity may use a fresh exact-ID absence check.
  async function confirmDeletion(response,ids,verifyAbsent){
    const own=(value,key)=>Object.prototype.hasOwnProperty.call(value,key),targets=Array.isArray(ids)?ids.slice():[];
    function unconfirmed(cause){const error=new Error(cause&&cause.message||'Creator did not confirm the record change.');const native=failureCode(cause||response);if(native&&native!=='3000')error.code=native;error.raw=response;error.response=response;error.cause=cause||response;error.noReplay=true;error.uncertain=true;return error;}
    if(!targets.length||targets.length>200||targets.some(value=>typeof value!=='string'||!/^\d+$/.test(value))||new Set(targets).size!==targets.length)throw unconfirmed();
    if(!response||typeof response!=='object'||Array.isArray(response)||String(response.code)!=='3000')throw unconfirmed(response);
    const queue=[response],seen=new Set();let malformed=false;
    for(let index=0;index<queue.length&&index<4096;index++){
      let value=queue[index];if(typeof value==='string'){if(!/^[{[]/.test(value.trim()))continue;try{value=JSON.parse(value);}catch(ignore){malformed=true;continue;}}
      if(!value||typeof value!=='object')continue;if(seen.has(value))continue;seen.add(value);
      if(Array.isArray(value)){queue.push(...value.slice(0,201));continue;}
      if(value.code!=null&&String(value.code)!=='3000'||value.error||value.success===false||/^(error|failed|failure)$/i.test(String(value.status||'').trim()))throw unconfirmed(value);
      for(const key of ['result','data','details','response','output','responseText','cause','errors'])if(own(value,key))queue.push(value[key]);
    }
    if(queue.length>=4096)throw unconfirmed();
    const hasResult=own(response,'result'),results=hasResult?response.result:[response],acknowledged=new Set();
    const exact=!malformed&&!(hasResult&&own(response,'data'))&&Array.isArray(results)&&results.length===targets.length&&results.every(entry=>{
      if(!entry||typeof entry!=='object'||Array.isArray(entry)||String(entry.code)!=='3000'||own(entry,'result')||!entry.data||typeof entry.data!=='object'||Array.isArray(entry.data))return false;
      const record=entry.data.ID;if(typeof record!=='string'||!targets.includes(record)||acknowledged.has(record))return false;acknowledged.add(record);return true;
    });
    if(exact)return response;
    if(typeof verifyAbsent!=='function')throw unconfirmed();
    try{if(await verifyAbsent(targets.slice())===true)return response;}catch(cause){const error=unconfirmed();error.verificationError=cause;throw error;}
    throw unconfirmed();
  }
  // Diagnostics only. Never use text to decide whether a write succeeded or may replay.
  function failureMessage(value){
    const queue=[value],seen=new Set(),messages=[];
    function add(text){if(typeof text==='string'&&text.trim()&&!messages.includes(text.trim()))messages.push(text.trim().slice(0,800));}
    for(let index=0;index<queue.length&&index<64;index++){
      let item=queue[index];
      if(typeof item==='string'){try{item=JSON.parse(item);}catch(ignore){continue;}}
      if(!item||typeof item!=='object'||seen.has(item))continue;seen.add(item);
      if(Array.isArray(item)){queue.push(...item.slice(0,16));continue;}
      const rejected=item.code!=null&&String(item.code)!=='3000'||item.error||item.success===false||/^(error|failed|failure)$/i.test(String(item.status||'').trim());
      if(rejected){add(item.message);add(item.description);add(item.error);}
      add(item.alert_message);if(Array.isArray(item.alert_message))item.alert_message.forEach(add);
      // Validation maps are messages keyed by field link name, not saved record data.
      if(rejected&&item.data&&typeof item.data==='object'&&!Array.isArray(item.data))for(const [field,text] of Object.entries(item.data))if(field!=='ID'&&typeof text==='string')add(field+': '+text);
      for(const key of ['result','details','response','output','responseText','error','errors','cause'])if(Object.prototype.hasOwnProperty.call(item,key)&&queue.length<64)queue.push(item[key]);
    }
    const native=failureCode(value),text=messages.join(' | ').slice(0,1200);
    return text?(native&&native!=='3000'?'Creator '+native+': ':'')+text:'';
  }
  function failure(report,value,message){let native=value;try{if(value&&value.responseText)native=JSON.parse(value.responseText);}catch(ignore){}const error=new Error(message||report+': '+(native&&(native.message||native.description)||'Creator did not return a readable response.'));error.code=failureCode(value);error.permissionDenied=error.code==='2898'||!!(value&&value.permissionDenied);error.response=value;error.cause=value;return error;}
  function context(){const c=root.LMRuntime&&root.LMRuntime.current?root.LMRuntime.current():{};return String(c.environment||'UNKNOWN')+'|'+String(c.user||'')+'|'+String(c.appLinkName||'');}
  function isFetchRejection(error) {
    if (!error || error.cancelled || error.permissionDenied || error.responseText || failureCode(error)) return false;
    const noHttpResponse = error.status === 0 || error.status === '0' ||
      (error.status == null && error.name === 'TypeError');
    return noHttpResponse && String(error.message || '').trim() === 'Failed to fetch';
  }
  function invalidate(predicate){
    const match=predicate||(()=>true), cached=[], pending=[];
    // Resolve the entire scope first: a throwing predicate must not partly invalidate it.
    for(const [key,value] of cache)if(match(value.options,key))cached.push(key);
    for(const read of reads)if(match(read.options,read.key))pending.push(read);
    for(const key of cached)cache.delete(key);
    for(const read of pending){read.invalidated=true;const entry=inFlight.get(read.key);if(entry&&entry.read===read)inFlight.delete(read.key);}
    mark('cache:invalidated',{cached:cached.length,pending:pending.length});
  }
  function readAll(options){
    options={...(options||{})};
    const api=options.api||(root.ZOHO&&root.ZOHO.CREATOR&&root.ZOHO.CREATOR.DATA);
    const report=options.reportName||options.report_name;
    if(!report||!api||typeof api.getRecords!=='function'||typeof api.getRecordCount!=='function')return Promise.reject(failure(report,null,'Creator SDK v2 data bridge is unavailable.'));
    if(options.parallelExact&&!/^\(ID == \d+\)$/.test(options.criteria||''))return Promise.reject(failure(report,null,'Parallel exact reads require one captured record ID.'));
    const check=()=>{if(options.isCancelled&&options.isCancelled()){const error=failure(report,null,'Load superseded.');error.cancelled=true;throw error;}};
    try{check();}catch(error){return Promise.reject(error);}
    const fields=Array.isArray(options.fields)?options.fields.join(','):options.fields;
    options.reportName=report;
    if(Array.isArray(options.fields))options.fields=Object.freeze(options.fields.slice());
    Object.freeze(options);
    const key=JSON.stringify([context(),report,options.criteria||'',fields||'',options.cacheKey||'',...(options.countAtEnd?['count-at-end']:[]),...(options.parallelExact?['parallel-exact']:[])]);
    const existing=cache.get(key);
    if(!options.fresh&&existing&&existing.expires>Date.now())return Promise.resolve(existing.rows);
    if(!options.fresh&&inFlight.has(key)&&!options.isCancelled)return inFlight.get(key).promise;
    // A newer authoritative read may finish first; older reads may resolve, but cannot overwrite its cache.
    for(const previous of reads)if(previous.key===key)previous.invalidated=true;
    if(options.fresh){cache.delete(key);inFlight.delete(key);}
    const read={key,options,invalidated:false};reads.add(read);
    const query=options.criteria?{criteria:options.criteria}:{};
    const promise=(async()=>{
      check();
      async function counted(){let countResponse;try{countResponse=await request(report+':count',()=>{check();return api.getRecordCount({report_name:report,...query});},{readOnly:true});}catch(error){check();if(error&&error.cancelled)throw error;throw failure(report,error);}check();const rawCount=countResponse&&countResponse.result&&countResponse.result.records_count,number=Number(rawCount);if(code(countResponse)!=='3000'||responseFailed(countResponse)||(typeof rawCount!=='number'&&typeof rawCount!=='string')||(typeof rawCount==='string'&&!/^\d+$/.test(rawCount.trim()))||!Number.isSafeInteger(number)||number<0)throw failure(report,countResponse);return number;}
      // One exact-ID selection: start the independent count and full row together.
      // Both must settle successfully before any row can support a subsequent write.
      if(options.parallelExact){
        const config={report_name:report,max_records:1000,field_config:fields?'custom':'all',...query};if(fields)config.fields=fields;
        const recordTask=request(report+':records',()=>{check();return api.getRecords(config);},{readOnly:true}).catch(error=>{check();if(error&&error.cancelled)throw error;if(scanEnvelope(error,true).recordEnd)return error;throw failure(report,error);});
        const [expected,response]=await Promise.all([counted(),recordTask]);check();
        const empty=scanEnvelope(response,true).recordEnd;
        if(!empty&&(code(response)!=='3000'||responseFailed(response)||!Array.isArray(response.data)))throw failure(report,response);
        const rows=empty?[]:response.data,id=options.criteria.match(/^\(ID == (\d+)\)$/)[1];
        if(expected>1||rows.length!==expected||rows.some(row=>!row||typeof row.ID!=='string'||row.ID!==id)||response.record_cursor||response.headers&&response.headers.record_cursor)throw failure(report,response,report+': exact record identity/count could not be verified.');
        if(options.onProgress)options.onProgress({report,page:1,count:rows.length,expected,done:true});
        if(options.ttlMs>0&&!read.invalidated)cache.set(key,{options,rows,expires:Date.now()+options.ttlMs});
        return rows;
      }
      let expected;
      if(!options.countAtEnd){
        let countResponse;
        try{countResponse=await request(report+':count',()=>{check();return api.getRecordCount({report_name:report,...query});},{readOnly:true});}catch(error){check();if(error&&error.cancelled)throw error;throw failure(report,error);}check();
        const rawCount=countResponse&&countResponse.result&&countResponse.result.records_count;
        expected=Number(rawCount);
        if(code(countResponse)!=='3000'||responseFailed(countResponse)||(typeof rawCount!=='number'&&typeof rawCount!=='string')||(typeof rawCount==='string'&&!/^\d+$/.test(rawCount.trim()))||!Number.isSafeInteger(expected)||expected<0)throw failure(report,countResponse);
      }
      const rows=[],ids=new Set(),cursors=new Set();let cursor='';
      const finish=(response)=>{check();if(rows.length!==expected)throw failure(report,response,report+': loaded '+rows.length+' of '+expected+' records. Refresh to retry a complete snapshot.');if(options.onProgress)options.onProgress({report,page:pages,count:rows.length,expected,done:true});if(options.ttlMs>0&&!read.invalidated)cache.set(key,{options,rows,expires:Date.now()+options.ttlMs});return rows;};
      const complete=options.countAtEnd?async response=>{expected=await counted();return finish(response);}:finish;
      let pages=0, retryPageFetch=options.retryPageFetch===true;
      if(expected===0)return finish();
      for(pages=1;pages<=(options.countAtEnd?10000:Math.ceil(expected/200)+1);pages++){
        check();const config={report_name:report,max_records:1000,field_config:fields?'custom':'all',...query};if(fields)config.fields=fields;if(cursor)config.record_cursor=cursor;
        const requestPage=()=>request(report+':records',()=>{check();return api.getRecords({...config});},{readOnly:true});
        let response;
        try {
          try {
            response=await requestPage();
          } catch(error) {
            if (!retryPageFetch || !isFetchRejection(error)) throw error;
            check();
            // Retry only the rejected page, once per snapshot, before consuming any rows from it.
            retryPageFetch=false;
            mark('creator:read-fetch-retry',{report,page:pages});
            await new Promise(resolve=>root.setTimeout(resolve,1000));
            check();
            response=await requestPage();
          }
        } catch(error) {
          check();
          if(error&&error.cancelled)throw error;
          if(scanEnvelope(error,true).recordEnd)return complete(error);
          throw failure(report,error);
        }
        check();if(scanEnvelope(response,true).recordEnd)return complete(response);
        if(code(response)!=='3000'||responseFailed(response)||!Array.isArray(response.data))throw failure(report,response);
        for(const row of response.data){const rawId=row&&row.ID,id=rawId==null?'':String(rawId);if(!id.trim()||(typeof rawId==='number'&&!Number.isSafeInteger(rawId))||ids.has(id))throw failure(report,response,report+': missing, unsafe, or duplicate record ID across pages. Refresh to retry.');ids.add(id);rows.push(row);}
        if(options.onProgress)options.onProgress({report,page:pages,count:rows.length,expected,done:false});
        const next=response.record_cursor||(response.headers&&response.headers.record_cursor)||'';
        if(!next)return complete(response);if(cursors.has(String(next)))throw failure(report,response,report+': repeated pagination cursor.');cursors.add(String(next));cursor=String(next);
      }
      throw failure(report,null,report+': pagination did not complete.');
    })();
    if(!options.isCancelled)inFlight.set(key,{promise,read});
    const cleanup=()=>{reads.delete(read);const entry=inFlight.get(key);if(entry&&entry.promise===promise)inFlight.delete(key);publish();};
    promise.then(cleanup,cleanup);
    return promise;
  }
  root.LMPerf=Object.freeze({mark,start,end,timed,snapshot});
  root.LMData=Object.freeze({readAll,request,invalidate,code,failure,responseFailed,failureCode,failureMessage,confirmDeletion,configure(options){if(options&&Number.isInteger(options.concurrency)&&options.concurrency>0&&options.concurrency<=6)concurrency=options.concurrency;if(options&&Number.isInteger(options.maxRequestsPerMinute)&&options.maxRequestsPerMinute>=0&&options.maxRequestsPerMinute<=50)maxRequestsPerMinute=options.maxRequestsPerMinute;if(options&&typeof options.readRetryOnThrottle==='boolean')readRetryOnThrottle=options.readRetryOnThrottle;pump();}});
  mark('adapter:ready');
})(typeof window==='undefined'?globalThis:window);
