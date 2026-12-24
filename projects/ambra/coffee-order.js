(() => {
 'use strict';
 const dialog=document.querySelector('#coffee-order'),form=document.querySelector('#coffee-order-form');
 if(!dialog||!form)return;
 const items={espresso:['Эспрессо',180],americano:['Американо',190],cappuccino:['Капучино',240],latte:['Латте',260],'flat-white':['Флэт уайт',270],macchiato:['Макиато',200],raf:['Раф',290],mocha:['Мокко',310],'iced-latte':['Айс-латте',280],glace:['Гляссе',320]};
 const item=form.elements.namedItem('item'),quantity=form.elements.namedItem('quantity'),status=document.querySelector('#coffee-order-status'),submit=form.querySelector('[type=submit]');
 function total(){document.querySelector('#coffee-order-total').textContent='Сумма по демо-меню: '+(items[item.value][1]*Number(quantity.value)).toLocaleString('ru-RU')+' ₽';}
 item.addEventListener('change',total);quantity.addEventListener('input',total);total();
 let opener;
 function openOrder(button, drink){
  opener=button;status.textContent='';
  if(items[drink]){item.value=drink;quantity.value='1';total();}
  if(!dialog.open)dialog.showModal();
 }
 document.addEventListener('click',event=>{const button=event.target.closest('[data-coffee-order]');if(button)openOrder(button,button.dataset.coffeeOrder);});
 document.addEventListener('coffee-order-open',event=>openOrder(event.detail.opener,event.detail.item));
 dialog.querySelector('[data-order-close]').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 if(location.hash==='#order')dialog.showModal();
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(submit.disabled||!form.reportValidity())return;
  const fields=new FormData(form);submit.disabled=true;submit.textContent='Отправляем…';status.textContent='';
  try{const result=await window.PortfolioTelegram.submit('ambra',form,{item:fields.get('item'),quantity:Number(fields.get('quantity')),pickup:fields.get('pickup'),name:fields.get('name'),contact:fields.get('contact'),note:fields.get('note'),website:fields.get('website'),consent:fields.get('consent')==='on'});
   if(result){status.textContent='Демо-заказ № '+result.reference+' отправлен автору портфолио в Telegram. Реальный заказ не создаётся.';form.reset();total();}
  }catch(error){status.textContent=error.message+' Демо-заказ не подтверждён.';}
  finally{submit.disabled=false;submit.textContent='Отправить демо-заказ';}
 });
})();

