(function () {
  "use strict";

  var STORAGE_KEY = "pua-system-v1";
  var ALL_SCENES = ["daily", "perf", "salary", "overtime", "blame", "resign", "teambuild", "pie"];

  var PERSONAS = [
    { id: "boss", name: "老板", mark: "老", color: "#1f2a24", mood: "语重心长", sub: "画饼界天花板" },
    { id: "hr", name: "HR", mark: "H", color: "#8a3b32", mood: "面带微笑", sub: "用爱发电专员" },
    { id: "leader", name: "直属领导", mark: "领", color: "#2c3e6b", mood: "恨铁不成钢", sub: "绩效守门员" },
    { id: "mentor", name: "导师", mark: "师", color: "#6b4a1f", mood: "过来人语气", sub: "过来人（来砍你）" }
  ];

  var SCENES = [
    { id: "daily", name: "日常敲打" },
    { id: "perf", name: "绩效面谈" },
    { id: "salary", name: "谈薪" },
    { id: "overtime", name: "加班" },
    { id: "blame", name: "甩锅" },
    { id: "resign", name: "离职挽留" },
    { id: "teambuild", name: "团建" },
    { id: "pie", name: "画饼" }
  ];

  var PHRASES = [
    { t: "我从你身上看到了我年轻时候的影子，所以我才对你要求这么严。", r: "免费加班的名额，就决定是你了。", p: ["boss", "leader"], s: ALL_SCENES },
    { t: "公司现在正是用人之际，你要有大局观。", r: "一个人干三个人的活，还别提加钱。", p: ["boss", "leader"], s: ["daily", "overtime", "perf", "blame"] },
    { t: "年轻人不要只盯着工资，要看成长。", r: "成长归你，钱归公司。", p: ["boss", "hr", "mentor"], s: ["daily", "salary", "perf"] },
    { t: "这个项目做成了，少不了你的好处。", r: "好处就是下次还有项目。", p: ["boss", "leader"], s: ["pie", "daily", "overtime"] },
    { t: "我对事不对人。", r: "对，说的就是你这个人。", p: ["boss", "leader"], s: ["daily", "blame", "perf"] },
    { t: "你为什么总觉得我在针对你？我这是为你好。", r: "我确实在针对你，但你不能有情绪。", p: ["boss", "leader", "mentor"], s: ["daily", "perf", "blame"] },
    { t: "我们是一个团队，要有主人翁意识。", r: "主人翁的责任，打工人的工资。", p: ["boss", "leader", "hr"], s: ["daily", "overtime", "teambuild"] },
    { t: "你不干，有的是人干。", r: "你不干，我明天就能招到更便宜的。", p: ["boss"], s: ["daily", "salary", "overtime", "resign"] },
    { t: "现在的年轻人，抗压能力太差了。", r: "你居然还想准点下班。", p: ["boss", "leader"], s: ["daily", "overtime", "perf"] },
    { t: "要学会感恩。", r: "感恩这份工作还给你留着。", p: ["boss", "hr"], s: ["daily", "perf", "salary"] },
    { t: "我说话直，你别往心里去。", r: "我骂完爽了，你难受是你的事。", p: ["boss", "leader"], s: ["daily", "blame", "perf"] },
    { t: "格局打开一点。", r: "钱就先别要了。", p: ["boss", "leader"], s: ["daily", "salary", "pie"] },
    { t: "公司不会亏待任何一个努力的人。", r: "但会亏待不加班的人。", p: ["boss", "hr"], s: ["daily", "overtime", "perf"] },
    { t: "你要把公司当成自己的家。", r: "家里可没有加班费。", p: ["boss", "leader"], s: ["daily", "overtime", "teambuild"] },
    { t: "等公司上市了，期权兑现，你就是元老。", r: "上市日期，大概和你的头发一起消失。", p: ["boss", "leader"], s: ["pie", "salary", "daily"] },
    { t: "先把这一版做出来，后面资源都会跟上。", r: "后面的资源，就是后面那张饼。", p: ["boss", "leader"], s: ["pie", "overtime", "daily"] },
    { t: "明年这个时候，你就是这个团队的负责人。", r: "明年这个时候，这个团队可能就没了。", p: ["boss", "leader"], s: ["pie", "perf", "daily"] },
    { t: "我们现在做的，是一件改变行业的大事。", r: "工资改变不了，先改变一下你的认知。", p: ["boss", "leader"], s: ["pie", "daily", "teambuild"] },
    { t: "你是我重点培养的对象。", r: "重点培养你多干活的能力。", p: ["boss", "leader", "mentor"], s: ["pie", "daily", "perf"] },
    { t: "这个需求很急，今晚辛苦一下。", r: "今晚之后，还有明晚。", p: ["boss", "leader"], s: ["overtime", "daily"] },
    { t: "我们是弹性工作制，做完就能走。", r: "做完，大概就明天了。", p: ["boss", "hr", "leader"], s: ["overtime", "daily"] },
    { t: "大家都还在，你走这么早？", r: "别人卷，你凭什么不卷。", p: ["boss", "leader"], s: ["overtime", "daily"] },
    { t: "辛苦是暂时的，成长是永久的。", r: "加班费是暂时的，没有是永久的。", p: ["boss", "leader", "mentor"], s: ["overtime", "perf", "pie"] },
    { t: "年轻人多干点，都是给自己干的。", r: "给自己干，给公司赚。", p: ["boss", "leader", "mentor"], s: ["overtime", "pie", "daily"] },
    { t: "这个锅你先背着，我心里有数。", r: "我心里有数，但你得背。", p: ["boss", "leader"], s: ["blame", "daily"] },
    { t: "出了问题，先从自己身上找原因。", r: "我的原因，就不用找了。", p: ["boss", "leader", "mentor"], s: ["blame", "perf", "daily"] },
    { t: "你怎么不早说？", r: "你说了我也未必听，但锅是你的。", p: ["boss", "leader"], s: ["blame", "daily"] },
    { t: "这个方向当初不是你提的吗？", r: "成功了是我领导有方，失败了是你执行不力。", p: ["boss", "leader"], s: ["blame", "perf", "daily"] },
    { t: "我不要过程，我只要结果。", r: "过程你熬夜，结果算我的。", p: ["boss", "leader"], s: ["blame", "overtime", "perf"] },
    { t: "外面没有你想的那么好。", r: "外面可能没那么好，但至少不用听我说这些。", p: ["boss", "hr", "leader"], s: ["resign", "salary", "daily"] },
    { t: "再考虑考虑，公司还是很看重你的。", r: "看重你，是因为还没招到接替你的人。", p: ["boss", "hr", "leader"], s: ["resign", "daily"] },
    { t: "你现在走，之前的努力就白费了。", r: "你留下，之前的努力也不一定有回报。", p: ["boss", "leader"], s: ["resign", "perf"] },
    { t: "人要有始有终，把这个项目做完再走。", r: "做完这个，还有下一个。", p: ["boss", "leader"], s: ["resign", "overtime", "pie"] },
    { t: "这次团建大家 AA，主要是增进感情。", r: "增进感情，顺便省点预算。", p: ["boss", "hr", "leader"], s: ["teambuild", "daily"] },
    { t: "周末团建不强制，但希望大家都到。", r: "不强制，和你的绩效有关而已。", p: ["boss", "hr", "leader"], s: ["teambuild", "perf"] },
    { t: "团建就是放松，别有压力。", r: "放松完，周一记得交方案。", p: ["boss", "leader"], s: ["teambuild", "overtime"] },
    { t: "我们公司的薪资，在行业里是有竞争力的。", r: "有竞争力的，是工作量。", p: ["hr"], s: ["salary", "daily", "perf"] },
    { t: "我们更看重你的潜力和成长。", r: "所以钱就先别谈了。", p: ["hr"], s: ["salary", "daily", "perf"] },
    { t: "公司文化很扁平，大家都很 open。", r: "扁平到老板可以直接骂你。", p: ["hr"], s: ["daily", "teambuild", "perf"] },
    { t: "我们提倡工作生活平衡。", r: "提倡而已，又没说要做到。", p: ["hr"], s: ["daily", "overtime", "teambuild"] },
    { t: "你的简历很优秀，但这个岗位需要更有经验的人。", r: "需要更便宜的人。", p: ["hr"], s: ["daily", "salary", "perf"] },
    { t: "我们会在一周内给你答复。", r: "一周内，你会自己来问我们。", p: ["hr"], s: ["daily", "salary", "resign"] },
    { t: "这次调薪名额有限，你是重点考虑对象。", r: "重点考虑，怎么不给你调。", p: ["hr", "leader"], s: ["salary", "perf"] },
    { t: "涨薪要看综合表现，不只是工作量。", r: "综合表现，是指老板的心情。", p: ["hr", "leader"], s: ["salary", "perf"] },
    { t: "你的期望我们理解，但公司有薪酬体系。", r: "体系的作用，就是拒绝你。", p: ["hr"], s: ["salary"] },
    { t: "先做出成绩，钱不是问题。", r: "钱，才是最大的问题。", p: ["hr", "leader"], s: ["salary", "pie", "perf"] },
    { t: "这次绩效是 B，但你的付出大家都看在眼里。", r: "看在眼里，钱上看不到。", p: ["hr", "leader"], s: ["perf"] },
    { t: "绩效是相对的，不是针对你个人。", r: "就是针对你个人。", p: ["hr", "leader"], s: ["perf"] },
    { t: "给你打低绩效是为你好，帮你认清差距。", r: "认清差距，好继续少给你钱。", p: ["hr", "leader"], s: ["perf"] },
    { t: "明年好好干，冲一下 A。", r: "明年再给你画一次。", p: ["hr", "leader"], s: ["perf", "pie", "salary"] },
    { t: "能跟我聊聊吗？是哪里让你不开心？", r: "聊完，看看能不能用情怀留住你。", p: ["hr"], s: ["resign", "daily"] },
    { t: "公司正在改革，你再等等看。", r: "改革的核心，是先稳住你。", p: ["hr", "boss"], s: ["resign", "daily", "pie"] },
    { t: "离职流程走一下，竞业协议别忘了签。", r: "好聚好散，先签个字。", p: ["hr"], s: ["resign"] },
    { t: "我是把你当自己人，才这么说的。", r: "自己人，才好白嫖。", p: ["leader", "boss"], s: ["daily", "perf", "blame"] },
    { t: "这个事交给你，我放心。", r: "放心，因为不用付额外的钱。", p: ["leader"], s: ["daily", "overtime", "pie"] },
    { t: "你别有情绪，我们私下聊。", r: "公开骂完了，私下再安抚一下。", p: ["leader", "boss"], s: ["daily", "blame", "perf"] },
    { t: "我当年比你还能熬。", r: "所以我吃过的苦，你也得吃。", p: ["leader", "mentor"], s: ["overtime", "daily", "perf"] },
    { t: "你要主动一点，机会留给有准备的人。", r: "主动加班的人。", p: ["leader", "mentor"], s: ["daily", "overtime", "pie"] },
    { t: "你觉得这个方案还有没有优化空间？", r: "有，今晚重做。", p: ["leader"], s: ["overtime", "blame", "daily"] },
    { t: "这个结果代表团队，不代表你个人。", r: "好的都是团队，差的都是你。", p: ["leader"], s: ["perf", "blame"] },
    { t: "我对你期望很高，所以才会失望。", r: "期望高，工资低。", p: ["leader", "mentor"], s: ["perf", "daily", "salary"] },
    { t: "你最近的状态不太对。", r: "我看你下班太准时了。", p: ["leader"], s: ["daily", "perf", "overtime"] },
    { t: "我吃的盐比你吃的饭还多。", r: "所以我说的都对，工资我说了不算。", p: ["mentor"], s: ["daily", "perf", "salary"] },
    { t: "这个坑我踩过，你听我的没错。", r: "听我的，错了我也不负责。", p: ["mentor"], s: ["daily", "blame", "perf"] },
    { t: "你要多复盘，多从自己身上找问题。", r: "问题都是你，方案都是我。", p: ["mentor", "leader"], s: ["perf", "blame", "daily"] },
    { t: "年轻人吃点苦是福。", r: "福都给你，钱给我。", p: ["mentor", "boss"], s: ["overtime", "daily", "pie"] },
    { t: "别怕犯错，犯错才能成长。", r: "犯错可以，锅你自己背。", p: ["mentor", "leader"], s: ["blame", "daily", "perf"] },
    { t: "我这是倾囊相授，你要珍惜。", r: "倾囊相授的，都是加班经验。", p: ["mentor"], s: ["daily", "overtime", "pie"] },
    { t: "你先把心态调整好，我们再谈工作。", r: "先把情绪咽下去，再继续干活。", p: ["boss"], s: ["daily", "perf", "blame"] },
    { t: "有没有想过，问题可能出在你自己身上？", r: "想过，问题出在你不够便宜。", p: ["boss"], s: ["perf", "blame", "daily"] },
    { t: "我们是一个大家庭。", r: "家里的事，就多担待点，别谈钱。", p: ["hr"], s: ["teambuild", "daily", "overtime"] },
    { t: "辛苦你了，回头我给大家争取点福利。", r: "回头的事，一般没有回头。", p: ["leader"], s: ["overtime", "pie", "teambuild"] },
    { t: "别把我当老板，把我当朋友。", r: "当朋友，就可以不谈钱、不放假。", p: ["boss"], s: ["daily", "salary", "teambuild"] },
    { t: "你还有很大的提升空间。", r: "尤其是免费加班的空间。", p: ["boss", "leader"], s: ["perf", "daily", "overtime"] },
    { t: "要学会向上管理。", r: "管理好你对工资的期待。", p: ["mentor"], s: ["daily", "salary", "perf"] },
    { t: "这不是甩锅，这是帮你快速成长。", r: "锅是你的，成长也是你的，钱是公司的。", p: ["hr"], s: ["blame", "perf", "daily"] },
    { t: "人生很长，别为了眼前这点钱频繁跳槽。", r: "别跳，跳了就没人陪我加班了。", p: ["mentor"], s: ["resign", "salary", "daily"] },
    { t: "团建是观察一个人的好机会。", r: "观察谁最会敬酒、谁最不会拒绝。", p: ["mentor"], s: ["teambuild", "daily", "perf"] }
  ];

  var CUSTOM_TEMPLATES = [
    { t: "这次「{scene}」是个很好的锻炼机会，你要珍惜。", r: "锻炼是你的，机会也是你的，钱是公司的。" },
    { t: "关于「{scene}」，我希望你能主动站出来。", r: "站出来，责任就归你了。" },
    { t: "「{scene}」这件事，别人我都不放心，就交给你了。", r: "不放心别人，是因为不想付别人的钱。" },
    { t: "「{scene}」你先做着，做好了再谈回报。", r: "做好了，回报就是下一件事。" },
    { t: "年轻人不要怕「{scene}」，多经历是好事。", r: "好事都给你，加班费给我。" },
    { t: "「{scene}」这次就当是给你练手了。", r: "练手可以，加班不算工时。" },
    { t: "「{scene}」你要是连这个都做不好，我还能指望你什么？", r: "做得好是本分，做不好是不行。" },
    { t: "我们把「{scene}」做好，就是给团队最好的交代。", r: "团队得到交代，你得到加班。" },
    { t: "「{scene}」这件事，我只看结果。", r: "过程你熬夜，结果算我的。" },
    { t: "别把「{scene}」当成负担，这是你的舞台。", r: "舞台给你，掌声给老板。" },
    { t: "「{scene}」这种小事，你应该不用我教吧？", r: "不用我教，但出事你得认。" },
    { t: "「{scene}」先按我说的做，出了问题再说。", r: "出了问题，就是你执行不到位。" },
    { t: "我对「{scene}」的期待很高，别让我失望。", r: "期待很高，预算很低。" },
    { t: "「{scene}」做完了记得复盘，多从自己身上找原因。", r: "原因都是你，方向都是我。" },
    { t: "「{scene}」这件事，你辛苦一下，回头我给你记着。", r: "记着，就是不会兑现。" }
  ];

  var LEVELS = [
    { max: 20, name: "职场萌新", tip: "目前还很清醒，继续保持。" },
    { max: 40, name: "清醒打工人", tip: "有点感觉了，但还能全身而退。" },
    { max: 60, name: "职场老油条", tip: "开始能自动过滤画饼，恭喜。" },
    { max: 80, name: "职场老炮", tip: "老板一张嘴，你就知道下一句。" },
    { max: 99, name: "PUA 免疫体", tip: "刀枪不入，建议转行做 HR。" },
    { max: 100, name: "已黑化", tip: "你已经开始 PUA 别人了。" }
  ];

  var els = {
    personaChips: document.getElementById("personaChips"),
    sceneChips: document.getElementById("sceneChips"),
    customScene: document.getElementById("customScene"),
    customInput: document.getElementById("customInput"),
    generateBtn: document.getElementById("generateBtn"),
    avatar: document.getElementById("avatar"),
    speaker: document.getElementById("speaker"),
    mood: document.getElementById("mood"),
    phrase: document.getElementById("phrase"),
    truth: document.getElementById("truth"),
    truthText: document.getElementById("truthText"),
    revealBtn: document.getElementById("revealBtn"),
    copyBtn: document.getElementById("copyBtn"),
    gaugeFill: document.getElementById("gaugeFill"),
    percent: document.getElementById("percent"),
    levelName: document.getElementById("levelName"),
    levelTip: document.getElementById("levelTip"),
    count: document.getElementById("count"),
    history: document.getElementById("history"),
    historyEmpty: document.getElementById("historyEmpty"),
    resetBtn: document.getElementById("resetBtn"),
    toast: document.getElementById("toast"),
    chat: document.getElementById("chat")
  };

  var state = {
    persona: "boss",
    scene: "daily",
    customText: "",
    current: null,
    count: 0,
    pct: 0,
    history: [],
    busy: false,
    revealed: false
  };

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (typeof saved.count === "number") state.count = saved.count;
      if (typeof saved.pct === "number") state.pct = Math.max(0, Math.min(100, saved.pct));
      if (typeof saved.customText === "string") state.customText = saved.customText;
      if (Array.isArray(saved.history)) state.history = saved.history.slice(0, 4);
    } catch (e) {
      /* ignore broken storage */
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        count: state.count,
        pct: state.pct,
        customText: state.customText,
        history: state.history.slice(0, 4)
      }));
    } catch (e) {
      /* storage may be unavailable */
    }
  }

  function personaById(id) {
    for (var i = 0; i < PERSONAS.length; i++) {
      if (PERSONAS[i].id === id) return PERSONAS[i];
    }
    return PERSONAS[0];
  }

  function sceneById(id) {
    if (id === "custom") return { id: "custom", name: "自定义场景" };
    for (var i = 0; i < SCENES.length; i++) {
      if (SCENES[i].id === id) return SCENES[i];
    }
    return SCENES[0];
  }

  function sceneLabel() {
    if (state.scene === "custom") {
      var text = state.customText.trim();
      return text ? "自定义：" + text : "自定义场景";
    }
    return sceneById(state.scene).name;
  }

  function renderChips() {
    els.personaChips.innerHTML = "";
    PERSONAS.forEach(function (p) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (state.persona === p.id ? " active" : "");
      btn.setAttribute("aria-pressed", state.persona === p.id ? "true" : "false");
      btn.innerHTML = p.name + '<span class="chip-sub">' + p.sub + "</span>";
      btn.addEventListener("click", function () {
        state.persona = p.id;
        updateAvatar();
        renderChips();
      });
      els.personaChips.appendChild(btn);
    });

    els.sceneChips.innerHTML = "";
    SCENES.forEach(function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (state.scene === s.id ? " active" : "");
      btn.setAttribute("aria-pressed", state.scene === s.id ? "true" : "false");
      btn.textContent = s.name;
      btn.addEventListener("click", function () {
        state.scene = s.id;
        renderChips();
      });
      els.sceneChips.appendChild(btn);
    });

    var customBtn = document.createElement("button");
    customBtn.type = "button";
    customBtn.className = "chip custom-chip" + (state.scene === "custom" ? " active" : "");
    customBtn.setAttribute("aria-pressed", state.scene === "custom" ? "true" : "false");
    customBtn.textContent = "+ 自定义场景";
    customBtn.addEventListener("click", function () {
      state.scene = "custom";
      renderChips();
      if (els.customInput) {
        els.customInput.focus();
        var len = els.customInput.value.length;
        try { els.customInput.setSelectionRange(len, len); } catch (e) { /* ignore */ }
      }
    });
    els.sceneChips.appendChild(customBtn);

    syncCustomScene();
  }

  function syncCustomScene() {
    if (!els.customScene) return;
    els.customScene.classList.toggle("open", state.scene === "custom");
  }

  function updateAvatar() {
    var p = personaById(state.persona);
    els.avatar.textContent = p.mark;
    els.avatar.style.setProperty("--avatar-bg", p.color);
    els.avatar.style.background = p.color;
    els.speaker.textContent = p.name;
    if (!state.busy) els.mood.textContent = p.mood;
  }

  function pickPhrase() {
    var pool = PHRASES.filter(function (item) {
      return item.p.indexOf(state.persona) !== -1;
    });
    if (!pool.length) pool = PHRASES;

    var scoped = pool.filter(function (item) {
      return item.s.indexOf(state.scene) !== -1;
    });
    var candidates = scoped.length ? scoped : pool;

    if (candidates.length > 1 && state.current) {
      var filtered = candidates.filter(function (item) {
        return item.t !== state.current.t;
      });
      if (filtered.length) candidates = filtered;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function pickCustomTemplate() {
    var text = state.customText.trim();
    var pool = CUSTOM_TEMPLATES;
    if (pool.length > 1 && state.current) {
      var filtered = pool.filter(function (item) {
        return item.t.replace(/\{scene\}/g, text) !== state.current.t;
      });
      if (filtered.length) pool = filtered;
    }
    var tpl = pool[Math.floor(Math.random() * pool.length)];
    return { t: tpl.t.replace(/\{scene\}/g, text), r: tpl.r };
  }

  function generate() {
    if (state.busy) return;
    state.busy = true;
    state.revealed = false;

    if (state.scene === "custom" && !state.customText.trim()) {
      state.busy = false;
      showToast("先输入一个自定义场景");
      if (els.customInput) els.customInput.focus();
      return;
    }

    var p = personaById(state.persona);
    var label = sceneLabel();
    updateAvatar();
    els.mood.textContent = p.mood + " · " + label;
    els.phrase.classList.remove("placeholder", "pop");
    els.phrase.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    els.truth.classList.remove("revealed");
    els.truthText.textContent = "先点「翻译一下」，看看这句话到底想表达什么。";
    els.revealBtn.textContent = "翻译一下";
    els.revealBtn.disabled = true;
    els.copyBtn.disabled = true;

    window.setTimeout(function () {
      var chosen = state.scene === "custom" ? pickCustomTemplate() : pickPhrase();
      state.current = chosen;
      els.phrase.textContent = chosen.t;
      els.phrase.classList.add("pop");
      els.truthText.textContent = chosen.r;

      state.count += 1;
      state.pct = Math.min(100, state.pct + 4 + Math.floor(Math.random() * 6));
      state.history.unshift({ who: p.name + " · " + label, text: chosen.t });
      state.history = state.history.slice(0, 4);

      els.revealBtn.disabled = false;
      els.copyBtn.disabled = false;
      state.busy = false;
      updateStats();
      saveState();
    }, 620);
  }

  function revealTruth() {
    if (!state.current || state.busy) return;
    state.revealed = !state.revealed;
    els.truth.classList.toggle("revealed", state.revealed);
    els.revealBtn.textContent = state.revealed ? "收起翻译" : "翻译一下";
    if (state.revealed) {
      els.truthText.textContent = state.current.r;
    } else {
      els.truthText.textContent = "先点「翻译一下」，看看这句话到底想表达什么。";
    }
  }

  function copyPhrase() {
    if (!state.current) return;
    var text = state.current.t;
    function done() { showToast("已复制，记得转发给同事"); }
    function fail() { showToast("复制失败，请手动选中"); }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text) ? done() : fail();
      });
    } else {
      fallbackCopy(text) ? done() : fail();
    }
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function levelFor(pct) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (pct <= LEVELS[i].max) return LEVELS[i];
    }
    return LEVELS[LEVELS.length - 1];
  }

  function updateStats() {
    var level = levelFor(state.pct);
    els.gaugeFill.style.width = state.pct + "%";
    els.percent.textContent = state.pct + "%";
    els.levelName.textContent = level.name;
    els.levelTip.textContent = level.tip;
    els.count.textContent = state.count;

    els.history.innerHTML = "";
    if (!state.history.length) {
      els.historyEmpty.style.display = "";
    } else {
      els.historyEmpty.style.display = "none";
      state.history.forEach(function (item) {
        var li = document.createElement("li");
        var who = document.createElement("span");
        who.className = "who";
        who.textContent = item.who;
        li.appendChild(who);
        li.appendChild(document.createTextNode("“" + item.text + "”"));
        els.history.appendChild(li);
      });
    }
  }

  var toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 2000);
  }

  function resetAll() {
    state.count = 0;
    state.pct = 0;
    state.history = [];
    state.current = null;
    state.revealed = false;
    state.customText = "";
    if (els.customInput) els.customInput.value = "";
    els.phrase.textContent = "点击上方按钮，老板即将上线。请做好心理准备。";
    els.phrase.classList.add("placeholder");
    els.truth.classList.remove("revealed");
    els.truthText.textContent = "先点「翻译一下」，看看这句话到底想表达什么。";
    els.revealBtn.textContent = "翻译一下";
    els.revealBtn.disabled = true;
    els.copyBtn.disabled = true;
    updateStats();
    saveState();
    showToast("记录已清空，明天继续努力");
  }

  els.customInput.addEventListener("input", function () {
    state.customText = els.customInput.value;
  });
  els.customInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      generate();
    }
  });

  els.generateBtn.addEventListener("click", generate);
  els.revealBtn.addEventListener("click", revealTruth);
  els.copyBtn.addEventListener("click", copyPhrase);
  els.resetBtn.addEventListener("click", resetAll);

  document.addEventListener("keydown", function (e) {
    if (e.code === "Space" && e.target === document.body) {
      e.preventDefault();
      generate();
    }
  });

  loadState();
  if (els.customInput) els.customInput.value = state.customText;
  renderChips();
  updateAvatar();
  updateStats();
  if (state.count > 0) {
    els.phrase.textContent = "你已经在这个系统里待了一会儿了。点击上方按钮，继续接受考验。";
    els.phrase.classList.add("placeholder");
  }
})();
