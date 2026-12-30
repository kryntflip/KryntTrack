/* Super Krynt chat — isolated, with natural-language matching and a typing indicator. */
(function () {
  function initSuperKryntChat() {
    const panel = document.getElementById("kryntChatPanel");
    const input = document.getElementById("kryntChatInput");
    const messages = document.getElementById("kryntChatMessages");
    const form = document.getElementById("kryntChatForm");
    if (!panel || !input || !messages || !form || panel.dataset.chatReady === "true") return;
    panel.dataset.chatReady = "true";

    const knowledge = [
      { keys:["overview","dashboard","home","summary","main page","start page","financial picture","how am i doing","my finances","money situation","balance summary"], answer:"The Overview is your financial summary. It shows Total Balance, Total Income, Total Expenses, active Savings Goals, You Owe, and Owed to You. It also includes recent transactions, a savings-goal preview, Monthly Overview, and Year Overview." },
      { keys:["digital bank","digital banks","banks","wallet","wallets","account","accounts","gcash","maya","gotyme","maribank","cash wallet","bank account","where is my money","my money"], answer:"Digital Banks is the wallet area. Open a wallet to see its balance and activity, then record income, expenses, or transfers there. The Digital Banking Directory is currently a coming-soon placeholder." },
      { keys:["transaction","transactions","history","income","expense","expenses","transfer","date","time","sort","spent","spending","earnings","salary","cash in","cash out","money in","money out","record money","where did my money go","recent activity","payment record"], answer:"Transactions are recorded as Income, Expense, or Transfer inside the relevant wallet. You can set a date and time. History is ordered newest first using the transaction date/time, and seconds are not displayed. Transfers move money between your own wallets and are excluded from income and expense totals. A new wallet's opening balance above zero is recorded as an Initial Deposit." },
      { keys:["saving goal","savings goal","savings","save money","goal","goals","piggy","withdraw","deposit","target date","target amount","ipon","ipunan","tabi","set aside","save up","progress","how much should i save","deadline"], answer:"Savings Goals let you set a target amount and target date. Each goal shows progress, remaining amount, days remaining, and the saving pace needed daily, weekly, or monthly. Use Add Savings or Withdraw inside the specific goal; every change is kept in that goal's own transaction history. This does not directly change your wallet balance." },
      { keys:["debt","debts","owe","owed","utang","loan","borrow","lender","billease","tala","maya credit","installment","installments","monthly payment","pay someone","collect","collection","someone owes me","i owe","pay back","remaining balance","due date"], answer:"Debt Tracker separates You Owe (money you need to pay) from Owed to You (money you need to collect). Add a platform or person's name, amount, due date, and note. Choose a one-time payment or an installment plan with your own number of months and monthly amount. Partial payments or collections update the remaining balance and stay in the debt's payment history. Debt records are separate from wallet balances. Supported platforms include BillEase, GCash, GoTyme Bank, Home Credit, MariBank, Maya, Pag-IBIG Fund, Salmon, Shopee, Skyro, Tala, TikTok, and Other / Personal." },
      { keys:["monthly overview","monthly report","month","this month","per month","year overview","yearly","annual","whole year","per year","report","breakdown","totals"], answer:"Monthly Overview lets you select a month and year to see income, expenses, and net total for that month. Year Overview shows the selected year's income, expenses, net total, and a January-to-December breakdown." },
      { keys:["pink","theme","girl mode","purple","appearance","color","colour","dark mode","change look","dashboard color"], answer:"KryntTrack currently has two appearance choices: Default (purple) and Pink (Girl Mode). Choose them in Settings. Dark Mode was removed." },
      { keys:["business mode","entrepreneur","business","inventory","sales","purchases","business reports","premium","product photo","inventory photo"], answer:"Business Mode includes an Inventory section where signed-in users can add products, stock quantities, prices, and JPG, PNG, or WebP product photos. Photos are stored in private Supabase Storage and sync with the signed-in account across devices. Guest Mode can save item details locally but cannot upload synced photos. Sales, Purchases, and Business Reports are still under development." },
      { keys:["rating","ratings","review","reviews","star","stars","comment about krynttrack","feedback"], answer:"Open Rate KryntTrack in the sidebar to choose 1–5 stars and leave a comment. Each account can submit one review and update it later. Reviews are publicly visible at reviews.html, including for visitors who are not signed in." },
      { keys:["referral","refer a friend","invite"], answer:"The KryntTrack referral program is currently under development. Open Referral in the sidebar to see its Coming Soon notice." },
      { keys:["faq","question","help","how do i","how can i","where can i","guide","instructions","what does"], answer:"You can open FAQ from the sidebar for quick guides. You can also ask me in everyday words about wallets, transactions, savings, debts, reports, themes, Business Mode, or Settings." },
      { keys:["setting","settings","reset","delete data","logout","log out","sign out","storage","local","private","data saved","clear data"], answer:"Settings includes account information, theme selection, Reset Personal Mode Data, and Log Out. Personal Mode data is stored in this browser on this device. Reset Personal Mode clears personal wallets, transactions, savings goals, and debt records; Business Mode data is separate." },
      { keys:["limit","four","4 account","maximum account","how many wallets","number of accounts"], answer:"The Personal workspace allows up to four wallets/accounts." },
      { keys:["cheer","super krynt","bot","mascot","hero"], answer:"I'm Super Krynt! My 20 financial cheers rotate every five seconds, and you can click the mascot to show another one immediately." }
    ];

    const synonymGroups = [
      [/\b(put away|set aside|keep aside|save up|ipon|ipunan)\b/g," savings "],
      [/\b(utang|borrowed money|loan balance|pay back)\b/g," debt "],
      [/\b(cash in|money coming in|got paid|earnings|paycheck)\b/g," income "],
      [/\b(cash out|money going out|spent|spending|bills)\b/g," expense "],
      [/\b(bank app|e wallet|ewallet|e-wallet|pocket)\b/g," wallet "],
      [/\b(what i have|my funds|available money)\b/g," balance "],
      [/\b(people owe me|to collect|collect money)\b/g," owed "],
      [/\b(i need to pay|what i owe|payable)\b/g," owe "],
      [/\b(per month|every month|monthly)\b/g," monthly "],
      [/\b(per year|every year|yearly)\b/g," yearly "],
      [/\b(show me|tell me about|explain|how about|what about)\b/g," "]
    ];

    function normalize(value) {
      let q = String(value || "").toLowerCase()
        .replace(/[^a-z0-9₱. ]/g, " ")
        .replace(/\b(my|the|a|an|is|are|does|do|can|could|would|please|i|me|you|your|it|to|for|of|in|on|with|and)\b/g, " ");
      synonymGroups.forEach(([pattern, replacement]) => { q = q.replace(pattern, replacement); });
      return q.replace(/\s+/g, " ").trim();
    }

    function getAnswer(question) {
      const q = normalize(question);
      if (/^(hi|hello|hey|good morning|good afternoon|good evening|sup)\b/.test(q)) {
        return "Hey! I'm Super Krynt, your KryntTrack guide. Ask me anything about managing your money here—even if you don't know the exact feature name. Tell me what you're trying to do and I'll point you in the right direction.";
      }
      let best = null, bestScore = 0;
      const words = new Set(q.split(" ").filter(word => word.length > 2));
      knowledge.forEach(item => {
        let score = 0;
        item.keys.forEach(key => {
          const normalizedKey = normalize(key);
          if (!normalizedKey) return;
          if (q.includes(normalizedKey)) score += normalizedKey.split(" ").length * 3 + normalizedKey.length / 12;
          else {
            const parts = normalizedKey.split(" ");
            const hits = parts.filter(part => words.has(part)).length;
            if (hits) score += (hits / parts.length) * (parts.length > 1 ? 2.5 : 1.25);
          }
        });
        if (score > bestScore) { bestScore = score; best = item; }
      });
      if (best && bestScore >= 1.2) return best.answer;
      if (/\b(why|how|where|when|what|which|help|want|need|trying|looking)\b/.test(q)) {
        return "I can help you find the right part of KryntTrack. Are you trying to track money you received or spent, move money between wallets, build savings, keep tabs on a loan or debt, or check a monthly/yearly total? You can describe it in your own words.";
      }
      return "I'm not fully sure what you mean yet, but you don't need to use exact feature names. Tell me what you're trying to do—for example, keep money for a goal, check where your money went, record a payment, or see what you owe—and I'll guide you.";
    }

    function addMessage(text, role) {
      const bubble = document.createElement("div");
      bubble.className = "krynt-chat-message " + role;
      bubble.textContent = text;
      messages.appendChild(bubble);
      messages.scrollTop = messages.scrollHeight;
    }
    function makeTypingIndicator() {
      const bubble = document.createElement("div");
      bubble.className = "krynt-chat-message bot krynt-typing";
      bubble.setAttribute("aria-label", "Super Krynt is typing");
      bubble.innerHTML = "<span></span><span></span><span></span>";
      messages.appendChild(bubble);
      messages.scrollTop = messages.scrollHeight;
      return bubble;
    }
    function openChat() {
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      input.focus();
    }
    function closeChat() {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
    }

    let replyQueue = [];
    async function forwardToAdmin(question) {
      try {
        const client = window.KryntAuth?.client;
        if (!client || document.body.dataset.ktMode !== "account") return;
        const { error } = await client.rpc("kt_forward_super_krynt_message", { p_body: question });
        if (error) throw error;
        addMessage("I forwarded your message to the KryntTrack admin. It will appear as a message from Super Krynt.", "bot");
      } catch (error) {
        console.warn("Super Krynt could not forward the message:", error);
        addMessage("I couldn't forward that message right now. Please try again later.", "bot");
      }
    }
    let replying = false;
    async function processQueue() {
      if (replying || !replyQueue.length) return;
      replying = true;
      while (replyQueue.length) {
        const question = replyQueue.shift();
        const typing = makeTypingIndicator();
        const delay = 800 + Math.floor(Math.random() * 701);
        await new Promise(resolve => window.setTimeout(resolve, delay));
        typing.remove();
        addMessage(getAnswer(question), "bot");
      }
      replying = false;
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("#kryntChatLaunch")) {
        event.preventDefault();
        openChat();
      } else if (event.target.closest("#kryntChatClose")) closeChat();
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      addMessage(question, "user");
      forwardToAdmin(question);
      input.value = "";
      replyQueue.push(question);
      processQueue();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.classList.contains("is-open")) closeChat();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSuperKryntChat);
  else initSuperKryntChat();
})();