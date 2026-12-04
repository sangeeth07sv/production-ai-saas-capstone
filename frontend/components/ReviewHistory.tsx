"use client";
import { useState, type FormEvent } from "react";

const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
type Review = {id:string;predicted:string;decision:string;reviewed_at:string};

export default function ReviewHistory({ predicted, decision }: {predicted?:string;decision:string}) {
 const [token, setToken] = useState("");
 const [rows, setRows] = useState<Review[]>([]);
 const [message, setMessage] = useState("");
 const [busy, setBusy] = useState(false);
 const [register, setRegister] = useState(false);
 async function request(path:string, accessToken:string, data?:unknown) {
  if (!endpoint || !publicKey) throw new Error("Account access is unavailable on this deployment.");
  const response = await fetch(endpoint+path, {
   method: data ? "POST" : "GET",
   headers: {apikey: publicKey, "Content-Type":"application/json", ...(accessToken ? {Authorization:"Bearer "+accessToken} : {})},
   body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("The request failed. Check your details or sign in again.");
  return response.status === 201 || response.status === 204 ? null : response.json();
 }
 async function refresh(accessToken:string) {
  setRows(await request("/rest/v1/review_desk_reviews?select=id,predicted,decision,reviewed_at&order=reviewed_at.desc&limit=20", accessToken));
 }
 async function authenticate(e:FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  setBusy(true);setMessage("");
  try {
   const data = await request(register ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password", "", {email:form.get("email"),password:form.get("password")});
   if (register) {setRegister(false);setMessage("Check your email to confirm your account, then sign in.");return;}
   if (!data?.access_token) throw new Error("No sign-in session was returned.");
   setToken(data.access_token);
   await refresh(data.access_token);
   setMessage("Signed in.");
  } catch (e) {setMessage(e instanceof Error ? e.message : "Sign-in failed.");}
  finally {setBusy(false);}
 }
 async function save() {
  if (!predicted || decision === "Pending") return;
  setBusy(true);setMessage("");
  try {
   await request("/rest/v1/review_desk_reviews",token,{predicted,decision});
   setMessage("Review saved.");
   await refresh(token);
  } catch {setMessage("Could not confirm the saved review. Sign in again to check your history.");}
  finally {setBusy(false);}
 }
 return <section><h2>Private review history</h2>
  {!token ? <><p>Sign in to save routing decisions. Ticket contents stay out of history.</p><form onSubmit={authenticate}>
   <label>Email<input type="email" name="email" autoComplete="email" required /></label>
   <label>Password<input type="password" name="password" minLength={8} autoComplete={register?"new-password":"current-password"} required /></label>
   <button disabled={busy}>{register?"Create account":"Sign in"}</button>
   <button type="button" onClick={()=>setRegister(!register)}>{register?"Use an existing account":"Create an account"}</button>
  </form></> : <><button disabled={busy || !predicted || decision==="Pending"} onClick={save}>Save review</button>
   <button disabled={busy} onClick={()=>{setToken("");setRows([]);setMessage("Signed out.");}}>Sign out</button>
   {rows.length ? <ul>{rows.map(r=><li key={r.id}>{r.predicted} → {r.decision} · {new Date(r.reviewed_at).toLocaleString()}</li>)}</ul> : <p>No saved reviews yet.</p>}
  </>}
  <p role="status">{message}</p></section>;
}
