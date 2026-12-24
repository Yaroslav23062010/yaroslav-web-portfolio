(() => {
  'use strict';
  const API='https://portfolio-ambra-kharakter-bots.bubblycoot19.chatgpt.site';
  const pending=new WeakMap();
  async function submit(tenant,form,details){
    if(pending.get(form)?.sending)return null;
    const previous=pending.get(form),fingerprint=JSON.stringify(details);
    const id=previous?.fingerprint===fingerprint?previous.id:crypto.randomUUID();
    pending.set(form,{id,fingerprint,sending:true});
    try{
      const response=await fetch(API+'/api/requests/'+tenant,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...details,requestId:id}),signal:AbortSignal.timeout(18000)});
      const data=await response.json();
      if(!response.ok||!data.ok)throw new Error(data.error||'Не удалось отправить. Попробуйте ещё раз.');
      pending.delete(form);return data;
    }catch(error){throw new Error(error.name==='TimeoutError'?'Telegram пока не ответил. Проверьте соединение и повторите отправку.':error.message||'Не удалось отправить заявку.');}
    finally{const state=pending.get(form);if(state)state.sending=false;}
  }
  window.PortfolioTelegram={submit};
})();
