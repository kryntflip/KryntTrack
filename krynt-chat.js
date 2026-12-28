/* Super Krynt chat — isolated from dashboard scripts so the chat remains usable. */
(function () {
  function initSuperKryntChat() {
    const panel = document.getElementById("kryntChatPanel");
    const input = document.getElementById("kryntChatInput");
    const messages = document.getElementById("kryntChatMessages");
    if (!panel || !input || !messages) return;

    const knowledge = [
      { keys:["overview","dashboard","home","summary"], answer:"The Overview is your financial summary. It shows Total Balance, Total Income, Total Expenses, active Savings Goals, You Owe, and Owed to You. It also includes recent transactions, a savings-goal preview, Monthly Overview, and Year Overview." },
      { keys:["digital bank","banks","wallet","wallets","account"], answer:"Digital Banks is the wallet area. Wallet balances and wallet transaction activity are managed inside each wallet. The Digital Banking Directory is currently a coming-soon placeholder." },
      { keys:["transaction","history","income","expense","transfer","date","time","sort"], answer:"Transactions are recorded as Income, Expense, or Transfer. You can set a transaction date and time. History is ordered newest first using the transaction date/time, and seconds are not displayed. Transfers move money between wallets and appear in the related wallet histories. An opening wallet balance above zero is recorded as an Initial Deposit." },
      { keys:["saving goal","savings goal","goal","piggy","withdraw","deposit","target date"], answer:"Savings Goals let you set a target amount and target date. Cards can show progress, remaining amount, days remaining, and the saving pace needed daily, weekly, or monthly. Add Savings and Withdraw actions happen inside the specific goal, where its savings transaction history is kept." },
      { keys:["debt","owe","owed","lender","billease","tala","maya","installment","payment"], answer:"Debt Tracker separates You Owe from Owed to You. A record can include a platform/person, amount, due date, and note. You can choose a one-time payment or an installment plan with a custom number of months and monthly amount. Partial payments or collections are recorded in the debt's payment history. Debt records are separate from wallet balances. Supported platforms include BillEase, GCash, GoTyme Bank, Home Credit, MariBank, Maya, Pag-IBIG Fund, Salmon, Shopee, Skyro, Tala, TikTok, and Other / Personal." },
      { keys:["monthly overview","month","year overview","yearly","annual"], answer:"Monthly Overview lets you select a month and year to see income, expenses, and net total. Year Overview shows the selected year's income, expenses, net total, and a January-to-December breakdown." },
      { keys:["pink","theme","girl mode","purple","appearance","dark mode"], answer:"KryntTrack currently has two appearance choices: Default (purple) and Pink (Girl Mode). Choose them in Settings. Dark Mode was removed." },
      { keys:["business mode","entrepreneur","business"], answer:"Business Mode is a separate dashboard link marked Premium Users Only. It is currently open for free testing. Its planned areas include Overview, Inventory, Sales, Purchases, and Business Reports; these sections are currently placeholders." },
      { keys:["faq","question","help"], answer:"FAQ is available from the sidebar. You can also ask me about Overview, wallets, transactions, savings goals, debt tracking, monthly/yearly reports, themes, Business Mode, and settings." },
      { keys:["setting","reset","delete data","logout","log out","storage","local"], answer:"Settings includes account information, theme selection, Reset Personal Mode Data, and Log Out. Personal Mode reset is intended to clear personal wallets, transactions, and savings goals without resetting Business Mode. This dashboard build identifies its storage as local browser storage." },
      { keys:["limit","four","4 account","maximum account"], answer:"The personal workspace has a limit of four wallets/accounts." },
      { keys:["cheer","super krynt","bot"], answer:"I'm Super Krynt! My 20 financial cheers rotate every five seconds, and you can click the mascot to show another one immediately." }
    ];

    function addMessage(text, role) {
      const bubble = document.createElement("div");
      bubble.className = "krynt-chat-message " + role;
      bubble.textContent = text;
      messages.appendChild(bubble);
      messages.scrollTop = messages.scrollHeight;
    }
    function getAnswer(question) {
      const q = question.toLowerCase().replace(/[^a-z0-9 ]/g, " ");
      let best = null, bestScore = 0;
      knowledge.forEach(item => {
        const score = item.keys.reduce((sum, key) => sum + (q.includes(key) ? Math.max(1, key.split(" ").length) : 0), 0);
        if (score > bestScore) { bestScore = score; best = item; }
      });
      if (best) return best.answer;
      if (/^(hi|hello|hey|good morning|good afternoon)/.test(q)) return "Hello! I'm Super Krynt, your KryntTrack guide. Ask me about any dashboard feature and I'll explain what it does.";
      return "I can explain the features documented in this KryntTrack dashboard. Try asking about transactions, savings goals, debt installments, wallets, monthly or yearly reports, themes, settings, or Business Mode. If your question is about a feature not listed, I may not know it yet.";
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

    // Delegated click handling also works if another script initialized first.
    document.addEventListener("click", function (event) {
      if (event.target.closest("#kryntChatLaunch")) {
        event.preventDefault();
        openChat();
      } else if (event.target.closest("#kryntChatClose")) {
        closeChat();
      }
    });
    document.addEventListener("submit", function (event) {
      if (!event.target.matches("#kryntChatForm")) return;
      event.preventDefault();
      const question = input.value.trim();
      if (!question) return;
      addMessage(question, "user");
      input.value = "";
      window.setTimeout(() => addMessage(getAnswer(question), "bot"), 180);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && panel.classList.contains("is-open")) closeChat();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initSuperKryntChat);
  else initSuperKryntChat();
})();
