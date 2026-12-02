"use client";
import { useState, type FormEvent } from "react";
export default function Home(){
 const [result,setResult]=useState<{"label":string;"evidence":string[]} | null>(null);
 const [review,setReview]=useState("Pending");
 const [status,setStatus]=useState("");
 const [busy,setBusy]=useState(false);
 async function run(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setStatus("");setResult(null);setReview("Pending");
  const form=new FormData(e.currentTarget);
  try {
   const response=await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")+"/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:form.get('text')}),signal:AbortSignal.timeout(90000)});
   if(!response.ok) throw Error("Request failed");
   setResult(await response.json());
  } catch {setStatus("Could not analyze the sample. Check the API connection and try again.");}
  finally {setBusy(false);}
 }
 return <main><header>AI ENGINEERING / 60</header><h1>Review Desk</h1><p>Route customer requests. Review the model’s evidence and correct its decision.</p><div className="grid"><form onSubmit={run}><h2>Try a sample</h2><label>Customer request<textarea name="text" required minLength={3} maxLength={2000} defaultValue="I was charged twice. Please refund the payment." /></label><button disabled={busy}>{busy?"Analyzing…":"Run analysis"}</button><p role="status">{status}</p></form><section><h2>Review workspace</h2>{result ? <><h3>{result.label}</h3><p>Matched terms: {result.evidence.join(", ") || "No decisive evidence"}</p><label>Human review<select value={review} onChange={e=>setReview(e.target.value)}><option>Pending</option><option>Billing</option><option>Access</option><option>Technical</option></select></label><p>Reviewer decision: {review}</p></> : <p>Run the sample to see results here.</p>}</section></div><footer>Synthetic support tickets. Reviews are held in this page.</footer></main>;
}
