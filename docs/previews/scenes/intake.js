/* 2026-12-05 新入库的独立参考实现。按案例说明做产品场景，不是官方演示的逐像素复刻。 */
(function () {
  var S = window.SCENES;
  var H = window.Host;

  if (!document.getElementById("intake-style")) {
    var style = document.createElement("style");
    style.id = "intake-style";
    style.textContent = "@keyframes intake-spin{to{transform:rotate(1turn)}}@keyframes intake-x{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}.iq-spin{animation:intake-spin 2.8s linear infinite}.iq-x{display:flex;width:max-content;animation:intake-x 22s linear infinite}.iq-x.rev{animation-direction:reverse;animation-duration:28s}.iq-pause .iq-x{animation-play-state:paused}";
    document.head.appendChild(style);
  }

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
      H.expose(id, mechanism, {
        trigger: api.play,
        reset: api.reset || api.play,
        read: api.read,
        page: ui.page,
        expectAfter: expectAfter
      });
      if (api.boot) api.boot();
    };
  }

  function note(ui, text) {
    var p = H.el("p", null, text);
    p.style.cssText = "margin:8px 12px 0;color:#7a6a58;font-size:12px;line-height:1.45";
    ui.body.append(p);
    return p;
  }

  function button(label, primary) {
    var b = H.el("button", null, label);
    b.type = "button";
    b.style.cssText = "min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #241c16;background:" + (primary ? "#241c16" : "#fffaf4") + ";color:" + (primary ? "#f6f1e8" : "#241c16") + ";cursor:pointer";
    return b;
  }

  function loopTrack(items, build, reverse) {
    var track = H.el("div");
    track.className = "iq-x" + (reverse ? " rev" : "");
    function once() {
      items.forEach(function (item) { track.append(build(item)); });
    }
    once();
    once();
    return track;
  }

  add("magic-marquee", "评价双行跑马灯", "running", "review-marquee", function (ui) {
    note(ui, "落地页「用户怎么说」。两行评价反向无缝滚动，悬停或聚焦就停。");
    var rows = [
      [
        ["林夏", "把提示词贴进编辑器，周四的菜单页当天就动起来了。"],
        ["阿贵", "弱运动打开时页面还是能读，没有只剩一片空白。"],
        ["周宁", "跑马灯停得住，客户证言我能逐条念完。"],
        ["陈麦", "比三维转盘轻，首屏终于放得下两行评价。"]
      ],
      [
        ["北岛店", "靠窗席的预约按钮，扫光只留在主按钮上。"],
        ["候鸟", "文件树展开的是真仓库名，不是 file1、file2。"],
        ["盐仓", "复制按钮会说已复制，不用猜图标。"],
        ["灯塔", "价格和句子都在，光只是擦过边。"]
      ]
    ];
    var wrap = H.el("div");
    wrap.style.cssText = "margin:8px 0 0;overflow:hidden;position:relative";
    var fade = "linear-gradient(90deg,#f6f1e8,transparent 18%,transparent 82%,#f6f1e8)";
    wrap.style.maskImage = fade;
    wrap.style.webkitMaskImage = fade;
    rows.forEach(function (row, index) {
      var band = H.el("div");
      band.style.cssText = "overflow:hidden;padding:4px 0";
      var track = loopTrack(row, function (item) {
        var card = H.el("article");
        card.style.cssText = "flex:none;width:220px;margin-right:10px;padding:8px 10px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:12px";
        card.append(H.el("strong", null, item[0]));
        var q = H.el("p", null, item[1]);
        q.style.cssText = "margin:4px 0 0;font-size:12px";
        card.append(q);
        return card;
      }, index === 1);
      if (H.reduced()) {
        track.className = "";
        track.style.cssText = "display:flex";
        while (track.children.length > 4) track.lastElementChild.remove();
      }
      band.append(track);
      wrap.append(band);
    });
    wrap.tabIndex = 0;
    wrap.addEventListener("pointerenter", function () { wrap.classList.add("iq-pause"); });
    wrap.addEventListener("pointerleave", function () { if (mode === "running") wrap.classList.remove("iq-pause"); });
    wrap.addEventListener("focusin", function () { wrap.classList.add("iq-pause"); });
    wrap.addEventListener("focusout", function () { if (mode === "running") wrap.classList.remove("iq-pause"); });
    ui.body.append(wrap);
    var mode = "paused";
    function run(next) {
      mode = next ? "running" : "paused";
      wrap.classList.toggle("iq-pause", !next || H.reduced());
    }
    return { play: function () { run(true); }, reset: function () { run(false); }, read: function () { return mode; }, boot: function () { run(!H.reduced()); } };
  });

  add("magic-card", "光标聚光卡", "lit", "pricing-spot", function (ui) {
    note(ui, "定价页三张方案。桌面指针移入才出聚光，触控和键盘只留焦点描边。");
    var plans = [
      ["入门", "¥0", "公开画廊与提示词"],
      ["专业", "¥49", "可试玩预览与新入库"],
      ["团队", "¥129", "分册导出与共享锚点"]
    ];
    var row = H.el("div");
    row.style.cssText = "display:flex;gap:8px;margin:8px 12px;flex-wrap:wrap";
    var cards = plans.map(function (plan) {
      var card = H.el("article");
      card.tabIndex = 0;
      card.style.cssText = "position:relative;flex:1;min-width:120px;padding:10px;border-radius:12px;background:#1b1714;color:#f6f1e8;overflow:hidden;border:1px solid transparent";
      var glow = H.el("span");
      glow.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(80px 60px at var(--x,50%) var(--y,40%),rgba(231,196,138,.55),transparent 70%)";
      var body = H.el("div");
      body.style.position = "relative";
      body.append(H.el("strong", null, plan[0]));
      var price = H.el("p", null, plan[1]);
      price.style.cssText = "margin:4px 0;font-family:serif;font-size:1.3rem";
      var line = H.el("p", null, plan[2]);
      line.style.cssText = "margin:0;font-size:12px;color:#e6d9c8";
      var cta = button(plan[0] === "专业" ? "升级" : "查看", true);
      cta.style.marginTop = "8px";
      body.append(price, line, cta);
      card.append(glow, body);
      card.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse" || H.reduced()) return;
        var r = card.getBoundingClientRect();
        glow.style.setProperty("--x", (event.clientX - r.left) + "px");
        glow.style.setProperty("--y", (event.clientY - r.top) + "px");
        glow.style.opacity = "1";
      });
      card.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
      card.addEventListener("focus", function () { card.style.borderColor = "#e7c48a"; });
      card.addEventListener("blur", function () { card.style.borderColor = "transparent"; });
      row.append(card);
      return { card: card, glow: glow };
    });
    ui.body.append(row);
    var mode = "dim";
    return {
      play: function () {
        mode = "lit";
        cards[1].glow.style.setProperty("--x", "70%");
        cards[1].glow.style.setProperty("--y", "30%");
        cards[1].glow.style.opacity = H.reduced() ? "0" : "1";
        cards[1].card.style.borderColor = "#e7c48a";
      },
      reset: function () {
        mode = "dim";
        cards.forEach(function (item) { item.glow.style.opacity = "0"; item.card.style.borderColor = "transparent"; });
      },
      read: function () { return mode; }
    };
  });

  function rimButton(ui, label, copy) {
    note(ui, copy);
    var wrap = H.el("div");
    wrap.style.cssText = "margin:16px 12px;display:inline-block;position:relative;border-radius:999px;overflow:hidden;padding:2px";
    var rim = H.el("span");
    rim.style.cssText = "position:absolute;inset:-60%;background:conic-gradient(from 90deg,transparent 0 68%,#f3e2c2 80%,transparent 92%);transition:none";
    var btn = button(label, true);
    btn.style.position = "relative";
    wrap.append(rim, btn);
    ui.body.append(wrap);
    var mode = "still";
    function setOn(on) {
      mode = on ? "shimmer" : "still";
      rim.classList.toggle("iq-spin", on && !H.reduced());
      if (!on || H.reduced()) rim.style.transform = "none";
    }
    wrap.addEventListener("pointerenter", function () { if (rim.classList.contains("iq-spin")) rim.style.animationDuration = "1.3s"; });
    wrap.addEventListener("pointerleave", function () { rim.style.animationDuration = "2.8s"; });
    btn.addEventListener("pointerdown", function () { btn.style.transform = "translateY(1px)"; });
    btn.addEventListener("pointerup", function () { btn.style.transform = "none"; });
    return { play: function () { setOn(true); }, reset: function () { setOn(false); }, read: function () { return mode; }, boot: function () { setOn(true); } };
  }

  add("magic-shimmer-button", "周缘扫光按钮", "shimmer", "shimmer-cta", function (ui) {
    return rimButton(ui, "预约试听", "排版课英雄区只有这一颗主按钮在扫光。");
  });

  add("magic-shine-border", "边框流光", "shine", "shine-frame", function (ui) {
    note(ui, "应用商店「本周推荐」。流光只走外框，封面标题保持可读。");
    var frame = H.el("article");
    frame.style.cssText = "position:relative;margin:10px 12px;width:min(280px,92%);border-radius:14px;overflow:hidden;padding:2px";
    var rim = H.el("span");
    rim.style.cssText = "position:absolute;inset:-40%;background:conic-gradient(from 20deg,#9f2d20,#e7c48a,#7ea0b8,#9f2d20);transition:none";
    var inner = H.el("div");
    inner.style.cssText = "position:relative;background:#fffaf4;border-radius:12px;padding:10px";
    var cover = H.el("div", null, "南窗手册");
    cover.style.cssText = "height:52px;border-radius:8px;background:#d7e4ea;display:grid;place-items:center;font-family:serif";
    var title = H.el("strong", null, "本周推荐 · 店内排版");
    title.style.display = "block";
    title.style.marginTop = "8px";
    var line = H.el("p", null, "一份能直接交给店员的开店清单。");
    line.style.cssText = "margin:4px 0 0;font-size:12px;color:#7a6a58";
    inner.append(cover, title, line);
    frame.append(rim, inner);
    ui.body.append(frame);
    var mode = "plain";
    return {
      play: function () { mode = "shine"; rim.classList.toggle("iq-spin", !H.reduced()); frame.style.boxShadow = H.reduced() ? "0 0 0 2px #e7c48a" : "none"; },
      reset: function () { mode = "plain"; rim.classList.remove("iq-spin"); frame.style.boxShadow = "none"; },
      read: function () { return mode; },
      boot: function () { mode = "shine"; if (!H.reduced()) rim.classList.add("iq-spin"); else frame.style.boxShadow = "0 0 0 2px #e7c48a"; }
    };
  });

  add("magic-file-tree", "文件树展开", "open", "repo-tree", function (ui) {
    note(ui, "文档侧栏。展开的是仓库目录，方向键在可见节点间移动。");
    var data = [
      { name: "apps", children: [{ name: "web", children: [{ name: "page.tsx" }, { name: "layout.tsx" }] }] },
      { name: "packages", children: [{ name: "ui", children: [{ name: "button.tsx" }] }] },
      { name: "README.md" }
    ];
    var box = H.el("div");
    box.setAttribute("role", "tree");
    box.style.cssText = "margin:8px 12px;padding:8px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:10px;max-width:320px";
    var nodes = [];
    var mode = "shut";
    function draw(items, depth) {
      var list = H.el("div");
      items.forEach(function (item) {
        var row = button((item.children ? "▸ " : "") + item.name, false);
        row.style.cssText += ";display:block;width:100%;text-align:left;border:0;border-radius:6px;background:transparent;margin:1px 0;padding-left:" + (8 + depth * 14) + "px";
        row.setAttribute("role", "treeitem");
        list.append(row);
        nodes.push(row);
        var sub = null;
        if (item.children) {
          sub = draw(item.children, depth + 1);
          sub.style.cssText = "height:0;overflow:hidden";
          list.append(sub);
          row.addEventListener("click", function () { toggle(row, sub); });
        } else {
          row.addEventListener("click", function () {
            nodes.forEach(function (n) { n.style.background = "transparent"; });
            row.style.background = "#f0d0c8";
          });
        }
        row.addEventListener("keydown", function (event) {
          var i = nodes.filter(function (n) { return n.offsetParent !== null; }).indexOf(row);
          var vis = nodes.filter(function (n) { return n.offsetParent !== null; });
          if (event.key === "ArrowDown" && vis[i + 1]) { event.preventDefault(); vis[i + 1].focus(); }
          if (event.key === "ArrowUp" && vis[i - 1]) { event.preventDefault(); vis[i - 1].focus(); }
          if ((event.key === "Enter" || event.key === " ") && sub) { event.preventDefault(); toggle(row, sub); }
        });
      });
      return list;
    }
    function toggle(row, sub) {
      var open = sub.dataset.open !== "1";
      sub.dataset.open = open ? "1" : "0";
      row.textContent = (open ? "▾ " : "▸ ") + row.textContent.replace(/^[▸▾]\s/, "");
      if (H.reduced()) sub.style.height = open ? "auto" : "0px";
      else {
        sub.style.height = "auto";
        var full = sub.scrollHeight;
        sub.style.height = open ? "0px" : full + "px";
        sub.offsetHeight;
        H.tween(220, function (e) {
          sub.style.height = (open ? full * e : full * (1 - e)) + "px";
          if (e === 1 && open) sub.style.height = "auto";
        });
      }
      mode = open ? "open" : "shut";
    }
    var tree = draw(data, 0);
    box.append(tree);
    ui.body.append(box);
    return {
      play: function () {
        var folder = nodes[0];
        folder.click();
        mode = "open";
      },
      reset: function () {
        box.querySelectorAll("[data-open='1']").forEach(function (sub) {
          sub.dataset.open = "0";
          sub.style.height = "0px";
        });
        nodes.forEach(function (n) {
          if (n.textContent.indexOf("▾") === 0) n.textContent = n.textContent.replace("▾", "▸");
          n.style.background = "transparent";
        });
        mode = "shut";
      },
      read: function () { return mode; }
    };
  });

  add("magic-code-comparison", "代码前后对比", "diff", "api-migration", function (ui) {
    note(ui, "迁移到 v2：左边是旧的 useToast，右边是 toast.success。");
    var grid = H.el("div");
    grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 12px";
    var samples = [
      ["v1 旧调用", "import { useToast } from \"ui/toast\";\n\nconst toast = useToast();\ntoast(\"已保存\");"],
      ["v2 新调用", "import { toast } from \"ui/toast\";\n\ntoast.success(\"已保存\");"]
    ];
    var blocks = samples.map(function (sample, index) {
      var card = H.el("article");
      card.style.cssText = "background:#1b1714;color:#f6f1e8;border-radius:10px;padding:8px;font-size:12px;opacity:.2;transform:translateY(8px)";
      card.append(H.el("strong", null, sample[0]));
      var pre = H.el("pre", null, sample[1]);
      pre.style.cssText = "margin:6px 0 0;white-space:pre-wrap;font-family:ui-monospace,monospace";
      card.append(pre);
      if (index === 1) pre.style.background = "transparent";
      grid.append(card);
      return card;
    });
    var only = button("只看差异", false);
    only.style.margin = "0 12px 8px";
    var diffOn = false;
    only.addEventListener("click", function () {
      diffOn = !diffOn;
      blocks[1].querySelector("pre").style.background = diffOn ? "rgba(231,196,138,.2)" : "transparent";
    });
    ui.body.append(grid, only);
    var mode = "idle";
    return {
      play: function () {
        mode = "diff";
        blocks.forEach(function (card, i) {
          var apply = function () {
            card.style.opacity = "1";
            card.style.transform = "none";
            if (i === 1) card.querySelector("pre").style.background = "rgba(231,196,138,.25)";
          };
          if (H.reduced()) apply();
          else setTimeout(apply, i * 60);
        });
      },
      reset: function () {
        mode = "idle";
        blocks.forEach(function (card) {
          card.style.opacity = ".2";
          card.style.transform = "translateY(8px)";
          card.querySelector("pre").style.background = "transparent";
        });
      },
      read: function () { return mode; }
    };
  });

  function scroller(ui, title, lines, which) {
    note(ui, title);
    var box = H.el("div");
    box.style.cssText = "position:relative;margin:8px 12px;height:150px;border:1px solid #e6d9c8;border-radius:12px;overflow:hidden;background:#fffaf4";
    var sc = H.el("div");
    sc.tabIndex = 0;
    sc.style.cssText = "height:100%;overflow:auto;padding:8px 10px";
    lines.forEach(function (line) {
      var row = H.el("p", null, line);
      row.style.cssText = "margin:0 0 8px";
      sc.append(row);
    });
    var top = H.el("div");
    var bottom = H.el("div");
    var fade = H.reduced()
      ? "linear-gradient(#fffaf4,rgba(255,250,244,0))"
      : "linear-gradient(#fffaf4,rgba(255,250,244,.2))";
    [top, bottom].forEach(function (edge) {
      edge.style.cssText = "position:absolute;left:0;right:0;height:36px;pointer-events:none;backdrop-filter:" + (H.reduced() ? "none" : "blur(5px)") + ";background:" + fade;
    });
    bottom.style.bottom = "0";
    bottom.style.transform = "scaleY(-1)";
    box.append(sc, top, bottom);
    ui.body.append(box);
    function sync() {
      top.style.opacity = sc.scrollTop > 6 ? "1" : "0";
      var rest = sc.scrollHeight - sc.clientHeight - sc.scrollTop;
      bottom.style.opacity = rest > 6 ? "1" : "0";
    }
    sc.addEventListener("scroll", sync);
    var mode = "top";
    sync();
    return {
      el: sc,
      play: function () { sc.scrollTop = which === "mid" ? 72 : 28; sync(); mode = which; },
      reset: function () { sc.scrollTop = 0; sync(); mode = "top"; },
      read: function () { return mode; }
    };
  }

  add("magic-progressive-blur", "滚动渐隐模糊", "mid", "playlist-fade", function (ui) {
    var songs = ["晚风", "盐仓", "灯塔", "靠窗", "夜航", "桂花", "北岛", "渡口", "候鸟", "周四"].map(function (name, i) {
      return (i + 1) + "  " + name + " · 南窗现场";
    });
    return scroller(ui, "歌单抽屉。上下边缘渐隐，滑到底部模糊让开当前这首。", songs, "mid");
  });

  add("rb-gradual-blur", "边缘渐进模糊", "soft", "reader-fade", function (ui) {
    var lines = [
      "顶栏下面是这一期的正文，不是另一只抽屉。",
      "盐仓改成了阅读席，窗还是原来的木框。",
      "第一段写开店，第二段写周四的朗诵。",
      "模糊只留在顶缘，免得标题和正文硬切。",
      "继续往下，渡口、灯塔和靠窗席都在后文。",
      "弱运动时这里改成实色遮罩，句子仍可读。"
    ];
    var api = scroller(ui, "杂志阅读器。只在顶缘做渐进模糊，和移动端歌单抽屉不是同一页。", lines, "soft");
    return api;
  });

  add("magic-neon-gradient-card", "霓虹渐变卡", "glow", "midnight-ticket", function (ui) {
    note(ui, "午夜场票种。暗底上的霓虹只绕边，时间和余票保持清楚。");
    var card = H.el("article");
    card.style.cssText = "position:relative;margin:12px;width:min(260px,90%);border-radius:16px;padding:2px;overflow:hidden;background:#120f0d";
    var rim = H.el("span");
    rim.style.cssText = "position:absolute;inset:-45%;background:conic-gradient(from 40deg,#7ea0b8,#e7c48a,#9f2d20,#7ea0b8);transition:none";
    var inner = H.el("div");
    inner.style.cssText = "position:relative;background:#1b1714;color:#f6f1e8;border-radius:14px;padding:12px";
    inner.append(H.el("strong", null, "午夜场 · 灯塔"));
    var when = H.el("p", null, "22:40 入场 · ¥180");
    when.style.cssText = "margin:6px 0;font-family:serif;font-size:1.3rem";
    var left = H.el("p", null, "余票 12 · 不设站票");
    left.style.cssText = "margin:0;font-size:12px;color:#e6d9c8";
    inner.append(when, left);
    card.append(rim, inner);
    ui.body.append(card);
    var mode = "off";
    return {
      play: function () { mode = "glow"; if (H.reduced()) card.style.boxShadow = "0 0 0 2px #7ea0b8"; else rim.classList.add("iq-spin"); },
      reset: function () { mode = "off"; rim.classList.remove("iq-spin"); card.style.boxShadow = "none"; },
      read: function () { return mode; },
      boot: function () { if (!H.reduced()) { mode = "glow"; rim.classList.add("iq-spin"); } }
    };
  });

  add("magic-hero-video-dialog", "英雄视频对话框", "open", "lesson-dialog", function (ui) {
    note(ui, "课程封面。点开后放大成对话框，Esc 或遮罩关闭，不嵌外部网页。");
    var stage = H.el("div");
    stage.style.cssText = "position:relative;margin:8px 12px;min-height:160px";
    var poster = button("3 分钟看懂本课", true);
    poster.style.cssText += ";display:block;width:min(280px,100%);min-height:92px;border-radius:12px;background:#d7e4ea;color:#241c16";
    var dialog = H.el("div");
    dialog.hidden = true;
    dialog.style.cssText = "position:absolute;inset:0;background:rgba(27,23,20,.55);display:grid;place-items:center";
    var sheet = H.el("div");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "课程预告");
    sheet.style.cssText = "width:min(300px,92%);background:#fffaf4;border-radius:12px;padding:12px";
    sheet.append(H.el("strong", null, "排版课 · 预告片"));
    var bar = H.el("div");
    bar.style.cssText = "height:8px;margin:10px 0;background:#efe6d8;border-radius:99px;overflow:hidden";
    var fill = H.el("div");
    fill.style.cssText = "height:100%;width:0;background:#9f2d20;transition:none";
    bar.append(fill);
    var controls = H.el("div");
    var playBtn = button("播放", true);
    var closeBtn = button("关闭", false);
    controls.append(playBtn, closeBtn);
    sheet.append(bar, controls);
    dialog.append(sheet);
    stage.append(poster, dialog);
    ui.body.append(stage);
    var mode = "shut";
    var playing = false;
    var job = null;
    function setOpen(open) {
      mode = open ? "open" : "shut";
      dialog.hidden = !open;
      if (open) closeBtn.focus();
      else { playing = false; fill.style.width = "0"; if (job) job.stop(); }
    }
    poster.addEventListener("click", function () { setOpen(true); });
    closeBtn.addEventListener("click", function () { setOpen(false); poster.focus(); });
    dialog.addEventListener("click", function (event) { if (event.target === dialog) setOpen(false); });
    playBtn.addEventListener("click", function () {
      playing = !playing;
      playBtn.textContent = playing ? "暂停" : "播放";
      if (job) job.stop();
      if (!playing || H.reduced()) { if (H.reduced()) fill.style.width = "100%"; return; }
      job = H.tween(2400, function (e) { fill.style.width = (e * 100) + "%"; });
    });
    stage.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
    return { play: function () { setOpen(true); }, reset: function () { setOpen(false); }, read: function () { return mode; } };
  });

  add("magic-interactive-hover-button", "交互悬停按钮", "hover", "bag-swap", function (ui) {
    note(ui, "帆布托特。默认能看见价格，悬停或聚焦才换成放入购物袋。");
    var btn = H.el("button");
    btn.type = "button";
    btn.style.cssText = "position:relative;margin:16px 12px;height:44px;width:180px;overflow:hidden;border:1px solid #241c16;border-radius:999px;background:#fffaf4";
    var a = H.el("span", null, "¥128 · 托特");
    var b = H.el("span", null, "放入购物袋");
    [a, b].forEach(function (layer) {
      layer.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;transition:none";
    });
    b.style.transform = "translateY(100%)";
    b.style.background = "#241c16";
    b.style.color = "#f6f1e8";
    btn.append(a, b);
    ui.body.append(btn);
    var mode = "rest";
    function setHover(on) {
      mode = on ? "hover" : "rest";
      var shift = function (p) {
        a.style.transform = "translateY(" + (-100 * p) + "%)";
        b.style.transform = "translateY(" + (100 - 100 * p) + "%)";
      };
      if (H.reduced()) shift(on ? 1 : 0);
      else H.tween(180, function (e) { shift(on ? e : 1 - e); });
    }
    btn.addEventListener("pointerenter", function () { setHover(true); });
    btn.addEventListener("pointerleave", function () { setHover(false); });
    btn.addEventListener("focus", function () { setHover(true); });
    btn.addEventListener("blur", function () { setHover(false); });
    return { play: function () { setHover(true); mode = "hover"; }, reset: function () { setHover(false); mode = "rest"; }, read: function () { return mode; } };
  });

  add("rb-circular-carousel", "三维圆环走马灯", "turned", "photo-ring", function (ui) {
    note(ui, "摄影师成片环。拖拽或方向键转动，点一张把它转到正面。");
    var shots = ["渡口晨雾", "盐仓天窗", "灯塔楼梯", "靠窗夜读", "北岛封面", "周四签售", "候鸟柜台", "木框窗"];
    var stage = H.el("div");
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "成片环");
    stage.style.cssText = "position:relative;height:170px;margin:4px 12px;perspective:640px";
    var ring = H.el("div");
    ring.style.cssText = "position:absolute;inset:0;transform-style:preserve-3d;transition:none";
    var faces = shots.map(function (name, i) {
      var face = button(name, false);
      face.style.cssText += ";position:absolute;left:50%;top:48px;width:96px;margin-left:-48px;min-height:48px";
      ring.append(face);
      face.addEventListener("click", function () { go(i); });
      return face;
    });
    stage.append(ring);
    ui.body.append(stage);
    var index = 0;
    var angle = 0;
    var job = null;
    var mode = "rest";
    function layout(deg) {
      angle = deg;
      faces.forEach(function (face, i) {
        var a = deg + i * 45;
        face.style.transform = "rotateY(" + a + "deg) translateZ(132px)";
      });
    }
    function go(next) {
      var n = (next + shots.length) % shots.length;
      var from = angle;
      var to = -n * 45;
      while (to - from > 180) to -= 360;
      while (from - to > 180) to += 360;
      if (job) job.stop();
      index = n;
      mode = n === 0 ? "rest" : "turned";
      job = H.tween(H.reduced() ? 0 : 520, function (e) { layout(from + (to - from) * e); });
    }
    stage.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
    });
    var dragX = null;
    stage.addEventListener("pointerdown", function (event) { dragX = event.clientX; });
    stage.addEventListener("pointerup", function (event) {
      if (dragX == null) return;
      var dx = event.clientX - dragX;
      dragX = null;
      if (Math.abs(dx) > 20) go(index + (dx < 0 ? 1 : -1));
    });
    layout(0);
    return { play: function () { go(1); mode = "turned"; }, reset: function () { go(0); mode = "rest"; }, read: function () { return mode; } };
  });

  add("rb-flex-carousel", "液态玻璃边缘走马灯", "shifted", "swatch-rail", function (ui) {
    note(ui, "家居布料色卡。横滑时左右边缘用玻璃感收口，没有折射也能看清色名。");
    var swatches = [["亚麻米", "#e7d3c0"], ["岩灰", "#8d847a"], ["松绿", "#23483a"], ["赤陶", "#9f2d20"], ["雾蓝", "#7ea0b8"], ["麦秆", "#e7c48a"]];
    var box = H.el("div");
    box.style.cssText = "position:relative;margin:8px 12px;overflow:hidden";
    var sc = H.el("div");
    sc.tabIndex = 0;
    sc.style.cssText = "display:flex;gap:8px;overflow:auto;padding:8px 28px;scroll-snap-type:x mandatory";
    swatches.forEach(function (item) {
      var card = H.el("div");
      card.style.cssText = "flex:none;width:92px;scroll-snap-align:center;border-radius:12px;overflow:hidden;border:1px solid #e6d9c8;background:#fffaf4";
      var chip = H.el("div");
      chip.style.cssText = "height:64px;background:" + item[1];
      var name = H.el("p", null, item[0]);
      name.style.cssText = "margin:0;padding:6px;font-size:12px";
      card.append(chip, name);
      sc.append(card);
    });
    ["left", "right"].forEach(function (side) {
      var edge = H.el("div");
      edge.style.cssText = "position:absolute;top:0;bottom:0;width:28px;pointer-events:none;background:" + (side === "left" ? "linear-gradient(90deg,rgba(246,241,232,.92),transparent)" : "linear-gradient(270deg,rgba(246,241,232,.92),transparent)") + ";" + (side === "left" ? "left:0" : "right:0");
      if (!H.reduced()) edge.style.backdropFilter = "blur(4px)";
      box.append(edge);
    });
    box.append(sc);
    ui.body.append(box);
    var mode = "start";
    sc.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); sc.scrollLeft += 100; mode = "shifted"; }
      if (event.key === "ArrowLeft") { event.preventDefault(); sc.scrollLeft -= 100; }
    });
    return {
      play: function () { sc.scrollLeft = 140; mode = "shifted"; },
      reset: function () { sc.scrollLeft = 0; mode = "start"; },
      read: function () { return mode; }
    };
  });

  add("rb-border-glow", "跟手边框辉光", "glow", "template-glow", function (ui) {
    note(ui, "模板卡的边框跟着指针亮，卡内文字不再叠一层聚光。");
    var card = H.el("article");
    card.tabIndex = 0;
    card.style.cssText = "margin:12px;width:min(260px,90%);padding:1px;border-radius:14px;background:#241c16";
    var inner = H.el("div");
    inner.style.cssText = "border-radius:13px;background:#fffaf4;padding:12px";
    inner.append(H.el("strong", null, "店招模板"));
    var line = H.el("p", null, "南窗书局 · 可改店名与营业时间");
    line.style.cssText = "margin:6px 0 0;font-size:13px";
    inner.append(line);
    card.append(inner);
    ui.body.append(card);
    var mode = "off";
    function set(x, y) {
      card.style.background = "radial-gradient(90px 50px at " + x + " " + y + ", #e7c48a, #241c16 72%)";
    }
    card.addEventListener("pointermove", function (event) {
      if (H.reduced()) return;
      var r = card.getBoundingClientRect();
      set((event.clientX - r.left) + "px", (event.clientY - r.top) + "px");
      mode = "glow";
    });
    return {
      play: function () { mode = "glow"; set(H.reduced() ? "50%" : "80%", "0px"); if (H.reduced()) card.style.outline = "2px solid #e7c48a"; },
      reset: function () { mode = "off"; card.style.background = "#241c16"; card.style.outline = "none"; },
      read: function () { return mode; }
    };
  });

  add("rb-counter", "里程表翻数", "rolled", "odometer", function (ui) {
    note(ui, "财务看板「本月收款」。每一位单独翻，不是整段数字淡入。");
    var target = "128460";
    var row = H.el("p");
    row.style.cssText = "margin:12px;font-family:serif;font-size:2rem;font-variant-numeric:tabular-nums";
    row.append(document.createTextNode("¥"));
    var strips = target.split("").map(function () {
      var col = H.el("span");
      col.style.cssText = "display:inline-block;height:1.15em;overflow:hidden;width:.62em;vertical-align:bottom";
      var strip = H.el("span");
      strip.style.cssText = "display:block;transition:none";
      "0123456789".split("").forEach(function (d) {
        var cell = H.el("span", null, d);
        cell.style.cssText = "display:block;height:1.15em;line-height:1.15em;text-align:center";
        strip.append(cell);
      });
      col.append(strip);
      return strip;
    });
    strips.forEach(function (strip, i) {
      if (i === 3) row.append(document.createTextNode(","));
      row.append(strip.parentNode);
    });
    var cap = H.el("span", null, " 本月收款");
    cap.style.cssText = "font-size:14px;color:#7a6a58";
    row.append(cap);
    ui.body.append(row);
    var mode = "zero";
    function show(text, animate) {
      text.split("").forEach(function (ch, i) {
        var y = -Number(ch) * 1.15;
        strips[i].style.transition = animate && !H.reduced() ? "transform .7s cubic-bezier(.22,1,.36,1)" : "none";
        strips[i].style.transitionDelay = animate && !H.reduced() ? (i * 40) + "ms" : "0ms";
        strips[i].style.transform = "translateY(" + y + "em)";
      });
    }
    show("000000", false);
    return {
      play: function () { mode = "rolled"; show(target, true); },
      reset: function () { mode = "zero"; show("000000", false); },
      read: function () { return mode; }
    };
  });

  add("rb-glass-surface", "液态玻璃面板", "lit", "glass-settings", function (ui) {
    note(ui, "设置浮层叠在壁纸上。字保持清楚，弱设备退回半透明。");
    var wall = H.el("div");
    wall.style.cssText = "position:relative;margin:8px 12px;height:160px;border-radius:14px;overflow:hidden;background:linear-gradient(135deg,#7ea0b8,#e7c48a 45%,#9f2d20)";
    var glass = H.el("div");
    glass.style.cssText = "position:absolute;left:16px;right:16px;top:28px;padding:10px 12px;border-radius:14px;background:rgba(255,250,244,.28);border:1px solid rgba(255,250,244,.55);color:#241c16;backdrop-filter:" + (H.reduced() ? "none" : "blur(8px) saturate(1.3)");
    glass.append(H.el("strong", null, "显示与亮度"));
    var line = H.el("p", null, "店内屏 · 自动");
    line.style.cssText = "margin:4px 0 0;font-size:13px";
    var sheen = H.el("span");
    sheen.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55),transparent 70%)";
    glass.append(line, sheen);
    wall.append(glass);
    ui.body.append(wall);
    var mode = "rest";
    glass.addEventListener("pointermove", function () { if (!H.reduced()) { sheen.style.opacity = "1"; mode = "lit"; } });
    return {
      play: function () { mode = "lit"; sheen.style.opacity = H.reduced() ? "0" : "1"; glass.style.background = "rgba(255,250,244,.5)"; },
      reset: function () { mode = "rest"; sheen.style.opacity = "0"; glass.style.background = "rgba(255,250,244,.28)"; },
      read: function () { return mode; }
    };
  });

  add("rb-logo-loop", "品牌标识循环", "loop", "logo-trust", function (ui) {
    note(ui, "他们也在用。单色品牌名循环，悬停暂停并露出全名。");
    var brands = ["南窗书局", "候鸟旅馆", "盐仓咖啡", "灯塔戏院", "北岛印刷", "渡口画室", "周四厨房", "木框眼镜"];
    var band = H.el("div");
    band.tabIndex = 0;
    band.style.cssText = "overflow:hidden;margin:12px 0";
    var track = loopTrack(brands, function (name) {
      var item = H.el("span", null, name);
      item.title = name;
      item.style.cssText = "flex:none;margin-right:22px;font-family:serif;font-size:1.15rem;letter-spacing:.08em";
      return item;
    }, false);
    if (H.reduced()) {
      track.className = "";
      track.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;padding:0 12px";
    }
    band.append(track);
    band.addEventListener("pointerenter", function () { band.classList.add("iq-pause"); });
    band.addEventListener("pointerleave", function () { if (mode === "loop") band.classList.remove("iq-pause"); });
    band.addEventListener("focusin", function () { band.classList.add("iq-pause"); });
    ui.body.append(band);
    var mode = "still";
    return {
      play: function () { mode = "loop"; band.classList.toggle("iq-pause", H.reduced()); },
      reset: function () { mode = "still"; band.classList.add("iq-pause"); },
      read: function () { return mode; },
      boot: function () { mode = H.reduced() ? "still" : "loop"; }
    };
  });

  add("rb-ghost-cursor", "烟雾拖尾光标", "trail", "smoke-cursor", function (ui) {
    note(ui, "插画墙只在桌面跟烟雾。触控与键盘仍用系统光标，点缩略图不会被挡住。");
    var wall = H.el("div");
    wall.tabIndex = 0;
    wall.style.cssText = "position:relative;margin:8px 12px;height:150px;background:#efe6d8;border-radius:12px;overflow:hidden";
    ["渡口", "盐田", "灯塔", "夜窗"].forEach(function (name, i) {
      var thumb = H.el("a", null, name);
      thumb.href = "#piece-" + name;
      thumb.style.cssText = "position:absolute;width:64px;height:48px;display:grid;place-items:center;background:#fffaf4;border:1px solid #e6d9c8;left:" + (12 + (i % 4) * 72) + "px;top:" + (16 + Math.floor(i / 4) * 60) + "px";
      wall.append(thumb);
    });
    var canvas = document.createElement("canvas");
    canvas.width = 320; canvas.height = 150;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    wall.append(canvas);
    ui.body.append(wall);
    var ctx = canvas.getContext("2d");
    var puffs = [];
    var raf = 0;
    var mode = "idle";
    function draw() {
      ctx.clearRect(0, 0, 320, 150);
      puffs.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = "rgba(36,28,22,.35)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    function step() {
      puffs.forEach(function (p) { p.y -= 0.7; p.r += 0.15; p.life -= 0.02; });
      puffs = puffs.filter(function (p) { return p.life > 0; });
      draw();
      if (puffs.length && !H.reduced()) raf = requestAnimationFrame(step);
      else raf = 0;
    }
    function emit(x, y) {
      if (H.reduced()) return;
      mode = "trail";
      puffs.push({ x: x, y: y, r: 6, life: 1 });
      if (!raf) raf = requestAnimationFrame(step);
    }
    wall.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "mouse") return;
      var r = wall.getBoundingClientRect();
      emit((event.clientX - r.left) / r.width * 320, (event.clientY - r.top) / r.height * 150);
    });
    return {
      play: function () {
        mode = "trail";
        if (H.reduced()) return;
        emit(40, 90); emit(110, 80); emit(180, 70);
      },
      reset: function () {
        mode = "idle";
        puffs = [];
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        draw();
      },
      read: function () { return mode; }
    };
  });

  add("rb-profile-card", "全息倾斜名片", "tilt", "holo-card", function (ui) {
    note(ui, "工作室成员名片。倾斜有限度，面上有一层箔网格，不是只有旋转。");
    var card = H.el("article");
    card.tabIndex = 0;
    card.style.cssText = "position:relative;margin:12px;width:min(240px,88%);min-height:120px;padding:12px;border-radius:14px;background:#1b1714;color:#f6f1e8;overflow:hidden;transform-style:preserve-3d;transition:none";
    var foil = H.el("span");
    foil.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:.45;background:repeating-linear-gradient(115deg,rgba(126,160,184,.0) 0 8px,rgba(231,196,138,.35) 8px 10px),radial-gradient(80px 40px at var(--x,20%) var(--y,20%),rgba(255,255,255,.45),transparent 70%)";
    var body = H.el("div");
    body.style.position = "relative";
    body.append(H.el("strong", null, "林夏"));
    var role = H.el("p", null, "店内排版");
    role.style.cssText = "margin:4px 0";
    var bio = H.el("p", null, "负责周四菜单和窗边海报。");
    bio.style.cssText = "margin:0;font-size:13px;color:#e6d9c8";
    body.append(role, bio);
    card.append(foil, body);
    ui.body.append(card);
    var mode = "flat";
    function tilt(px, py) {
      if (H.reduced()) return;
      card.style.transform = "rotateX(" + ((0.5 - py) * 8) + "deg) rotateY(" + ((px - 0.5) * 10) + "deg)";
      foil.style.setProperty("--x", (px * 100) + "%");
      foil.style.setProperty("--y", (py * 100) + "%");
      mode = "tilt";
    }
    card.addEventListener("pointermove", function (event) {
      var r = card.getBoundingClientRect();
      tilt((event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height);
    });
    card.addEventListener("pointerleave", function () { card.style.transform = "none"; mode = "flat"; });
    return {
      play: function () { mode = "tilt"; if (H.reduced()) card.style.outline = "2px solid #e7c48a"; else tilt(0.78, 0.22); },
      reset: function () { mode = "flat"; card.style.transform = "none"; card.style.outline = "none"; },
      read: function () { return mode; }
    };
  });

  add("aceternity-infinite-moving-cards", "无限移动证言卡", "moving", "client-rail", function (ui) {
    note(ui, "代理商客户证言。卡片横移，悬停暂停；需要读完可以停在某一张上。");
    var quotes = [
      ["盐仓咖啡", "窗贴和菜单用了同一套节奏，客人会问是不是一家店。"],
      ["候鸟旅馆", "入住卡不再是静态 PDF，前台自己改得动。"],
      ["灯塔戏院", "开场前的倒计时和票根用的是同一套动效。"]
    ];
    var band = H.el("div");
    band.tabIndex = 0;
    band.style.cssText = "overflow:hidden;margin-top:8px";
    var track = loopTrack(quotes, function (item) {
      var card = H.el("article");
      card.style.cssText = "flex:none;width:240px;margin-right:12px;padding:10px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:12px";
      card.append(H.el("strong", null, item[0]));
      var q = H.el("p", null, item[1]);
      q.style.cssText = "margin:6px 0 0;font-size:13px";
      card.append(q);
      return card;
    }, false);
    if (H.reduced()) {
      track.className = "";
      track.style.cssText = "display:grid;gap:8px;padding:0 12px";
    }
    band.append(track);
    band.addEventListener("pointerenter", function () { band.classList.add("iq-pause"); });
    band.addEventListener("pointerleave", function () { if (mode === "moving") band.classList.remove("iq-pause"); });
    ui.body.append(band);
    var mode = "still";
    return {
      play: function () { mode = "moving"; band.classList.toggle("iq-pause", H.reduced()); },
      reset: function () { mode = "still"; band.classList.add("iq-pause"); },
      read: function () { return mode; },
      boot: function () { if (!H.reduced()) mode = "moving"; }
    };
  });

  add("aceternity-animated-testimonials", "动画证言轮换", "next", "case-quote", function (ui) {
    note(ui, "咨询案例。大段引言和顾问一起换，可以暂停，不是一条跑马灯。");
    var cases = [
      ["盐仓把菜单从一页 PDF 收成可以改价的卡片。", "林夏", "顾问"],
      ["候鸟前台用同一块入住卡，淡季和旺季只换一句。", "阿贵", "店长"],
      ["灯塔把开场字幕和票根颜色对齐，检票不再看错场。", "周宁", "票务"]
    ];
    var box = H.el("div");
    box.style.cssText = "margin:8px 12px;padding:12px;background:#fffaf4;border-radius:12px;border:1px solid #e6d9c8";
    var quote = H.el("p");
    quote.style.cssText = "margin:0;font-family:serif;font-size:1.15rem;min-height:3.2em";
    var who = H.el("p");
    who.style.cssText = "margin:8px 0 0;color:#7a6a58";
    var controls = H.el("div");
    var prev = button("上一条", false);
    var next = button("下一条", false);
    var pause = button("暂停", false);
    controls.append(prev, next, pause);
    box.append(quote, who, controls);
    ui.body.append(box);
    var index = 0;
    var timer = 0;
    var mode = "first";
    var paused = false;
    function paint(i) {
      index = (i + cases.length) % cases.length;
      quote.style.opacity = "0";
      var apply = function () {
        quote.textContent = cases[index][0];
        who.textContent = cases[index][1] + " · " + cases[index][2];
        quote.style.opacity = "1";
      };
      if (H.reduced()) apply();
      else H.tween(180, function (e) { if (e === 1) apply(); });
      mode = index === 0 ? "first" : "next";
    }
    function arm() {
      if (timer) clearInterval(timer);
      if (paused || H.reduced()) return;
      timer = setInterval(function () { paint(index + 1); }, 2800);
    }
    prev.addEventListener("click", function () { paint(index - 1); });
    next.addEventListener("click", function () { paint(index + 1); mode = "next"; });
    pause.addEventListener("click", function () { paused = !paused; pause.textContent = paused ? "继续" : "暂停"; arm(); });
    paint(0);
    return {
      play: function () { paint(1); mode = "next"; },
      reset: function () { paused = false; pause.textContent = "暂停"; paint(0); mode = "first"; arm(); },
      read: function () { return mode; },
      boot: arm
    };
  });

  add("aceternity-text-reveal-card", "刮开揭示文案卡", "revealed", "scratch-card", function (ui) {
    note(ui, "咖啡订阅。表面写着美式，刮开才是浅烘产地。关键信息也有按钮可直接看。");
    var card = H.el("div");
    card.style.cssText = "position:relative;margin:8px 12px;width:min(280px,92%);height:120px;border-radius:12px;overflow:hidden";
    var under = H.el("div");
    under.style.cssText = "position:absolute;inset:0;padding:12px;background:#23483a;color:#f6f1e8";
    under.append(H.el("strong", null, "耶加雪菲 · 浅烘"));
    var detail = H.el("p", null, "柑橘皮和蔗糖，适合这周的手冲。");
    detail.style.cssText = "margin:6px 0 0;font-size:13px";
    under.append(detail);
    var cover = H.el("div");
    cover.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;background:#e7d3c0;color:#241c16;font-family:serif;font-size:1.3rem";
    cover.textContent = "今日美式";
    card.append(under, cover);
    var reveal = button("显示产地", false);
    reveal.style.margin = "0 12px 8px";
    ui.body.append(card, reveal);
    var mode = "covered";
    function set(p) {
      cover.style.opacity = String(1 - p);
      cover.style.clipPath = "inset(0 " + (p * 100) + "% 0 0)";
      mode = p > 0.6 ? "revealed" : "covered";
    }
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch" || H.reduced()) return;
      var r = card.getBoundingClientRect();
      set(Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)));
    });
    reveal.addEventListener("click", function () { set(mode === "revealed" ? 0 : 1); });
    return { play: function () { set(1); mode = "revealed"; }, reset: function () { set(0); mode = "covered"; }, read: function () { return mode; } };
  });

  add("aceternity-moving-border", "周缘走光边框", "moving", "path-border", function (ui) {
    note(ui, "生成按钮的亮点沿着圆角边走，不是整颗按钮闪烁。");
    var wrap = H.el("div");
    wrap.style.cssText = "margin:18px 12px;width:160px;height:48px;position:relative";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 160 48");
    svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    var rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", "1"); rect.setAttribute("y", "1"); rect.setAttribute("width", "158"); rect.setAttribute("height", "46"); rect.setAttribute("rx", "23");
    rect.setAttribute("fill", "none"); rect.setAttribute("stroke", "#e7c48a"); rect.setAttribute("stroke-width", "2");
    rect.setAttribute("stroke-dasharray", "28 220"); rect.setAttribute("pathLength", "248");
    svg.appendChild(rect);
    var label = H.el("span", null, "生成本周菜单");
    label.style.cssText = "position:absolute;inset:0;display:grid;place-items:center";
    wrap.append(svg, label);
    ui.body.append(wrap);
    var offset = 0;
    var timer = 0;
    var mode = "still";
    function tick() {
      offset = (offset + 4) % 248;
      rect.setAttribute("stroke-dashoffset", String(-offset));
    }
    return {
      play: function () {
        mode = "moving";
        if (timer) clearInterval(timer);
        if (H.reduced()) { rect.setAttribute("stroke", "#9f2d20"); return; }
        timer = setInterval(tick, 40);
      },
      reset: function () {
        mode = "still";
        if (timer) clearInterval(timer);
        timer = 0;
        offset = 0;
        rect.setAttribute("stroke-dashoffset", "0");
        rect.setAttribute("stroke", "#e7c48a");
      },
      read: function () { return mode; },
      boot: function () { if (!H.reduced()) { mode = "moving"; timer = setInterval(tick, 40); } }
    };
  });

  add("aceternity-card-spotlight", "卡片聚光灯", "spot", "doc-spot", function (ui) {
    note(ui, "文档三张能力卡。光打在文字周围，不盖住检索、编排、发布。");
    var items = [["检索", "在已有案例里找接近的运动。"], ["编排", "把提示词按场景拼进页面。"], ["发布", "画廊和详情用同一套组件。"]];
    var row = H.el("div");
    row.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:8px 12px";
    var cards = items.map(function (item) {
      var card = H.el("article");
      card.tabIndex = 0;
      card.style.cssText = "position:relative;flex:1;min-width:120px;padding:10px;border-radius:12px;background:#241c16;color:#f6f1e8;overflow:hidden";
      var glow = H.el("span");
      glow.style.cssText = "position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:rgba(231,196,138,.45);opacity:0;pointer-events:none";
      var body = H.el("div");
      body.style.position = "relative";
      body.append(H.el("strong", null, item[0]));
      var p = H.el("p", null, item[1]);
      p.style.cssText = "margin:4px 0 0;font-size:12px;color:#e6d9c8";
      body.append(p);
      card.append(glow, body);
      card.addEventListener("pointermove", function (event) {
        if (H.reduced()) return;
        var r = card.getBoundingClientRect();
        glow.style.left = (event.clientX - r.left) + "px";
        glow.style.top = (event.clientY - r.top) + "px";
        glow.style.opacity = "1";
      });
      card.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
      row.append(card);
      return glow;
    });
    ui.body.append(row);
    var mode = "dim";
    return {
      play: function () { mode = "spot"; cards[0].style.left = "40px"; cards[0].style.top = "28px"; cards[0].style.opacity = H.reduced() ? "0" : "1"; if (H.reduced()) cards[0].parentNode.style.outline = "1px solid #e7c48a"; },
      reset: function () { mode = "dim"; cards.forEach(function (g) { g.style.opacity = "0"; g.parentNode.style.outline = "none"; }); },
      read: function () { return mode; }
    };
  });

  add("aceternity-images-slider", "全屏图集滑页", "next", "project-slides", function (ui) {
    note(ui, "建筑项目。左右键或按钮换页，弱运动时直接切到下一张。");
    var slides = [
      ["滨江美术馆", "沿江一侧把展厅压到两层，留出看潮的平台。"],
      ["盐仓改造", "原来的粮仓改成阅读席，天窗还在。"],
      ["灯塔旅馆", "楼梯间的颜色和票根用的是同一块赤陶。"]
    ];
    var frame = H.el("div");
    frame.tabIndex = 0;
    frame.style.cssText = "position:relative;margin:8px 12px;height:150px;border-radius:12px;overflow:hidden;background:#1b1714;color:#f6f1e8";
    var title = H.el("strong");
    title.style.cssText = "position:absolute;left:12px;bottom:36px;font-family:serif;font-size:1.3rem";
    var copy = H.el("p");
    copy.style.cssText = "position:absolute;left:12px;right:12px;bottom:12px;margin:0;font-size:12px";
    var prev = button("上一张", false);
    var next = button("下一张", false);
    prev.style.cssText += ";position:absolute;left:8px;top:8px";
    next.style.cssText += ";position:absolute;right:8px;top:8px";
    frame.append(title, copy, prev, next);
    ui.body.append(frame);
    var index = 0;
    var mode = "first";
    var colors = ["#7ea0b8", "#23483a", "#9f2d20"];
    function show(i) {
      index = (i + slides.length) % slides.length;
      title.textContent = slides[index][0];
      copy.textContent = slides[index][1];
      frame.style.background = colors[index];
      mode = index === 0 ? "first" : "next";
    }
    function step(delta) {
      if (H.reduced()) { show(index + delta); return; }
      frame.style.opacity = ".4";
      H.tween(160, function (e) { if (e === 1) { show(index + delta); frame.style.opacity = "1"; } });
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    frame.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    });
    show(0);
    return { play: function () { show(1); mode = "next"; }, reset: function () { show(0); mode = "first"; }, read: function () { return mode; } };
  });

  add("aceternity-layout-grid", "点击展开布局网格", "open", "photo-grid", function (ui) {
    note(ui, "摄影精选 2×2。一次只展开一格，Esc 收回。");
    var photos = [["渡口", "晨雾还没散，栈桥上只有送报的人。"], ["盐田", "退潮后的纹理被收成封面。"], ["夜窗", "靠窗席的灯比街灯暖。"], ["码头", "最后一班船的绳子还是湿的。"]];
    var grid = H.el("div");
    grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 12px;position:relative";
    var detail = H.el("div");
    detail.hidden = true;
    detail.style.cssText = "grid-column:1 / -1;padding:10px;background:#fffaf4;border:1px solid #241c16;border-radius:10px";
    var cells = photos.map(function (photo) {
      var cell = button(photo[0], false);
      cell.style.cssText += ";min-height:48px;border-radius:8px;background:#e7d3c0";
      cell.addEventListener("click", function () { open(photo); });
      return cell;
    });
    cells.forEach(function (cell) { grid.append(cell); });
    grid.append(detail);
    ui.body.append(grid);
    var mode = "grid";
    function open(photo) {
      mode = "open";
      detail.hidden = false;
      detail.replaceChildren(H.el("strong", null, photo[0]), H.el("p", null, photo[1]));
      detail.querySelector("p").style.margin = "4px 0 0";
    }
    function close() { mode = "grid"; detail.hidden = true; }
    grid.addEventListener("keydown", function (event) { if (event.key === "Escape") close(); });
    return { play: function () { open(photos[0]); }, reset: close, read: function () { return mode; } };
  });

  add("aceternity-animated-tooltip", "重叠头像动效提示", "shown", "contributor-tip", function (ui) {
    note(ui, "文档贡献者。悬停或聚焦时头像浮起，并写出名字。");
    var people = [["林", "林夏"], ["阿", "阿贵"], ["周", "周宁"]];
    var row = H.el("div");
    row.style.cssText = "display:flex;margin:16px 12px";
    var tip = H.el("p", null, "本页贡献者");
    tip.style.cssText = "margin:0 12px;min-height:1.2em;color:#7a6a58;font-size:13px";
    var mode = "rest";
    people.forEach(function (person, i) {
      var b = button(person[0], false);
      b.setAttribute("aria-label", person[1]);
      b.style.cssText += ";width:40px;height:40px;border-radius:50%;margin-left:" + (i ? "-8px" : "0") + ";background:#fffaf4;position:relative;transition:none";
      function show() {
        mode = "shown";
        b.style.transform = "translateY(-8px)";
        b.style.zIndex = "1";
        tip.textContent = person[1] + " 写了这一节";
      }
      function hide() { b.style.transform = "none"; }
      b.addEventListener("pointerenter", show);
      b.addEventListener("focus", show);
      b.addEventListener("pointerleave", hide);
      b.addEventListener("blur", hide);
      b.addEventListener("click", show);
      row.append(b);
    });
    ui.body.append(row, tip);
    return {
      play: function () { row.children[0].dispatchEvent(new Event("focus")); mode = "shown"; },
      reset: function () {
        Array.from(row.children).forEach(function (b) { b.style.transform = "none"; });
        tip.textContent = "本页贡献者";
        mode = "rest";
      },
      read: function () { return mode; }
    };
  });

  add("aceternity-sticky-banner", "粘性顶栏公告", "hidden", "promo-banner", function (ui) {
    note(ui, "店顶公告。向下滚动收起，向上滚动回来，也可以直接关掉。");
    var page = H.el("div");
    page.tabIndex = 0;
    page.style.cssText = "margin:8px 12px;height:150px;overflow:auto;border:1px solid #e6d9c8;border-radius:10px;background:#fffaf4";
    var bar = H.el("div");
    bar.style.cssText = "position:sticky;top:0;display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px 10px;background:#241c16;color:#f6f1e8";
    bar.append(H.el("span", null, "全场满 199 包邮 · 周四截止"));
    var close = button("关闭", false);
    close.style.cssText += ";background:#e7c48a;color:#241c16;border:0";
    bar.append(close);
    var body = H.el("div");
    body.style.padding = "10px";
    ["诗集", "茶饮", "帆布袋", "夜航票", "会员卡"].forEach(function (name) {
      var p = H.el("p", null, name + " 仍可本日自取。");
      p.style.margin = "0 0 18px";
      body.append(p);
    });
    page.append(bar, body);
    ui.body.append(page);
    var mode = "shown";
    var dismissed = false;
    var last = 0;
    function hide(next) {
      mode = next;
      bar.style.transform = next === "hidden" || dismissed ? "translateY(-110%)" : "none";
    }
    page.addEventListener("scroll", function () {
      if (dismissed) return;
      var dy = page.scrollTop - last;
      if (Math.abs(dy) < 4) return;
      hide(dy > 0 && page.scrollTop > 8 ? "hidden" : "shown");
      last = page.scrollTop;
    });
    close.addEventListener("click", function () { dismissed = true; hide("hidden"); });
    return {
      play: function () { page.scrollTop = 48; hide("hidden"); },
      reset: function () { dismissed = false; page.scrollTop = 0; last = 0; hide("shown"); },
      read: function () { return mode; }
    };
  });

  add("aceternity-glare-card", "眩光倾斜卡", "glare", "member-glare", function (ui) {
    note(ui, "年度会员卡。倾斜很小，眩光是一层透明高光，和全息箔名片不是同一张。");
    var card = H.el("article");
    card.tabIndex = 0;
    card.style.cssText = "position:relative;margin:12px;width:min(250px,90%);padding:12px;border-radius:14px;background:linear-gradient(160deg,#241c16,#3a2a22);color:#f6f1e8;overflow:hidden;transition:none";
    var glare = H.el("span");
    glare.style.cssText = "position:absolute;inset:-20%;pointer-events:none;opacity:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.7),transparent 65%)";
    card.append(H.el("strong", null, "林夏"));
    var tier = H.el("p", null, "年度会员 · 有效期至 12 月");
    tier.style.cssText = "margin:6px 0 0;font-size:13px;color:#e7c48a";
    card.append(tier, glare);
    ui.body.append(card);
    var mode = "flat";
    card.addEventListener("pointermove", function (event) {
      if (H.reduced()) return;
      var r = card.getBoundingClientRect();
      var px = (event.clientX - r.left) / r.width;
      var py = (event.clientY - r.top) / r.height;
      card.style.transform = "rotateX(" + ((0.5 - py) * 6) + "deg) rotateY(" + ((px - 0.5) * 8) + "deg)";
      glare.style.transform = "translate(" + ((px - 0.5) * 30) + "px," + ((py - 0.5) * 20) + "px)";
      glare.style.opacity = "1";
      mode = "glare";
    });
    card.addEventListener("pointerleave", function () { card.style.transform = "none"; glare.style.opacity = "0"; mode = "flat"; });
    return {
      play: function () {
        mode = "glare";
        if (H.reduced()) card.style.outline = "2px solid #e7c48a";
        else { card.style.transform = "rotateX(4deg) rotateY(-6deg)"; glare.style.opacity = "1"; }
      },
      reset: function () { mode = "flat"; card.style.transform = "none"; card.style.outline = "none"; glare.style.opacity = "0"; },
      read: function () { return mode; }
    };
  });

  add("aceternity-container-text-flip", "容器内翻词", "flipped", "role-flip", function (ui) {
    note(ui, "招聘句里的职位在固定高度里翻转，不会把下面的按钮顶走。");
    var words = ["排版", "编辑", "店员"];
    var row = H.el("p");
    row.style.cssText = "margin:12px;font-family:serif;font-size:1.4rem";
    row.append(document.createTextNode("我们在招 "));
    var box = H.el("span");
    box.style.cssText = "display:inline-block;height:1.3em;overflow:hidden;vertical-align:bottom;min-width:3em";
    var word = H.el("span", null, words[0]);
    word.style.cssText = "display:block;transition:none";
    box.append(word);
    row.append(box);
    var list = H.el("p", null, "职位：" + words.join("、"));
    list.style.cssText = "margin:0 12px;color:#7a6a58;font-size:12px";
    var pause = button("暂停", false);
    pause.style.margin = "8px 12px";
    ui.body.append(row, list, pause);
    var index = 0;
    var timer = 0;
    var paused = false;
    var mode = "first";
    function show(i) {
      index = (i + words.length) % words.length;
      if (H.reduced()) word.textContent = words[index];
      else H.tween(220, function (e) {
        word.style.transform = "translateY(" + (-e * 1.2) + "em)";
        word.style.opacity = String(1 - e);
        if (e === 1) { word.textContent = words[index]; word.style.transform = "translateY(.4em)"; word.style.opacity = "0"; }
      });
      if (!H.reduced()) setTimeout(function () { word.style.transform = "none"; word.style.opacity = "1"; }, 230);
      mode = index === 0 ? "first" : "flipped";
    }
    function arm() {
      if (timer) clearInterval(timer);
      if (paused || H.reduced()) return;
      timer = setInterval(function () { show(index + 1); }, 1600);
    }
    pause.addEventListener("click", function () { paused = !paused; pause.textContent = paused ? "继续" : "暂停"; arm(); });
    return {
      play: function () { show(1); mode = "flipped"; },
      reset: function () { paused = false; pause.textContent = "暂停"; show(0); mode = "first"; if (timer) clearInterval(timer); },
      read: function () { return mode; },
      boot: arm
    };
  });

  add("animate-avatar-group", "头像组浮起提示", "lifted", "kanban-avatars", function (ui) {
    note(ui, "看板卡底部的参与者。浮起后提示在组内滑到对应的人，不单独弹一层。");
    var card = H.el("article");
    card.style.cssText = "margin:10px 12px;padding:10px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:12px";
    card.append(H.el("strong", null, "排版课大纲"));
    var sub = H.el("p", null, "把周四的练习收成三步。");
    sub.style.cssText = "margin:4px 0 8px;font-size:13px;color:#7a6a58";
    var people = [["陈", "陈麦 · 练习"], ["林", "林夏 · 讲义"], ["周", "周宁 · 物料"]];
    var row = H.el("div");
    row.style.cssText = "position:relative;display:flex;min-height:48px";
    var slider = H.el("span");
    slider.style.cssText = "position:absolute;left:0;top:-18px;font-size:12px;background:#241c16;color:#f6f1e8;padding:2px 6px;border-radius:6px;opacity:0;transition:none";
    var buttons = people.map(function (person, i) {
      var b = button(person[0], false);
      b.style.cssText += ";width:36px;height:36px;border-radius:50%;margin-right:-6px;background:#efe6d8;transition:none";
      b.addEventListener("pointerenter", function () { lift(i); });
      b.addEventListener("focus", function () { lift(i); });
      b.addEventListener("pointerleave", function () { b.style.transform = "none"; });
      row.append(b);
      return b;
    });
    row.append(slider);
    card.append(sub, row);
    ui.body.append(card);
    var mode = "rest";
    function lift(i) {
      mode = "lifted";
      buttons.forEach(function (b, n) { b.style.transform = n === i ? "translateY(-8px)" : "none"; });
      slider.textContent = people[i][1];
      slider.style.opacity = "1";
      slider.style.transform = "translateX(" + (i * 30) + "px)";
    }
    return {
      play: function () { lift(1); },
      reset: function () { mode = "rest"; buttons.forEach(function (b) { b.style.transform = "none"; }); slider.style.opacity = "0"; },
      read: function () { return mode; }
    };
  });

  add("animate-copy-button", "复制成功勾选", "copied", "copy-check", function (ui) {
    note(ui, "安装命令旁边的复制。成功后图标收成勾，并告诉辅助技术已复制。");
    var row = H.el("div");
    row.style.cssText = "margin:12px;display:flex;gap:8px;align-items:center;padding:8px;background:#1b1714;color:#f6f1e8;border-radius:10px";
    var code = H.el("code", null, "npm i @nan/toast");
    code.style.flex = "1";
    var btn = button("复制", false);
    btn.style.cssText += ";background:#fffaf4;color:#241c16";
    var live = H.el("span", null, "");
    live.setAttribute("aria-live", "polite");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden";
    row.append(code, btn);
    ui.body.append(row, live);
    var mode = "idle";
    var timer = 0;
    function setCopied(on) {
      mode = on ? "copied" : "idle";
      btn.textContent = on ? "已复制 ✓" : "复制";
      live.textContent = on ? "已复制安装命令" : "";
      if (timer) clearTimeout(timer);
      if (on) timer = setTimeout(function () { setCopied(false); }, 1600);
    }
    btn.addEventListener("click", function () { setCopied(true); });
    return { play: function () { setCopied(true); mode = "copied"; }, reset: function () { if (timer) clearTimeout(timer); setCopied(false); mode = "idle"; }, read: function () { return mode; } };
  });

  add("animate-magnetic", "磁吸包裹", "pulled", "footer-magnet", function (ui) {
    note(ui, "作品集底栏。指针靠近时图标只挪一点点，松手弹回。触控不吸。");
    var bar = H.el("div");
    bar.style.cssText = "margin:16px 12px;display:flex;gap:8px";
    var names = ["作品", "关于", "笔记", "联系"];
    var icons = names.map(function (name) {
      var b = button(name, false);
      b.style.cssText += ";transition:none";
      bar.append(b);
      return b;
    });
    ui.body.append(bar);
    var mode = "rest";
    var active = null;
    var job = null;
    function place(btn, x, y) {
      if (job) job.stop();
      var sx = 0;
      var sy = 0;
      var match = (btn.style.transform || "").match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
      if (match) { sx = Number(match[1]); sy = Number(match[2]); }
      job = H.tween(H.reduced() ? 0 : 280, function (e) {
        btn.style.transform = "translate(" + (sx + (x - sx) * e).toFixed(2) + "px," + (sy + (y - sy) * e).toFixed(2) + "px)";
      });
    }
    bar.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch" || H.reduced()) return;
      var best = null;
      var bestD = 70;
      icons.forEach(function (b) {
        var r = b.getBoundingClientRect();
        var d = Math.hypot(event.clientX - (r.left + r.width / 2), event.clientY - (r.top + r.height / 2));
        if (d < bestD) { bestD = d; best = b; }
      });
      if (active && active !== best) place(active, 0, 0);
      active = best;
      if (!best) { mode = "rest"; return; }
      var r = best.getBoundingClientRect();
      var dx = Math.max(-10, Math.min(10, (event.clientX - (r.left + r.width / 2)) * 0.25));
      var dy = Math.max(-8, Math.min(8, (event.clientY - (r.top + r.height / 2)) * 0.25));
      place(best, dx, dy);
      mode = "pulled";
    });
    bar.addEventListener("pointerleave", function () { if (active) place(active, 0, 0); active = null; mode = "rest"; });
    return {
      play: function () { mode = "pulled"; place(icons[1], 8, -4); },
      reset: function () { mode = "rest"; icons.forEach(function (b) { b.style.transform = "none"; }); },
      read: function () { return mode; }
    };
  });

  add("kokonut-file-upload", "多文件上传进度", "progress", "asset-upload", function (ui) {
    note(ui, "品牌物料。每个文件单独走进度，失败的可以重试，完成的打勾。");
    var files = [
      { name: "品牌手册.pdf", state: "wait", value: 0 },
      { name: "主视觉.png", state: "wait", value: 0 },
      { name: "字体授权.txt", state: "wait", value: 0 }
    ];
    var list = H.el("div");
    list.style.cssText = "margin:8px 12px;display:grid;gap:8px";
    var rows = files.map(function (file) {
      var row = H.el("div");
      row.style.cssText = "padding:8px;background:#fffaf4;border:1px solid #e6d9c8;border-radius:8px";
      var head = H.el("div", null, file.name);
      var bar = H.el("div");
      bar.style.cssText = "height:6px;margin-top:6px;background:#efe6d8;border-radius:99px;overflow:hidden";
      var fill = H.el("div");
      fill.style.cssText = "height:100%;width:0;background:#23483a;transition:none";
      bar.append(fill);
      var retry = button("重试", false);
      retry.hidden = true;
      retry.addEventListener("click", function () { file.state = "run"; file.value = 0.15; retry.hidden = true; paint(); });
      row.append(head, bar, retry);
      list.append(row);
      return { fill: fill, retry: retry, head: head };
    });
    var start = button("选择物料", true);
    start.style.margin = "0 12px 8px";
    ui.body.append(list, start);
    var mode = "empty";
    var timer = 0;
    function paint() {
      files.forEach(function (file, i) {
        rows[i].fill.style.width = Math.round(file.value * 100) + "%";
        rows[i].head.textContent = file.name + (file.state === "done" ? " · 完成" : file.state === "fail" ? " · 失败" : "");
        rows[i].retry.hidden = file.state !== "fail";
        rows[i].fill.style.background = file.state === "fail" ? "#9f2d20" : "#23483a";
      });
    }
    function tick() {
      files.forEach(function (file, i) {
        if (file.state !== "run") return;
        file.value = Math.min(1, file.value + (i === 2 ? 0.08 : 0.18));
        if (i === 2 && file.value > 0.45 && file.value < 0.7) file.state = "fail";
        else if (file.value >= 1) file.state = "done";
      });
      paint();
      if (files.every(function (file) { return file.state === "done" || file.state === "fail"; })) {
        clearInterval(timer);
        timer = 0;
      }
    }
    function begin() {
      mode = "progress";
      files[0].state = "run"; files[0].value = 0.2;
      files[1].state = "run"; files[1].value = 0.05;
      files[2].state = "run"; files[2].value = 0.05;
      paint();
      if (timer) clearInterval(timer);
      if (!H.reduced()) timer = setInterval(tick, 280);
      else files.forEach(function (file, i) { file.value = i === 2 ? 0.5 : 1; file.state = i === 2 ? "fail" : "done"; });
      if (H.reduced()) paint();
    }
    start.addEventListener("click", begin);
    return {
      play: begin,
      reset: function () {
        if (timer) clearInterval(timer);
        timer = 0;
        mode = "empty";
        files.forEach(function (file) { file.state = "wait"; file.value = 0; });
        paint();
      },
      read: function () { return mode; }
    };
  });

  add("kokonut-smooth-tab", "弹簧滑动标签", "tab", "recipe-tabs", function (ui) {
    note(ui, "食谱三栏。指示器跟着手指走，松手后弹簧吸到最近一栏。");
    var tabs = [
      ["步骤", "温杯，闷蒸 30 秒，再绕圈注水到 220 克。"],
      ["食材", "浅烘 15 克，92 度的水，滤杯用麻布那只。"],
      ["营养", "这一杯大约 80 毫升，几乎没有糖。"]
    ];
    var bar = H.el("div");
    bar.style.cssText = "position:relative;display:flex;margin:8px 12px;background:#efe6d8;border-radius:999px;padding:4px";
    var indicator = H.el("span");
    indicator.style.cssText = "position:absolute;top:4px;bottom:4px;left:4px;width:calc(33.33% - 2px);background:#fffaf4;border-radius:999px;transition:none";
    var buttons = tabs.map(function (tab, i) {
      var b = button(tab[0], false);
      b.style.cssText += ";flex:1;position:relative;border:0;background:transparent";
      b.addEventListener("click", function () { select(i); });
      return b;
    });
    bar.append(indicator);
    buttons.forEach(function (b) { bar.append(b); });
    var panel = H.el("p", null, tabs[0][1]);
    panel.style.cssText = "margin:8px 12px;min-height:3em";
    ui.body.append(bar, panel);
    var index = 0;
    var x = 0;
    var mode = "steps";
    function paint(px) {
      indicator.style.transform = "translateX(" + px + "px)";
    }
    function width() { return bar.clientWidth ? (bar.clientWidth - 8) / 3 : 80; }
    function select(i) {
      index = i;
      mode = i === 0 ? "steps" : "tab";
      panel.textContent = tabs[i][1];
      var target = width() * i;
      if (H.reduced()) { x = target; paint(x); return; }
      var from = x;
      H.tween(360, function (e) {
        var spring = 1 - Math.pow(1 - e, 3);
        x = from + (target - from) * spring;
        paint(x);
      });
    }
    bar.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); select(Math.min(2, index + 1)); }
      if (event.key === "ArrowLeft") { event.preventDefault(); select(Math.max(0, index - 1)); }
    });
    var drag = null;
    indicator.addEventListener("pointerdown", function (event) {
      drag = { x: event.clientX, base: x };
      indicator.setPointerCapture(event.pointerId);
    });
    indicator.addEventListener("pointermove", function (event) {
      if (!drag || H.reduced()) return;
      x = drag.base + (event.clientX - drag.x);
      paint(x);
    });
    indicator.addEventListener("pointerup", function () {
      if (!drag) return;
      drag = null;
      var nearest = Math.max(0, Math.min(2, Math.round(x / width())));
      select(nearest);
    });
    return { play: function () { select(1); mode = "tab"; }, reset: function () { select(0); mode = "steps"; }, read: function () { return mode; } };
  });
})();
