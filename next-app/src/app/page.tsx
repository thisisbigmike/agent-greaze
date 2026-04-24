"use client";

import { useState, useRef, useEffect } from "react";
import { Message } from "@/types";

const SUGGESTED = [
  "Send $50 USDC to my mum in Lagos",
  "What's the current USDC → Naira rate?",
  "Send $100 to +2348012345678",
  "How does Agent Greaze work?",
];

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "Ẹ káàbọ̀! 👋 I'm Agent Greaze — your Solana remittance agent. I help you send USDC home to Nigeria instantly, with real Naira payouts.\n\nConnect your wallet and tell me who you want to send to.",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [walletConnected] = useState(false);
  const [walletAddress] = useState<string | undefined>(undefined);
  const [pendingTransfer, setPendingTransfer] = useState<{claimCode:string;recipientName?:string;usdcAmount:number;ngnAmount:number} | null>(null);
  const [rate, setRate] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  useEffect(() => {
    fetch("/api/rates").then(r=>r.json()).then(d=>setRate(d.usdcToNgn)).catch(()=>{});
  }, []);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: text.trim(), timestamp: Date.now() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated.map(m=>({role:m.role,content:m.content})), walletConnected, walletAddress }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "assistant", content: data.text, timestamp: Date.now(), action: data.action }]);
      if (data.action?.type === "send_usdc" && data.action.transfer) {
        setPendingTransfer({ claimCode: data.action.transfer.claimCode, recipientName: data.action.transfer.recipientName, usdcAmount: data.action.transfer.usdcAmount, ngnAmount: data.action.transfer.ngnAmount });
      }
      if (data.action?.type === "get_rate" && data.action.rate) setRate(data.action.rate.usdcToNgn ?? data.action.rate);
    } catch {
      setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "assistant", content: "Something went wrong. Please try again.", timestamp: Date.now() }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{--g:#00e87a;--gdim:#00b85f;--gg:rgba(0,232,122,0.15);--bg:#080c0a;--s:#0d1410;--s2:#131a15;--b:rgba(0,232,122,0.12);--bb:rgba(0,232,122,0.3);--t:#e8f0ea;--td:#6b8070}
        body{background:var(--bg);color:var(--t);font-family:'DM Sans',sans-serif;min-height:100vh}
        .layout{display:grid;grid-template-columns:270px 1fr;height:100vh;max-width:1160px;margin:0 auto}
        .sidebar{border-right:1px solid var(--b);padding:28px 22px;display:flex;flex-direction:column;gap:28px;background:var(--s);overflow-y:auto}
        .logo-flag{display:flex;height:4px;width:32px;border-radius:2px;overflow:hidden;margin-bottom:10px}
        .fg{flex:1;background:#008751}.fw{flex:1;background:#f0f4f1}
        .logo-name{font-family:'Syne',sans-serif;font-weight:800;font-size:21px;letter-spacing:-.5px}
        .logo-name span{color:var(--g)}
        .logo-tag{font-size:10px;color:var(--td);letter-spacing:.08em;text-transform:uppercase;font-family:'DM Mono',monospace}
        .rate-box{background:var(--s2);border:1px solid var(--b);border-radius:10px;padding:14px 16px}
        .rl{font-size:10px;color:var(--td);letter-spacing:.1em;text-transform:uppercase;font-family:'DM Mono',monospace;margin-bottom:6px}
        .rv{font-family:'DM Mono',monospace;font-size:20px;color:var(--g);font-weight:500}
        .rs{font-size:11px;color:var(--td);margin-top:2px}
        .wbtn{border:1px solid var(--bb);background:transparent;color:var(--g);font-family:'DM Mono',monospace;font-size:12px;padding:10px 14px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:8px;transition:all .2s;width:100%}
        .wbtn:hover{background:var(--gg)}
        .wd{width:8px;height:8px;border-radius:50%;background:var(--td);flex-shrink:0}
        .wd.on{background:var(--g);box-shadow:0 0 6px var(--g)}
        .how h3{font-size:10px;color:var(--td);letter-spacing:.1em;text-transform:uppercase;font-family:'DM Mono',monospace;margin-bottom:10px}
        .step{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}
        .sn{width:20px;height:20px;border-radius:50%;border:1px solid var(--bb);display:flex;align-items:center;justify-content:center;font-size:10px;font-family:'DM Mono',monospace;color:var(--g);flex-shrink:0;margin-top:1px}
        .st{font-size:12px;color:var(--td);line-height:1.5}
        .built{margin-top:auto;font-size:10px;color:var(--td);font-family:'DM Mono',monospace;display:flex;align-items:center;gap:5px}
        .sol{background:linear-gradient(135deg,#9945ff,#14f195);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:600}
        .chat{display:flex;flex-direction:column;height:100vh;overflow:hidden}
        .ch{padding:18px 28px;border-bottom:1px solid var(--b);display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
        .cht{font-family:'Syne',sans-serif;font-weight:700;font-size:15px}
        .pill{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--g);font-family:'DM Mono',monospace;background:var(--gg);border:1px solid var(--bb);padding:4px 10px;border-radius:20px}
        .pulse{width:6px;height:6px;border-radius:50%;background:var(--g);animation:pulse 2s infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.8)}}
        .msgs{flex:1;overflow-y:auto;padding:24px 28px;display:flex;flex-direction:column;gap:18px;scrollbar-width:thin;scrollbar-color:var(--b) transparent}
        .mr{display:flex;gap:10px;align-items:flex-start;animation:fu .3s ease both}
        @keyframes fu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .mr.user{flex-direction:row-reverse}
        .av{width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0;background:var(--s2);border:1px solid var(--b)}
        .av.ai{background:var(--gg);border-color:var(--bb);color:var(--g);font-family:'DM Mono',monospace;font-size:10px;font-weight:600}
        .bub{max-width:66%;padding:11px 15px;border-radius:12px;font-size:13.5px;line-height:1.65;white-space:pre-wrap}
        .bub.ai{background:var(--s2);border:1px solid var(--b);color:var(--t);border-top-left-radius:4px}
        .bub.user{background:var(--g);color:#000;font-weight:500;border-top-right-radius:4px}
        .mt{font-size:10px;color:var(--td);font-family:'DM Mono',monospace;margin-top:3px;text-align:right}
        .tc{background:var(--s2);border:1px solid var(--g);border-radius:12px;padding:14px 18px;margin-top:10px;max-width:300px}
        .tch{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--g);font-family:'DM Mono',monospace;margin-bottom:8px}
        .ta{font-family:'Syne',sans-serif;font-size:22px;font-weight:700;margin-bottom:3px}
        .tn{font-size:12px;color:var(--td);font-family:'DM Mono',monospace;margin-bottom:10px}
        .cc{background:var(--bg);border:1px dashed var(--bb);border-radius:8px;padding:9px 12px;font-family:'DM Mono',monospace;font-size:17px;letter-spacing:.15em;color:var(--g);text-align:center;margin-bottom:6px}
        .cch{font-size:11px;color:var(--td);text-align:center}
        .typing{display:flex;align-items:center;gap:4px;padding:11px 15px;background:var(--s2);border:1px solid var(--b);border-radius:12px;border-top-left-radius:4px;width:fit-content}
        .dot{width:6px;height:6px;border-radius:50%;background:var(--g);animation:bounce 1.2s infinite}
        .dot:nth-child(2){animation-delay:.2s}.dot:nth-child(3){animation-delay:.4s}
        @keyframes bounce{0%,60%,100%{transform:translateY(0);opacity:.6}30%{transform:translateY(-5px);opacity:1}}
        .banner{margin:0 28px 8px;background:rgba(0,232,122,.08);border:1px solid rgba(0,232,122,.3);border-radius:10px;padding:11px 16px;display:flex;align-items:center;justify-content:space-between;font-size:13px;flex-shrink:0}
        .cl-link{background:var(--g);color:#000;padding:5px 12px;border-radius:6px;font-size:12px;font-weight:600;text-decoration:none;font-family:'DM Mono',monospace}
        .sugg{padding:0 28px 14px;display:flex;gap:8px;flex-wrap:wrap;flex-shrink:0}
        .chip{border:1px solid var(--b);background:transparent;color:var(--td);font-size:12px;padding:6px 12px;border-radius:20px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s;white-space:nowrap}
        .chip:hover{border-color:var(--bb);color:var(--g);background:var(--gg)}
        .input-area{padding:14px 28px 22px;flex-shrink:0;border-top:1px solid var(--b)}
        .iw{display:flex;align-items:flex-end;gap:10px;background:var(--s2);border:1px solid var(--b);border-radius:12px;padding:10px 12px;transition:border-color .2s}
        .iw:focus-within{border-color:var(--bb)}
        .iw textarea{flex:1;background:transparent;border:none;outline:none;color:var(--t);font-size:13.5px;font-family:'DM Sans',sans-serif;resize:none;min-height:22px;max-height:120px;line-height:1.5}
        .iw textarea::placeholder{color:var(--td)}
        .sb{width:34px;height:34px;border-radius:8px;background:var(--g);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s;color:#000}
        .sb:hover{background:var(--gdim);transform:scale(1.05)}.sb:disabled{opacity:.4;cursor:not-allowed;transform:none}
        @media(max-width:768px){.layout{grid-template-columns:1fr}.sidebar{display:none}}
      `}</style>

      <div className="layout">
        <aside className="sidebar">
          <div>
            <div className="logo-flag"><div className="fg"/><div className="fw"/><div className="fg"/></div>
            <div className="logo-name">Agent<span>Greaze</span></div>
            <div className="logo-tag">Solana Remittance Agent</div>
          </div>

          <div className="rate-box">
            <div className="rl">Live Rate</div>
            <div className="rv">{rate ? `₦${rate.toLocaleString("en-NG",{maximumFractionDigits:0})}` : "—"}</div>
            <div className="rs">per 1 USDC</div>
          </div>

          <button className="wbtn">
            <div className={`wd ${walletConnected?"on":""}`}/>
            {walletConnected ? walletAddress?.slice(0,4)+"..."+walletAddress?.slice(-4) : "Connect Wallet"}
          </button>

          <div className="how">
            <h3>How it works</h3>
            {["Connect your Solana wallet","Tell me who to send USDC to","Confirm the on-chain transaction","Recipient claims Naira instantly"].map((t,i)=>(
              <div className="step" key={i}><div className="sn">{i+1}</div><div className="st">{t}</div></div>
            ))}
          </div>

          <div className="built">
            <span>Built on</span><span className="sol">Solana</span><span>· Powered by Gemini</span>
          </div>
        </aside>

        <div className="chat">
          <div className="ch">
            <div className="cht">Remittance Agent</div>
            <div className="pill"><div className="pulse"/>Online</div>
          </div>

          <div className="msgs">
            {messages.map(msg=>(
              <div key={msg.id} className={`mr ${msg.role}`}>
                <div className={`av ${msg.role==="assistant"?"ai":""}`}>{msg.role==="assistant"?"NR":"👤"}</div>
                <div>
                  <div className={`bub ${msg.role==="assistant"?"ai":"user"}`}>{msg.content}</div>
                  {msg.role==="assistant" && msg.action?.type==="send_usdc" && (msg.action as any).transfer && (
                    <div className="tc">
                      <div className="tch">Transfer Ready</div>
                      <div className="ta">{(msg.action as any).transfer.usdcAmount} USDC</div>
                      <div className="tn">≈ ₦{Math.round((msg.action as any).transfer.ngnAmount).toLocaleString()} NGN</div>
                      <div className="cc">{(msg.action as any).transfer.claimCode}</div>
                      <div className="cch">Share this code with recipient to claim</div>
                    </div>
                  )}
                  <div className="mt">{formatTime(msg.timestamp)}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="mr">
                <div className="av ai">NR</div>
                <div className="typing"><div className="dot"/><div className="dot"/><div className="dot"/></div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {pendingTransfer && (
            <div className="banner">
              <div>
                <span style={{color:"var(--g)",fontFamily:"'DM Mono',monospace",fontWeight:600}}>{pendingTransfer.usdcAmount} USDC</span>
                <span style={{color:"var(--td)",margin:"0 8px"}}>→</span>
                <span>{pendingTransfer.recipientName??"Recipient"}</span>
                <span style={{color:"var(--td)",marginLeft:"8px",fontFamily:"'DM Mono',monospace",fontSize:"11px"}}>CODE: {pendingTransfer.claimCode}</span>
              </div>
              <a className="cl-link" href={`/claim?code=${pendingTransfer.claimCode}`} target="_blank" rel="noopener noreferrer">Claim Link →</a>
            </div>
          )}

          {messages.length<=1 && (
            <div className="sugg">
              {SUGGESTED.map(s=><button key={s} className="chip" onClick={()=>sendMessage(s)}>{s}</button>)}
            </div>
          )}

          <div className="input-area">
            <div className="iw">
              <textarea
                ref={inputRef}
                rows={1}
                placeholder="Tell me who to send money to..."
                value={input}
                onChange={e=>{setInput(e.target.value);e.target.style.height="auto";e.target.style.height=e.target.scrollHeight+"px"}}
                onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage(input)}}}
              />
              <button className="sb" onClick={()=>sendMessage(input)} disabled={loading||!input.trim()}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M14 8L2 2l2.5 6L2 14l12-6z" fill="currentColor"/></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
