// =========================
// Learn2Earn Chatbot (Local Flask API)
// =========================
(function initLearn2EarnChatbot(){
  const $ = (s, r=document) => r.querySelector(s);

  const toggleBtn = $("#chatToggle");
  const chatWindow = $("#chatWindow");
  const closeBtn = $("#chatClose");
  const chatBody = $("#chatBody");
  const chatForm = $("#chatForm");
  const chatText = $("#chatText");
  const suggestions = $("#chatSuggestions");

  if(!toggleBtn || !chatWindow) return;

  const getCoins = () => Number(document.querySelector("#coinsValue")?.textContent || 0);
  const getLevel = () => Number(document.querySelector("#levelValue")?.textContent || 0);
  const getTrack = () => (document.querySelector("#trackValue")?.textContent || "Full Stack").trim();

  function nowTime(){
    const d = new Date();
    return d.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
  }

  function escapeHTML(str){
    return String(str)
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll('"',"&quot;")
      .replaceAll("'","&#039;");
  }

  function addMessage(text, who="bot"){
    const div = document.createElement("div");
    div.className = `fl-msg ${who}`;
    div.innerHTML = `
      <div>${escapeHTML(text).replace(/\n/g,"<br/>")}</div>
      <small>${nowTime()}</small>
    `;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function openChat(){
    chatWindow.classList.remove("hidden");
    toggleBtn.setAttribute("aria-expanded","true");
    if(chatBody.childElementCount === 0){
      addMessage("Hi! I'm the Learn2Earn Assistant. Ask me about courses, coins, quizzes, rewards, or freelance jobs.");
      addMessage(`Track: ${getTrack()} • Level: ${getLevel()}% • Coins: ${getCoins()}`);
    }
    setTimeout(()=> chatText?.focus(), 50);
  }

  function closeChat(){
    chatWindow.classList.add("hidden");
    toggleBtn.setAttribute("aria-expanded","false");
  }

  toggleBtn.addEventListener("click", ()=>{
    const isOpen = !chatWindow.classList.contains("hidden");
    if(isOpen) closeChat();
    else openChat();
  });

  closeBtn?.addEventListener("click", closeChat);

  suggestions?.addEventListener("click", (e)=>{
    const chip = e.target.closest(".fl-chip");
    if(!chip) return;
    const txt = chip.getAttribute("data-say") || chip.textContent;
    sendUserMessage(txt);
  });

  chatForm?.addEventListener("submit", (e)=>{
    e.preventDefault();
    const text = (chatText.value || "").trim();
    if(!text) return;
    chatText.value = "";
    sendUserMessage(text);
  });

  function getContext(){
    if(window.getLearn2EarnChatContext){
      try{ return window.getLearn2EarnChatContext(); }
      catch(err){ return {}; }
    }
    return {};
  }

  async function sendUserMessage(text){
    addMessage(text, "user");

    const local = localAnswer(text);
    if(local){
      addMessage(local, "bot");
      return;
    }

    addMessage("Thinking…", "bot");
    const thinkingBubble = chatBody.lastElementChild;

    try{
      const reply = await callLocalAI(text);
      thinkingBubble.remove();
      addMessage(reply || "No response.", "bot");
    }catch(err){
      thinkingBubble.remove();
      const fallback = localAnswer(text);
      if(fallback){
        addMessage(`AI offline — ${fallback}`, "bot");
      }else{
        addMessage("AI offline. Ask about modules, coins, market, or freelance jobs.", "bot");
      }
      console.error("Local AI error:", err);
    }
  }

  function localAnswer(text){
    const q = text.toLowerCase();
    const ctx = getContext();
    const coins = ctx.coins ?? getCoins();
    const level = ctx.level ?? getLevel();
    const track = ctx.user?.track || getTrack();

    if(q.includes("coins") || q.includes("coin")){
      return `You currently have ${coins} coins.\nEarn coins by watching sections (+5), passing quizzes (+5), completing modules (+5), taking jobs (+5), and completing jobs (+10).`;
    }
    if(q.includes("level") || q.includes("progress")){
      return `Your level is ${level}%.\nFreelance unlocks at 60%+ (demo).`;
    }
    if(q.includes("track")){
      return `Your current track is ${track}.`;
    }
    if(q.includes("unlock") || q.includes("css")){
      return "Unlock CSS by completing all HTML sections and passing the HTML quiz (>= 60%).";
    }
    if(q.includes("freelance") || q.includes("job")){
      if(level >= 60) return "Freelance unlocked. Go to Learn2Earn Freelance and take a job to earn coins.";
      return "Freelance locked. Reach 60%+ by completing learning sections and quizzes.";
    }
    if(q.includes("redeem") || q.includes("discount") || q.includes("market") || q.includes("afford")){
      const offers = ctx.market?.offers || [];
      const affordable = offers.filter(o => o.affordable && !o.redeemed);
      if(!affordable.length){
        return `You do not have enough coins to redeem an offer yet. Current coins: ${coins}.`;
      }
      const top = affordable
        .sort((a,b)=> b.discount - a.discount)
        .slice(0,3);
      const list = top.map(o => `${o.name} (${o.discount}% off, ${o.coinCost} coins)`).join("\n");
      return `Top offers you can redeem right now:\n${list}`;
    }
    return null;
  }

  // =========================
  // Local Flask API call
  // =========================
  async function callLocalAI(userText){
    const context = getContext();

    const res = await fetch("http://127.0.0.1:5050/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: userText,
        context: JSON.stringify(context)
      })
    });

    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await res.json()
      : { ok: false, error: await res.text() };

    if(!res.ok || !data.ok){
      throw new Error(data?.error || "Local API error");
    }

    return data.reply;
  }
})();
