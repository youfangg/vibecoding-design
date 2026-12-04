(function () {
  var S = window.SCENES;
  var H = window.Host;
  function add(id, title, expectAfter, mechanism, setup) {
    S[id] = function (root) {
      var ui = H.shell(root, { title: title });
      ui.page.dataset.motion = H.reduced() ? "reduce" : "full";
      var api = setup(ui);
      ui.reset.addEventListener("click", function () {
        if (api.reset) api.reset();
        var run = function () { if (api.play) api.play(); };
        if (H.reduced()) run();
        else requestAnimationFrame(function () { requestAnimationFrame(run); });
      });
      H.expose(id, mechanism, { trigger: api.play, reset: api.reset || api.play, read: api.read, page: ui.page, expectAfter: expectAfter });
      if (api.boot) api.boot();
    };
  }
  add("dock", "磁吸 Dock", "near", "dock-magnify", function (ui) {
    var apps = [
      { name: "邮件", note: "3 封未读" },
      { name: "日历", note: "周四 19:30" },
      { name: "相册", note: "北岛诗选" },
      { name: "音乐", note: "夜航歌单" },
      { name: "设置", note: "显示与亮度" }
    ];
    var note = H.el("p", null, "南窗桌面坞。光标靠近时中间图标抬得最高，两边按距离衰减。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var dock = H.el("div");
    dock.setAttribute("role", "toolbar");
    dock.setAttribute("aria-label", "南窗桌面坞");
    dock.style.cssText = "margin:14px 10px;display:flex;align-items:flex-end;justify-content:center;gap:4px;padding:8px 10px 6px;background:rgba(255,250,244,.8);border:1px solid #e6d9c8;border-radius:18px;min-height:96px";
    var icons = apps.map(function (app, index) {
      var b = H.el("button");
      b.type = "button";
      b.setAttribute("aria-label", app.name + "，" + app.note);
      b.style.cssText = "width:54px;border:0;background:transparent;padding:0;transform-origin:50% 100%;transition:none";
      var face = H.el("span", null, app.name.slice(0, 1));
      face.style.cssText = "display:grid;place-items:center;height:44px;border-radius:12px;background:" + ["#f0d0c8", "#e7c48a", "#d7e4ea", "#efe6d8", "#e7d3c0"][index] + ";border:1px solid #241c16;font-family:serif";
      var label = H.el("span", null, app.name);
      label.style.cssText = "display:block;margin-top:4px;font-size:11px;color:#7a6a58";
      b.append(face, label);
      dock.append(b);
      return b;
    });
    ui.body.append(note, dock);
    var mode = "even";
    var pointer = -1;
    var springs = icons.map(function () { return { s: 1, v: 0, y: 0, vy: 0 }; });
    var raf = 0;
    function goalFor(i) {
      if (pointer < 0) return { s: 1, y: 0 };
      var dist = Math.abs(i - pointer);
      var fall = Math.max(0, 1 - dist / 2.15);
      fall = fall * fall;
      return { s: 1 + 0.62 * fall, y: -16 * fall };
    }
    function paint() {
      icons.forEach(function (b, i) {
        var st = springs[i];
        b.style.transform = "translateY(" + st.y.toFixed(2) + "px) scale(" + st.s.toFixed(3) + ")";
      });
    }
    function step() {
      var moving = false;
      icons.forEach(function (_, i) {
        var goal = goalFor(i);
        var st = springs[i];
        if (H.reduced()) {
          st.s = goal.s; st.y = goal.y; st.v = 0; st.vy = 0;
          return;
        }
        st.v += (-240 * (st.s - goal.s) - 24 * st.v) * 0.016;
        st.s += st.v * 0.016;
        st.vy += (-240 * (st.y - goal.y) - 24 * st.vy) * 0.016;
        st.y += st.vy * 0.016;
        if (Math.abs(st.s - goal.s) > 0.012 || Math.abs(st.v) > 0.02 || Math.abs(st.y - goal.y) > 0.4 || Math.abs(st.vy) > 0.4) moving = true;
        else { st.s = goal.s; st.y = goal.y; st.v = 0; st.vy = 0; }
      });
      paint();
      if (moving && !H.reduced()) raf = requestAnimationFrame(step);
      else raf = 0;
    }
    function kick() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      step();
    }
    function aim(index) {
      pointer = index;
      mode = index < 0 ? "even" : "near";
      kick();
    }
    dock.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var best = -1;
      var bestD = 78;
      icons.forEach(function (b, i) {
        var r = b.getBoundingClientRect();
        var d = Math.abs(event.clientX - (r.left + r.width / 2));
        if (d < bestD) { bestD = d; best = i; }
      });
      aim(best);
    });
    dock.addEventListener("pointerleave", function () { aim(-1); });
    icons.forEach(function (b, i) {
      b.addEventListener("focus", function () { aim(i); });
      b.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        var next = icons[i + (event.key === "ArrowRight" ? 1 : -1)];
        if (next) next.focus();
      });
    });
    paint();
    return {
      play: function () { aim(2); },
      reset: function () { aim(-1); },
      read: function () { return mode; }
    };
  });
  add("rb-click-spark", "点击火花", "spark", "click-sparks", function (ui) {
    var note = H.el("p", null, "取书柜台。点「确认取书」，火花从按钮飞出再落下，不是换一行符号。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var card = H.el("div");
    card.style.cssText = "position:relative;margin:10px 12px;padding:12px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:12px;overflow:hidden";
    var title = H.el("strong", null, "北岛诗选 · 已到店");
    title.style.cssText = "display:block;font-family:serif";
    var sub = H.el("span", null, "周四 19:30 前可取 · 柜台 2");
    sub.style.cssText = "display:block;margin:4px 0 10px;color:#7a6a58;font-size:12px";
    var btn = H.el("button", null, "确认取书");
    btn.type = "button";
    btn.style.cssText = "position:relative;z-index:1;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:#9f2d20;color:#fffaf4";
    var canvas = document.createElement("canvas");
    canvas.width = 320; canvas.height = 120;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    card.append(title, sub, btn, canvas);
    ui.body.append(note, card);
    var ctx = canvas.getContext("2d");
    var parts = [];
    var raf = 0;
    var mode = "idle";
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    function burst() {
      var rect = btn.getBoundingClientRect();
      var host = canvas.getBoundingClientRect();
      var x = ((rect.left + rect.width / 2) - host.left) / host.width * canvas.width;
      var y = ((rect.top + rect.height / 2) - host.top) / host.height * canvas.height;
      if (!isFinite(x)) { x = 78; y = 78; }
      parts = [];
      for (var i = 0; i < 20; i++) {
        var angle = (Math.PI * 2 * i) / 20 + (i % 3) * 0.08;
        var speed = 70 + (i % 5) * 22;
        parts.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 1,
          r: 2 + (i % 3),
          color: i % 2 ? "#e7c48a" : "#9f2d20"
        });
      }
      mode = "spark";
      if (raf) cancelAnimationFrame(raf);
      if (H.reduced()) {
        parts.forEach(function (p) { p.x += p.vx * 0.22; p.y += p.vy * 0.22; p.life = 0.85; });
        draw();
        return;
      }
      var last = 0;
      function frame(now) {
        var dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
        last = now;
        parts.forEach(function (p) {
          p.vy += 280 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * 1.15;
        });
        parts = parts.filter(function (p) { return p.life > 0; });
        draw();
        if (parts.length) raf = requestAnimationFrame(frame);
        else raf = 0;
      }
      raf = requestAnimationFrame(frame);
    }
    btn.addEventListener("click", burst);
    return {
      play: burst,
      reset: function () {
        mode = "idle";
        parts = [];
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        draw();
      },
      read: function () { return mode; }
    };
  });
  add("rb-magnet", "近距磁吸", "pulled", "magnet-offset", function (ui) {
    var note = H.el("p", null, "诗集卡片上的「放入书架」。指针靠近才被吸过去，离开后按弹簧回到原位。触控不磁吸。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var stage = H.el("div");
    stage.style.cssText = "position:relative;margin:8px 12px;height:148px;background:#efe6d8;border-radius:12px;overflow:hidden";
    var book = H.el("div");
    book.style.cssText = "position:absolute;left:16px;top:18px;width:150px";
    book.append(H.el("strong", null, "北岛诗选"));
    var meta = H.el("span", null, "精装 · 库存 6");
    meta.style.cssText = "display:block;color:#7a6a58;font-size:12px;margin-top:4px";
    book.append(meta);
    var btn = H.el("button", null, "放入书架");
    btn.type = "button";
    btn.style.cssText = "position:absolute;left:16px;top:78px;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:#241c16;color:#f6f1e8;transition:none";
    stage.append(book, btn);
    ui.body.append(note, stage);
    var mode = "rest";
    var tx = 0;
    var ty = 0;
    var vx = 0;
    var vy = 0;
    var gx = 0;
    var gy = 0;
    var raf = 0;
    function paint() {
      btn.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
    }
    function step() {
      if (H.reduced()) {
        tx = gx; ty = gy; vx = 0; vy = 0; paint(); raf = 0; return;
      }
      vx += (-170 * (tx - gx) - 16 * vx) * 0.016;
      vy += (-170 * (ty - gy) - 16 * vy) * 0.016;
      tx += vx * 0.016;
      ty += vy * 0.016;
      var moving = Math.abs(tx - gx) > 0.35 || Math.abs(ty - gy) > 0.35 || Math.abs(vx) > 0.4 || Math.abs(vy) > 0.4;
      if (!moving) { tx = gx; ty = gy; vx = 0; vy = 0; }
      paint();
      if (moving) raf = requestAnimationFrame(step);
      else raf = 0;
    }
    function kick() {
      if (raf) cancelAnimationFrame(raf);
      step();
    }
    function pull(px, py) {
      var r = btn.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var dx = px - cx + tx;
      var dy = py - cy + ty;
      var dist = Math.hypot(dx, dy);
      if (dist > 110) { gx = 0; gy = 0; mode = "rest"; }
      else {
        var fall = (1 - dist / 110);
        var mag = Math.min(22, dist * 0.28) * fall;
        var ang = Math.atan2(dy, dx);
        gx = Math.cos(ang) * mag;
        gy = Math.sin(ang) * mag;
        mode = "pulled";
      }
      kick();
    }
    stage.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch" || H.reduced()) return;
      pull(event.clientX, event.clientY);
    });
    stage.addEventListener("pointerleave", function () { gx = 0; gy = 0; mode = "rest"; kick(); });
    paint();
    return {
      play: function () { gx = 18; gy = 6; mode = "pulled"; kick(); },
      reset: function () { gx = 0; gy = 0; mode = "rest"; kick(); },
      read: function () { return mode; }
    };
  });
  add("rb-sticker-peel", "撕贴纸", "peeled", "corner-peel", function (ui) {
    var note = H.el("p", null, "优惠券贴在订单上。按住右上角撕开，才能看见券码。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var card = H.el("div");
    card.style.cssText = "position:relative;margin:10px 12px;width:min(280px,92%);min-height:132px;padding:14px;background:#fffaf4;border:1px dashed #c4b5a4;border-radius:12px;transform-origin:20% 80%;transition:none";
    card.append(H.el("strong", null, "南窗书局 · 满 80 减 20"));
    var line = H.el("p", null, "本周四前，诗集与茶饮可同用。");
    line.style.cssText = "margin:6px 0;color:#7a6a58;font-size:13px";
    var code = H.el("p", null, "券码 NW-THU-20");
    code.style.cssText = "margin:0;font-variant-numeric:tabular-nums";
    var flap = H.el("button", null, "撕角");
    flap.type = "button";
    flap.setAttribute("aria-label", "撕开优惠券右上角");
    flap.style.cssText = "position:absolute;right:0;top:0;width:64px;height:64px;border:0;background:linear-gradient(225deg,#e7c48a 50%,transparent 50%);transform-origin:100% 0;transition:none;cursor:grab";
    card.append(line, code, flap);
    ui.body.append(note, card);
    var mode = "flat";
    var amount = 0;
    var job = null;
    function paint(p) {
      amount = p;
      flap.style.transform = "rotate(" + (-28 * p).toFixed(2) + "deg) skewX(" + (-8 * p).toFixed(2) + "deg)";
      card.style.transform = "rotate(" + (-3.5 * p).toFixed(2) + "deg)";
      code.style.opacity = String(0.35 + 0.65 * p);
    }
    function go(next) {
      mode = next > 0.8 ? "peeled" : "flat";
      if (job) job.stop();
      var from = amount;
      job = H.tween(H.reduced() ? 0 : 680, function (e) { paint(from + (next - from) * e); });
    }
    flap.addEventListener("click", function () { go(amount > 0.5 ? 0 : 1); });
    var dragging = false;
    flap.addEventListener("pointerdown", function (event) {
      dragging = true;
      flap.setPointerCapture(event.pointerId);
    });
    flap.addEventListener("pointermove", function (event) {
      if (!dragging || H.reduced()) return;
      var r = card.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (event.clientX - (r.right - 70)) / 80));
      paint(p);
      mode = p > 0.8 ? "peeled" : "flat";
    });
    flap.addEventListener("pointerup", function () { dragging = false; go(amount > 0.45 ? 1 : 0); });
    paint(0);
    return {
      play: function () { go(1); mode = "peeled"; },
      reset: function () { go(0); mode = "flat"; },
      read: function () { return mode; }
    };
  });
  add("aceternity-gooey-input", "黏液输入", "focus", "input-goo", function (ui) {
    var input = document.createElement("input");
    input.placeholder = "留言";
    input.style.cssText = "margin:16px;padding:8px;border:0;border-bottom:2px solid #e6d9c8;background:transparent";
    ui.body.append(input);
    var mode = "blur";
    input.addEventListener("focus", function () { mode = "focus"; input.style.borderColor = "#9f2d20"; });
    return { play: function () { mode = "focus"; input.style.borderColor = "#9f2d20"; }, reset: function () { mode = "blur"; input.style.borderColor = "#e6d9c8"; }, read: function () { return mode; } };
  });
  add("vanish-input", "占位消失", "sent", "placeholder-vanish", function (ui) {
    var prompts = ["今晚还有靠窗的席吗", "周四朗诵几点开始", "北岛诗选还有货吗"];
    var index = 0;
    var note = H.el("p", null, "给南窗留言。占位句会被吸走，下一句再落下来。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var form = H.el("form");
    form.style.cssText = "position:relative;margin:10px 12px;max-width:360px";
    var input = document.createElement("input");
    input.setAttribute("aria-label", "给南窗留言");
    input.style.cssText = "width:100%;box-sizing:border-box;min-height:44px;padding:8px 72px 8px 12px;border:1px solid #241c16;border-radius:10px;background:#fffaf4";
    var ghost = H.el("div");
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText = "position:absolute;left:12px;top:0;height:44px;display:flex;align-items:center;gap:0;pointer-events:none;color:#7a6a58";
    var send = H.el("button", null, "送出");
    send.type = "submit";
    send.style.cssText = "position:absolute;right:4px;top:4px;min-height:36px;border:0;border-radius:8px;background:#241c16;color:#f6f1e8;padding:0 10px";
    form.append(input, ghost, send);
    var live = H.el("p", null, "还没送出");
    live.style.cssText = "margin:0 12px;font-size:12px;color:#7a6a58";
    ui.body.append(note, form, live);
    var mode = "idle";
    var job = null;
    function writeGhost(text) {
      ghost.replaceChildren();
      text.split("").forEach(function (ch) {
        var s = H.el("span", null, ch);
        s.style.cssText = "display:inline-block;transition:none";
        ghost.append(s);
      });
    }
    function showPrompt() {
      input.placeholder = "";
      writeGhost(prompts[index % prompts.length]);
      ghost.style.opacity = "1";
    }
    function vanish() {
      mode = "sent";
      input.value = "";
      live.textContent = "已送出，下一句占位正在落下";
      var chars = Array.from(ghost.children);
      if (H.reduced() || !chars.length) {
        index += 1;
        showPrompt();
        return;
      }
      if (job) job.stop();
      job = H.tween(520, function (e) {
        chars.forEach(function (s, i) {
          var lag = Math.min(1, Math.max(0, e * 1.3 - i * 0.04));
          s.style.transform = "translateY(" + (-18 * lag) + "px)";
          s.style.opacity = String(1 - lag);
        });
        if (e === 1) {
          index += 1;
          showPrompt();
        }
      });
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      vanish();
    });
    showPrompt();
    return {
      play: vanish,
      reset: function () {
        if (job) job.stop();
        mode = "idle";
        index = 0;
        input.value = "";
        live.textContent = "还没送出";
        showPrompt();
      },
      read: function () { return mode; }
    };
  });
  add("link-preview", "链接预览卡", "shown", "hover-preview-card", function (ui) {
    var link = H.el("button", null, "南窗书局"); link.type = "button";
    var card = H.el("div", null, "周四 19:30 · 还有席");
    card.hidden = true;
    card.style.cssText = "margin:8px 16px;padding:8px;background:#fffaf4;border:1px solid #e6d9c8";
    ui.body.append(link, card);
    var mode = "hidden";
    return { play: function () { mode = "shown"; card.hidden = false; }, reset: function () { mode = "hidden"; card.hidden = true; }, read: function () { return mode; } };
  });
  add("direction-aware-hover", "方向覆盖", "from-left", "enter-direction", function (ui) {
    var card = H.el("div");
    card.style.cssText = "margin:16px;height:80px;position:relative;overflow:hidden;background:#efe6d8";
    var cover = H.el("div", null, "详情");
    cover.style.cssText = "position:absolute;inset:0;background:#241c16;color:#f6f1e8;display:grid;place-items:center;transform:translateX(-100%)";
    card.append(cover); ui.body.append(card);
    var mode = "closed";
    return { play: function () { mode = "from-left"; cover.style.transform = "none"; }, reset: function () { mode = "closed"; cover.style.transform = "translateX(-100%)"; }, read: function () { return mode; } };
  });
  add("kokonut-tear-button", "撕票", "torn", "tear-ticket", function (ui) {
    var ticket = H.el("div", null, "入场券");
    ticket.style.cssText = "margin:16px;width:140px;padding:10px;background:#fffaf4;border-top:8px dotted #e6d9c8";
    ui.body.append(ticket);
    var mode = "whole";
    return { play: function () { mode = "torn"; ticket.style.borderTop = "0"; ticket.textContent = "已撕下"; }, reset: function () { mode = "whole"; ticket.style.borderTop = "8px dotted #e6d9c8"; ticket.textContent = "入场券"; }, read: function () { return mode; } };
  });
  add("kokonut-undo-button", "撤销倒计时", "undo", "undo-window", function (ui) {
    var note = H.el("p", null, "笔记列表。删掉「周四朗读稿」后，底部给出几秒撤销，进度条自己缩短。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var row = H.el("div");
    row.style.cssText = "margin:8px 12px;padding:10px 12px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:10px;display:flex;justify-content:space-between;gap:8px;align-items:center";
    var name = H.el("span", null, "周四朗读稿");
    var del = H.el("button", null, "删除");
    del.type = "button";
    del.style.cssText = "min-height:36px;border:1px solid #9f2d20;background:transparent;color:#9f2d20;border-radius:8px;padding:0 10px";
    row.append(name, del);
    var bar = H.el("div");
    bar.hidden = true;
    bar.style.cssText = "margin:0 12px;padding:10px 12px;background:#241c16;color:#f6f1e8;border-radius:10px";
    var label = H.el("div", null, "已删除这条笔记");
    var undo = H.el("button", null, "撤销");
    undo.type = "button";
    undo.style.cssText = "margin-left:8px;min-height:32px;border:0;background:#e7c48a;color:#241c16;border-radius:8px;padding:0 10px";
    label.append(undo);
    var track = H.el("div");
    track.style.cssText = "margin-top:8px;height:4px;background:rgba(255,250,244,.25);border-radius:99px;overflow:hidden";
    var fill = H.el("div");
    fill.style.cssText = "height:100%;width:100%;background:#e7c48a;transform-origin:0 50%;transition:none";
    track.append(fill);
    bar.append(label, track);
    ui.body.append(note, row, bar);
    var mode = "idle";
    var job = null;
    function arm() {
      mode = "undo";
      row.hidden = true;
      bar.hidden = false;
      if (job) job.stop();
      fill.style.transform = "scaleX(1)";
      if (H.reduced()) return;
      job = H.tween(3600, function (e) {
        fill.style.transform = "scaleX(" + (1 - e) + ")";
        if (e === 1) label.firstChild.textContent = "删除已生效";
      });
    }
    function restore() {
      if (job) job.stop();
      mode = "idle";
      row.hidden = false;
      bar.hidden = true;
      fill.style.transform = "scaleX(1)";
      label.firstChild.textContent = "已删除这条笔记";
    }
    del.addEventListener("click", arm);
    undo.addEventListener("click", restore);
    return { play: arm, reset: restore, read: function () { return mode; } };
  });
  add("kokonut-ai-voice", "录音波形", "recording", "voice-bars", function (ui) {
    var bars = [0, 1, 2, 3].map(function () {
      var b = H.el("i");
      b.style.cssText = "display:inline-block;width:6px;height:8px;margin:16px 2px;background:#9f2d20";
      ui.body.append(b); return b;
    });
    var mode = "idle";
    return { play: function () { mode = "recording"; bars.forEach(function (b, i) { b.style.height = (12 + i * 6) + "px"; }); }, reset: function () { mode = "idle"; bars.forEach(function (b) { b.style.height = "8px"; }); }, read: function () { return mode; } };
  });
  add("fancy-elastic-line", "弹簧线", "pulled", "svg-elastic-line", function (ui) {
    ui.body.innerHTML = '<svg viewBox="0 0 220 60" style="margin:12px;width:220px"><path id="line" d="M10 30 H210" fill="none" stroke="#241c16" stroke-width="2"/></svg>';
    var mode = "straight";
    return { play: function () { mode = "pulled"; ui.body.querySelector("#line").setAttribute("d", "M10 30 Q 110 58 210 30"); }, reset: function () { mode = "straight"; ui.body.querySelector("#line").setAttribute("d", "M10 30 H210"); }, read: function () { return mode; } };
  });
  add("rb-curved-input", "弧上输入", "focus", "arc-input", function (ui) {
    var input = document.createElement("input");
    input.placeholder = "弧上的句子";
    input.style.cssText = "margin:20px;padding:8px 12px;border-radius:20px;border:1px solid #241c16";
    ui.body.append(input);
    var mode = "blur";
    return { play: function () { mode = "focus"; input.style.borderColor = "#9f2d20"; input.style.background = "#fffaf4"; }, reset: function () { mode = "blur"; input.style.borderColor = "#241c16"; input.style.background = "transparent"; }, read: function () { return mode; } };
  });
  add("rb-sling-button", "弹射发送", "sent", "sling-send", function (ui) {
    var msg = H.el("p", null, "晚上七点在北岛见");
    msg.style.margin = "12px";
    var status = H.el("p", null, "未发送");
    ui.body.append(msg, status);
    var mode = "draft";
    return { play: function () { mode = "sent"; status.textContent = "已送达"; msg.style.transform = "translateY(-12px)"; }, reset: function () { mode = "draft"; status.textContent = "未发送"; msg.style.transform = "none"; }, read: function () { return mode; } };
  });
  add("rb-spring-check", "弹簧勾选", "checked", "spring-check", function (ui) {
    var box = H.el("button", null, "☐ 记下来");
    box.type = "button";
    box.style.cssText = "margin:16px;min-height:40px;border:0;background:transparent;font-size:1.1rem";
    ui.body.append(box);
    var mode = "off";
    return { play: function () { mode = "checked"; box.textContent = "☑ 记下来"; box.style.transform = "scale(1.05)"; }, reset: function () { mode = "off"; box.textContent = "☐ 记下来"; box.style.transform = "none"; }, read: function () { return mode; } };
  });
  add("rb-squish-switch", "拉长开关", "on", "squish-toggle", function (ui) {
    var track = H.el("button", null, "");
    track.type = "button";
    track.style.cssText = "margin:16px;width:64px;height:32px;border-radius:16px;border:0;background:#e6d9c8;position:relative";
    var thumb = H.el("i");
    thumb.style.cssText = "position:absolute;left:4px;top:4px;width:24px;height:24px;border-radius:50%;background:#fff";
    track.append(thumb); ui.body.append(track);
    var mode = "off";
    return { play: function () { mode = "on"; track.style.background = "#23483a"; thumb.style.left = "36px"; thumb.style.transform = "scaleX(1.25)"; }, reset: function () { mode = "off"; track.style.background = "#e6d9c8"; thumb.style.left = "4px"; thumb.style.transform = "none"; }, read: function () { return mode; } };
  });
  add("aceternity-file-upload", "拖放上传", "dropped", "drop-file", function (ui) {
    var zone = H.el("div", null, "把稿件拖到这里");
    zone.style.cssText = "margin:16px;padding:20px;border:1px dashed #c4b5a4;background:#fffaf4";
    ui.body.append(zone);
    var mode = "empty";
    return { play: function () { mode = "dropped"; zone.textContent = "已收到 稿件.pdf"; zone.style.borderStyle = "solid"; }, reset: function () { mode = "empty"; zone.textContent = "把稿件拖到这里"; zone.style.borderStyle = "dashed"; }, read: function () { return mode; } };
  });
  add("kokonut-attract-button", "铁屑磁场", "aligned", "filings-point", function (ui) {
    var btn = H.el("button", null, "预约"); btn.type = "button";
    var bits = H.el("div", null, "····");
    bits.style.letterSpacing = "6px";
    ui.body.append(bits, btn);
    var mode = "scatter";
    return { play: function () { mode = "aligned"; bits.textContent = "→→→"; }, reset: function () { mode = "scatter"; bits.textContent = "····"; }, read: function () { return mode; } };
  });
  add("kokonut-particle-button", "完成后粒子", "done", "async-burst", function (ui) {
    var btn = H.el("button", null, "提交"); btn.type = "button";
    var note = H.el("p", null, "");
    ui.body.append(btn, note);
    var mode = "idle";
    return { play: function () { mode = "done"; btn.textContent = "已完成"; note.textContent = "✦"; }, reset: function () { mode = "idle"; btn.textContent = "提交"; note.textContent = ""; }, read: function () { return mode; } };
  });
  add("kokonut-cart-button", "原位步进", "stepper", "cart-stepper", function (ui) {
    var note = H.el("p", null, "茶饮菜单。加入之后按钮在原地展开成数量步进，不用跳去购物车页。");
    note.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px";
    var row = H.el("div");
    row.style.cssText = "margin:10px 12px;display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:12px";
    var info = H.el("div");
    info.append(H.el("strong", null, "桂花拿铁"));
    var price = H.el("span", null, "¥32 · 热");
    price.style.cssText = "display:block;color:#7a6a58;font-size:12px";
    info.append(price);
    var btn = H.el("button", null, "加入");
    btn.type = "button";
    btn.style.cssText = "min-height:40px;min-width:72px;border:0;border-radius:999px;background:#23483a;color:#f6f1e8;padding:0 12px;transition:none";
    var stepper = H.el("div");
    stepper.hidden = true;
    stepper.style.cssText = "display:flex;align-items:center;gap:6px;background:#23483a;color:#f6f1e8;border-radius:999px;padding:4px";
    var minus = H.el("button", null, "−");
    var plus = H.el("button", null, "+");
    var count = H.el("span", null, "1");
    [minus, plus].forEach(function (b) {
      b.type = "button";
      b.style.cssText = "width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#f6f1e8";
    });
    count.style.cssText = "min-width:1.2em;text-align:center;font-variant-numeric:tabular-nums";
    stepper.append(minus, count, plus);
    var qty = 0;
    var mode = "add";
    function render() {
      var open = qty > 0;
      mode = open ? "stepper" : "add";
      btn.hidden = open;
      stepper.hidden = !open;
      count.textContent = String(qty);
      if (!H.reduced() && open) {
        count.style.transform = "translateY(-4px)";
        requestAnimationFrame(function () { count.style.transition = "transform .28s cubic-bezier(.22,1,.36,1)"; count.style.transform = "none"; });
      }
    }
    btn.addEventListener("click", function () { qty = 1; render(); });
    plus.addEventListener("click", function () { qty += 1; render(); });
    minus.addEventListener("click", function () { qty = Math.max(0, qty - 1); render(); });
    row.append(info, btn, stepper);
    ui.body.append(note, row);
    return {
      play: function () { qty = 1; render(); },
      reset: function () { qty = 0; render(); },
      read: function () { return mode; }
    };
  });
  add("animate-input-otp", "验证码格", "filled", "otp-cells", function (ui) {
    var row = H.el("div");
    row.style.cssText = "margin:16px;display:flex;gap:6px";
    var cells = [0, 1, 2, 3].map(function () {
      var c = H.el("div", null, "");
      c.style.cssText = "width:32px;height:40px;border:1px solid #241c16;display:grid;place-items:center";
      row.append(c); return c;
    });
    ui.body.append(row);
    var mode = "empty";
    return { play: function () { mode = "filled"; "4821".split("").forEach(function (ch, i) { cells[i].textContent = ch; }); }, reset: function () { mode = "empty"; cells.forEach(function (c) { c.textContent = ""; }); }, read: function () { return mode; } };
  });
  add("animate-flip-button", "翻面按钮", "back", "button-flip", function (ui) {
    var btn = H.el("button", null, "了解"); btn.type = "button";
    btn.style.cssText = "margin:16px;min-height:44px;min-width:88px";
    ui.body.append(btn);
    var mode = "front";
    return { play: function () { mode = "back"; btn.textContent = "预约"; btn.style.transform = "rotateX(180deg)"; }, reset: function () { mode = "front"; btn.textContent = "了解"; btn.style.transform = "none"; }, read: function () { return mode; } };
  });
})();
