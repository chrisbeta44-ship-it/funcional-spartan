/* Regras puras do protótipo: partilhadas pela interface e pelos testes locais. */
(function(root){
  const csvCell=value=>`"${String(value??'').replace(/"/g,'""')}"`;
  function evaluateAccess(member,day){
    if(!member)return{result:'Negado',reason:'Aluno não localizado'};
    if(member.status!=='Ativo')return{result:'Negado',reason:'Cadastro inativo'};
    if(member.contractValidUntil&&member.contractValidUntil<day)return{result:'Negado',reason:'Contrato vencido'};
    return{result:'Autorizado',reason:'Cadastro e contrato válidos'};
  }
  function summarize(db,day){
    const active=(db.members||[]).filter(m=>m.status==='Ativo');
    const sales=(db.transactions||[]).filter(t=>['Venda','Cobrança'].includes(t.kind)&&t.status==='Pago'&&(t.date||'').slice(0,7)===day.slice(0,7));
    const plans={};active.forEach(m=>{const p=m.plan||'Sem plano';plans[p]=(plans[p]||0)+1});
    return{active:active.length,newToday:(db.members||[]).filter(m=>m.createdAt===day).length,
      checkinsToday:(db.accessEvents||[]).filter(e=>e.result==='Autorizado'&&e.date.slice(0,10)===day).length,
      monthlySales:sales.reduce((n,t)=>n+Number(t.amount||0),0),plans};
  }
  function toCSV(rows){
    if(!rows.length)return'';
    const keys=Object.keys(rows[0]);
    return'\ufeff'+[keys.map(csvCell).join(';'),...rows.map(row=>keys.map(key=>csvCell(row[key])).join(';'))].join('\r\n');
  }
  const api={evaluateAccess,summarize,toCSV};
  root.SpartanDomain=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
