// "Request a Cookie from Santa" letter with fold + mailbox animation.
(function () {
  const { $ } = CB;
  const letter = $("#letter"), mailbox = $("#mailbox"), send = $("#letter-send"), msg = $("#letter-msg");
  const text = $("#letter-text"), name = $("#letter-name");
  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function animate() {
    letter.classList.add("folding");           // bottom flap folds up, then top flap folds down
    await wait(1500);
    letter.classList.add("enveloped");         // becomes a little envelope
    letter.style.transform = "scale(.45)";
    await wait(1050);
    // fly into the mailbox slot
    const lr = letter.getBoundingClientRect(), mr = mailbox.getBoundingClientRect();
    const dx = mr.left + mr.width / 2 - (lr.left + lr.width / 2);
    const dy = mr.top + 45 - (lr.top + lr.height / 2);
    letter.classList.add("mailing");
    letter.style.transform = `translate(${dx}px, ${dy}px) scale(.12) rotate(-8deg)`;
    await wait(1100);
    mailbox.classList.add("got-mail");
    await wait(600);
  }

  function reset() {
    letter.className = "letter";
    letter.style.transform = "";
    text.value = "";
    mailbox.classList.remove("got-mail");
  }

  let sent = false;
  send.addEventListener("click", async () => {
    if (sent) { sent = false; reset(); send.textContent = "Send to the North Pole 🎅"; msg.textContent = ""; text.focus(); return; }
    const t = text.value.trim();
    if (t.length < 3) { msg.className = "form-msg err"; msg.textContent = "Santa needs at least a few words! ✍️"; text.focus(); return; }
    send.disabled = true; msg.textContent = "";
    const req = CookieAPI.sendLetter({ name: name.value.trim().slice(0, 40), text: t.slice(0, 600) });
    try {
      const [res] = await Promise.all([req, animate()]);
      if (!res.ok) throw new Error(res.error || "failed");
      msg.className = "form-msg ok";
      msg.textContent = "📬 Delivered! The elves are reading it now. Ho ho ho!";
      send.textContent = "Write another letter ✏️";
      send.disabled = false;
      sent = true;
    } catch (err) {
      reset(); text.value = t;
      msg.className = "form-msg err"; msg.textContent = "A snowstorm blocked the mail. Please try again.";
      send.disabled = false;
    }
  });
})();
