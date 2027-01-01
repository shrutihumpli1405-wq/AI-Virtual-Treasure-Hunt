// Runs on Cloudflare Workers with a Workers AI binding named AI
const SITE='https://YOUR-USERNAME.github.io'; // change this, no slash at the end
export default {
  async fetch(request, env) {
    const cors={'Access-Control-Allow-Origin':SITE};
    if(request.method!=='POST'||request.headers.get('Origin')!==SITE)
      return new Response('Not allowed',{status:403,headers:cors});
    const {riddle,answer,guess}=await request.json();
    const out=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{
      messages:[
        {role:'system',content:'You are a castle wizard. Give one short hint, under 25 words. Never say or spell the answer.'},
        {role:'user',content:`Riddle: ${String(riddle).slice(0,200)}\nAnswer: ${String(answer).slice(0,30)}\nPlayer guessed: ${String(guess).slice(0,30)}`}
      ],
      max_tokens:600
    });
    const hint=out.response||out.choices?.[0]?.message?.content||'';
    return Response.json({hint},{headers:cors});
  }
};
