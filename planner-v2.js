/* Siraj v2.6 — planner-v2.js (Complete with all patches) */
(function(){
  'use strict';

  function _boot(){
    if(typeof window.renderPlanner==='function' && typeof window.loadPlannerNew==='function'){
      try{ init(); }catch(e){ console.error('[Planner]', e); }
      return true;
    }
    return false;
  }
  if(!_boot()){
    var boot=setInterval(function(){ if(_boot()) clearInterval(boot); }, 100);
  }

  function init(){

    var PROFILE_KEY      = 'siraj-profile';
    var REMINDER_KEY     = 'siraj-reminders';
    var STUDY_CHAT_KEY   = 'siraj-study-chat-session';
    var LEVEL_KEY        = 'siraj-user-level';
    var DEFAULT_VIEW_KEY = 'siraj-default-view';
    var DAILY_STATE_KEY  = 'siraj-daily-state';
    var USER_AVATAR_URL  = 'siraj-logo.png';
    var VIEW_ORDER       = ['planner','chat','live'];
    var _currentMainView = 'chat';
    var _lastTab         = 'daily';
    var _injectingHeaderActions = false;
    var _studyDragHandlers = null;
    var SOUND_FILES = {
      nature:'sounds/ocean.mp3', forest:'sounds/forest.mp3',
      hall:'sounds/hall.mp3',    rain:'sounds/rain.mp3'
    };

    var LEVEL_LABELS = {beginner:'مبتدی', intermediate:'متوسط', advanced:'پیشرفته'};
    var VIEW_LABELS  = {chat:'سَرا', live:'توان', planner:'برنامه', blog:'مقالات', videos:'دیوان', tools:'ابزارک'};

    if(typeof window._plannerNavState === 'undefined'){
      window._plannerNavState = { daily:false, weekly:false, monthly:false, yearly:false };
    }
    if(typeof window._savedPlannerDate === 'undefined'){
      window._savedPlannerDate = { daily:null, weekly:null, monthly:null, yearly:null };
    }
    if(typeof window.plannerDate === 'undefined'){
      window.plannerDate = new Date();
    }

    /* ═══ SI_ICONS — آیکون‌های SVG اختصاصی سراج ═══ */
    var SI_ICONS = {
      target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
      bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
      books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6M9 11h4"/></svg>',
      pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/></svg>',
      graduation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5"/></svg>',
      library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg>',
      checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>',
      flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
            bookUpload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M12 7v6"/><path d="m9 10 3-3 3 3"/></svg>',
      lamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21h6"/><path d="M12 21v-5"/><path d="M6 16h12l-2-8H8z"/><path d="M12 8V5"/><path d="M9 5h6"/><circle cx="12" cy="12.5" r="1.2" fill="currentColor" stroke="none" opacity=".55"/></svg>',
      calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
      bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
      award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
      chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M7 16v-5M12 16v-9M17 16v-3"/></svg>',
      sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 14.09 8.26 19.5 9l-4 3.5L16.5 18 12 15.5 7.5 18 8.5 12.5 4.5 9l5.41-.74z"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
      star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 15.09 8.26 22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>'
    };
      
    window.SI_ICONS = SI_ICONS;

    var DAILY_POEMS = [
      {text:'وَمَا نَيْلُ الْمَطَالِبِ بِالتَّمَنِّي ۞ وَلَكِنْ تُؤْخَذُ الدُّنْيَا غِلَابَا', by:'أحمد شوقي', meaning:'به آرزو کردن به هدف نمی‌رسی، بلکه دنیا با غلبه و تلاش به دست میاد.'},
      {text:'وَمَنْ يَتَصَبَّرْ يَجِدْ خَيْراً بِصَبْرِهِ ۞ وَمَنْ يَتَعَجَّلْ يَجْنِ غَيْرَ مَا يَشْتَهي', by:'متنبی', meaning:'هر کس شکیبایی کنه، با صبرش خیر می‌بینه؛ هر کس عجله کنه، چیزی جز آرزوش به دست نمیاره.'},
      {text:'تَعَلَّمْ فَلَيْسَ الْمَرْءُ يُولَدُ عَالِم', by:'متنبی', meaning:'یاد بگیر! چون هیچ انسانی عالم به دنیا نمیاد.'},
      {text:'وَمَا الْحُرُّ مَنْ يَحْيَا بِغَيْرِ حُرِّيَّةٍ', by:'أبو القاسم الشابي', meaning:'آزاده کسی نیست که بدون آزادی زندگی کنه.'},
      {text:'إِذَا الشَّعْبُ أَرَادَ الْحَيَاةَ فَلَا بُدَّ أَنْ يَسْتَجِيبَ الْقَدَرُ', by:'أبو القاسم الشابي', meaning:'اگه ملتی بخواد زندگی کنه، سرنوشت باید تسلیم بشه.'},
      {text:'دَعِ الْأَيَّامَ تَفْعَلُ مَا تَشَاءُ', by:'الإمام الشافعي', meaning:'بذار روزگار هر کاری می‌خواد بکنه.'},
      {text:'وَمَا أَنَا بِالَّذِي يَرْضَى بِذُلٍّ', by:'عنتره', meaning:'من کسی نیستم که به خواری راضی بشم.'}
    ];
    var DAILY_WORDS = [
      {text:'«کِتاب» یعنی کتاب. ریشه: ک-ت-ب. جمع: کُتُب.'},
      {text:'«قَلَم» یعنی قلم. ریشه: ق-ل-م. جمع: أقلام.'},
      {text:'«باب» یعنی در. ریشه: ب-و-ب. جمع: أبواب.'},
      {text:'«ماء» یعنی آب. جمع: میاه.'},
      {text:'«یَوم» یعنی روز. جمع: أیام.'},
      {text:'«شَمس» یعنی خورشید. جمع: شُموس.'},
      {text:'«قَمَر» یعنی ماه. ریشه: ق-م-ر. جمع: أقمار.'},
      {text:'«بَیت» یعنی خانه. جمع: بیوت.'},
      {text:'«طالِب» یعنی دانش‌آموز. جمع: طُلّاب.'},
      {text:'«مَدْرَسَة» یعنی مدرسه. جمع: مدارس.'},
      {text:'«صَبْر» یعنی شکیبایی. ریشه: ص-ب-ر.'},
      {text:'«عِلْم» یعنی دانش. ریشه: ع-ل-م.'},
      {text:'«أَدَب» یعنی ادب. ریشه: أ-د-ب.'}
    ];
    var DAILY_RULES = [
      {text:'«مُبْتَدَأ» و «خبر» هر دو مرفوع هستن.'},
      {text:'فعل ماضی برای گذشته و مضارع برای حال.'},
      {text:'«إنَّ» و «أنَّ» اسم رو منصوب و خبر رو مرفوع می‌کنن.'},
      {text:'فعل مضارع با «سـ» یعنی آینده‌ی نزدیک، با «سوف» آینده‌ی دور.'},
      {text:'«كان» و اخواتش اسم رو مرفوع و خبر رو منصوب می‌کنن.'},
      {text:'اسم فاعل بر وزن «فاعل» و اسم مفعول بر وزن «مفعول».'},
      {text:'«مِن، إلى، عَن، عَلى، في» از حروف جر هستن.'},
      {text:'تمییز، حال، و مفعول‌به همه از منصوبات هستن.'},
      {text:'لای نفی جنس: اسمش منصوب و خبرش مرفوع.'},
      {text:'اسلوب شرط: «إن» شرطیه دو فعل مضارع رو مجزوم می‌کنه.'},
      {text:'«مفعول مطلق» مصدر منصوبیه که برای تأکید فعل میاد.'},
      {text:'اسم تفضیل بر وزن «أفعَل» و اسم مبالغه بر وزن «فَعّال».'}
    ];

    function _hashStr(s){var h=0;for(var i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h=h&h;}return Math.abs(h);}
    function getTodayItem(dateKey){
      var seed=_hashStr(dateKey);
      var mode=seed%3;
      if(mode===0){
        var p=DAILY_POEMS[seed%DAILY_POEMS.length];
        return {type:'بیت',badge:'📖 بیت امروز',text:p.text,by:p.by,meaning:p.meaning,isAr:true};
      } else if(mode===1){
        var words=[];
        for(var i=0;i<3;i++) words.push(DAILY_WORDS[(seed+i)%DAILY_WORDS.length].text);
        return {type:'کلمه',badge:'📚 سه کلمه امروز',words:words,text:words.join(' | ')};
      } else {
        var r=DAILY_RULES[seed%DAILY_RULES.length];
        return {type:'قواعد',badge:'✏️ قاعده امروز',text:r.text};
      }
    }
    function loadDailyState(){ try{return JSON.parse(localStorage.getItem(DAILY_STATE_KEY)||'{}');}catch(e){return{};} }
    function saveDailyState(s){ try{localStorage.setItem(DAILY_STATE_KEY,JSON.stringify(s));}catch(e){} }
    function setItemState(dateKey,state){
      var s=loadDailyState();
      if(state===null) delete s[dateKey];
      else s[dateKey]=state;
      saveDailyState(s);
    }
    function getItemState(dateKey){
      var s=loadDailyState();
      return s[dateKey]||null;
    }
    function getAllLearned(){
      var s=loadDailyState(); var out=[];
      Object.keys(s).sort().reverse().forEach(function(dk){
        if(s[dk]==='learned'||s[dk]==='learned-review'){
          var it=getTodayItem(dk);
          if(it) out.push({dateKey:dk,item:it,state:s[dk]});
        }
      });
      return out;
    }
    function getAllPractice(){
      var s=loadDailyState(); var out=[];
      Object.keys(s).sort().reverse().forEach(function(dk){
        if(s[dk]==='practice'){
          var it=getTodayItem(dk);
          if(it) out.push({dateKey:dk,item:it,state:s[dk]});
        }
      });
      return out;
    }

    function toFa(n){var fa=['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];return String(n).replace(/\d/g,function(d){return fa[+d];});}
    function toFaPl(n){return toFa(n);}
    function formatMinutes(mins){mins=Math.max(0,Math.round(mins));if(mins<60)return toFa(mins)+' دقیقه';var h=Math.floor(mins/60),m=mins%60;if(m===0)return toFa(h)+' ساعت';return toFa(h)+' ساعت و '+toFa(m)+' دقیقه';}
    function formatTimer(mins){mins=Math.max(0,Math.round(mins));var h=Math.floor(mins/60),m=mins%60;return toFa(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'));}
    function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
    function getUserLevel(){try{return localStorage.getItem(LEVEL_KEY)||'beginner';}catch(e){return 'beginner';}}
    function setUserLevel(l){try{localStorage.setItem(LEVEL_KEY,l);}catch(e){}}
    function getDefaultView(){try{return localStorage.getItem(DEFAULT_VIEW_KEY)||'chat';}catch(e){return 'chat';}}
    function setDefaultView(v){try{localStorage.setItem(DEFAULT_VIEW_KEY,v);}catch(e){}}
    function getBaseURL(){
      try{
        if(typeof getCurrentModelConfig==='function'){
          var cfg=getCurrentModelConfig();
          if(cfg&&cfg.baseURL&&cfg.baseURL.trim())return cfg.baseURL.trim();
        }
      }catch(e){}
      try{if(typeof APP_CONFIG!=='undefined'&&APP_CONFIG&&APP_CONFIG.baseURL)return APP_CONFIG.baseURL;}catch(e){}
      try{if(window.APP_CONFIG&&window.APP_CONFIG.baseURL)return window.APP_CONFIG.baseURL;}catch(e){}
      return '/api/chat';
    }
    function getModel(){
      try{
        if(typeof getCurrentModelConfig==='function'){
          var cfg=getCurrentModelConfig();
          if(cfg&&cfg.apiModel)return cfg.apiModel;
        }
      }catch(e){}
      try{if(typeof settings!=='undefined'&&settings&&settings.model)return settings.model;}catch(e){}
      try{if(window.settings&&window.settings.model)return window.settings.model;}catch(e){}
      return 'gemini-4-hydrogen';
    }
    function buildPlannerChatPayload(messages,opts){
      var m=getModel();
      if(typeof window.__sirajBuildChatPayload==='function'){
        return window.__sirajBuildChatPayload(m,messages,opts);
      }
      opts=opts||{};
      var payload={model:m,messages:messages,stream:opts.stream!==false};
      if(/^gemini-(3|4)/.test(m)) payload.reasoning_effort=opts.reasoningEffort||'low';
      if(!/^gemini-(4|3\.[5-9])/.test(m)&&typeof opts.temperature==='number') payload.temperature=opts.temperature;
      if(typeof opts.maxTokens==='number') payload.max_tokens=opts.maxTokens;
      return payload;
    }
    function getProfile(){try{return JSON.parse(localStorage.getItem(PROFILE_KEY)||'{}');}catch(e){return{};}}
    function saveProfile(p){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(p));}catch(e){}}
    function profilePrompt(){
      var p=getProfile();
      if(!p.name&&!p.bio) return '';
      var out='\n\n👤 اطلاعات کاربر:\n';
      if(p.name) out+='• اسمش: '+p.name+'\n';
      if(p.bio)  out+='• درباره‌ی خودش: '+p.bio+'\n';
      out+='• سطح عربیش: '+LEVEL_LABELS[getUserLevel()]+'\n';
      return out;
    }
    function loadReminders(){try{return JSON.parse(localStorage.getItem(REMINDER_KEY)||'{}');}catch(e){return{};}}
    function saveReminders(r){try{localStorage.setItem(REMINDER_KEY,JSON.stringify(r));}catch(e){}}
    function getDayReminders(k){return loadReminders()[k]||[];}
    function setDayReminders(k,list){var r=loadReminders();if(list.length)r[k]=list;else delete r[k];saveReminders(r);}
    function timeUntilEndOfDay(){
      var now=new Date();
      var end=new Date(); end.setHours(23,59,59,999);
      var ms=end-now;
      var h=Math.floor(ms/3600000);
      var m=Math.floor((ms%3600000)/60000);
      return {h:h,m:m,text:h>0?toFa(h)+' ساعت و '+toFa(m)+' دقیقه':toFa(m)+' دقیقه'};
    }

    var IRAN_EVENTS = {
      '01-01':'نوروز','01-02':'عید نوروز','01-03':'عید نوروز','01-04':'عید نوروز',
      '01-06':'روز امید','01-12':'روز جمهوری اسلامی','01-13':'سیزده‌بدر',
      '01-19':'شهادت حضرت علی (ع)','01-21':'شهادت امام علی (ع)','01-22':'شب قدر',
      '01-23':'شب قدر','01-25':'روز بزرگداشت عطار','02-01':'عید فطر',
      '02-02':'تعطیل عید فطر','02-10':'روز ملی خلیج فارس','02-12':'روز معلم',
      '02-25':'روز بزرگداشت فردوسی','03-01':'روز بهره‌وری','03-06':'سالگرد آزادسازی خرمشهر',
      '03-14':'رحلت امام خمینی','03-15':'قیام ۱۵ خرداد','04-01':'روز اصناف',
      '04-07':'روز قوه قضائیه','04-10':'روز صنعت و معدن','04-14':'روز قلم',
      '04-25':'روز بهزیستی','05-05':'روز کارمند','05-08':'روز بزرگداشت سهروردی',
      '05-14':'روز بزرگداشت خیام','06-05':'روز بزرگداشت رازی','06-27':'روز شعر و ادب فارسی',
      '06-31':'آغاز هفته دفاع مقدس','07-13':'روز نیروی انتظامی','07-20':'روز بزرگداشت حافظ',
      '08-08':'روز نوجوان','08-13':'روز دانش‌آموز','08-24':'روز کتاب و کتابخوانی',
      '09-16':'روز دانشجو','10-05':'روز خانواده','10-19':'روز بزرگداشت مولوی',
      '11-12':'پیروزی انقلاب اسلامی','11-22':'روز بزرگداشت خواجه نصیر',
      '12-05':'روز بزرگداشت خواجه نصیرالدین طوسی','12-20':'روز بزرگداشت نظامی گنجوی',
      '12-29':'روز ملی شدن صنعت نفت'
    };
    function getIranianEvent(dayKey){
      try{
        var parts=dayKey.split('-');
        var gDate=new Date(parseInt(parts[0]),parseInt(parts[1])-1,parseInt(parts[2]));
        var faMonth=new Intl.DateTimeFormat('en-US-u-ca-persian',{month:'numeric'}).format(gDate);
        var faDay  =new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(gDate);
        var key=String(faMonth).padStart(2,'0')+'-'+String(faDay).padStart(2,'0');
        return IRAN_EVENTS[key]||'';
      }catch(e){return '';}
    }

    function getTab(){
      var btn=document.querySelector('.panel-planner-tab.active');
      if(!btn) return 'daily';
      var m=(btn.getAttribute('onclick')||'').match(/switchPlannerTab\(['"]([^'"]+)['"]\)/);
      return m?m[1]:'daily';
    }
    function dateParts(d){
      try{return{
        weekday:d.toLocaleDateString('fa-IR',{weekday:'long'}),
        dayNum:d.toLocaleDateString('fa-IR',{day:'numeric'}),
        monthName:d.toLocaleDateString('fa-IR',{month:'long'}),
        yearNum:d.toLocaleDateString('fa-IR',{year:'numeric'})
      };}catch(e){return{weekday:'',dayNum:'',monthName:'',yearNum:''};}
    }
    function weekOfMonth(){
      var d=window.plannerDate||new Date();
      try{
        var day=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(d));
        return Math.ceil(day/7);
      }catch(e){return 1;}
    }
    var ORD=['اول','دوم','سوم','چهارم','پنجم','ششم'];
    function weekOrd(n){n=Math.max(1,Math.min(6,n));return ORD[n-1];}
    function weekStart(d){var x=new Date(d);x.setHours(0,0,0,0);var diff=(x.getDay()+1)%7;x.setDate(x.getDate()-diff);return x;}
    function myWeekDays(){
      var d=weekStart(window.plannerDate||new Date());
      var days=[];
      for(var i=0;i<7;i++){
        var dt=new Date(d); dt.setDate(d.getDate()+i);
        days.push({key:window.dateKey(dt),name:window.getDayName(dt),date:dt.toLocaleDateString('fa-IR',{month:'short',day:'numeric'}),dateObj:dt});
      }
      return days;
    }

    function isCurrentDay(){return window.dateKey(window.plannerDate||new Date())===window.dateKey(new Date());}
    function isCurrentWeek(){
      var t=new Date();var pd=window.plannerDate||new Date();
      var ws=weekStart(pd);var we=new Date(ws);we.setDate(we.getDate()+6);we.setHours(23,59,59,999);
      return t>=ws && t<=we;
    }
    function isCurrentMonth(){var t=new Date();var pd=window.plannerDate||new Date();return t.getFullYear()===pd.getFullYear() && t.getMonth()===pd.getMonth();}
    function isCurrentYear(){var t=new Date();var pd=window.plannerDate||new Date();return t.getFullYear()===pd.getFullYear();}

    function showPopup(emoji,title,text){
      var old=document.getElementById('sirajPopup'); if(old) old.remove();
      var el=document.createElement('div');el.id='sirajPopup';el.className='siraj-popup-overlay';
      el.innerHTML='<div class="siraj-popup"><span class="siraj-popup-emoji">'+emoji+'</span><div class="siraj-popup-title">'+title+'</div><div class="siraj-popup-text">'+text+'</div><button class="siraj-popup-btn" id="sirajPopupOk">متوجه شدم</button></div>';
            document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var closePopupEl = function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#sirajPopupOk').onclick = closePopupEl;
      el.addEventListener('click', function(e){ if(e.target===el) closePopupEl(); });
    }
    function showConfirm(emoji,title,text,onYes,yesText,noText){
      var old=document.getElementById('sirajConfirmPopup'); if(old) old.remove();
      var el=document.createElement('div');el.id='sirajConfirmPopup';el.className='siraj-popup-overlay';
      el.innerHTML='<div class="siraj-popup"><span class="siraj-popup-emoji">'+emoji+'</span><div class="siraj-popup-title">'+title+'</div><div class="siraj-popup-text">'+text+'</div><div class="siraj-popup-actions"><button class="siraj-popup-btn secondary" id="sirajConfirmNo">'+(noText||'نه')+'</button><button class="siraj-popup-btn" id="sirajConfirmYes">'+(yesText||'بله')+'</button></div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var close=function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#sirajConfirmYes').onclick=function(){close();if(onYes)onYes();};
      el.querySelector('#sirajConfirmNo').onclick=close;
      el.addEventListener('click', function(e){ if(e.target===el) close(); });
    }
    function showTriple(emoji,title,text,opt1,opt2,opt3){
      var old=document.getElementById('sirajTriplePopup'); if(old) old.remove();
      var el=document.createElement('div');el.id='sirajTriplePopup';el.className='siraj-popup-overlay';
      el.innerHTML='<div class="siraj-popup"><span class="siraj-popup-emoji">'+emoji+'</span><div class="siraj-popup-title">'+title+'</div><div class="siraj-popup-text">'+text+'</div><div class="siraj-popup-actions-3"><button class="siraj-popup-btn secondary" id="sirajTriple1">'+opt1.text+'</button><button class="siraj-popup-btn secondary" id="sirajTriple2">'+opt2.text+'</button><button class="siraj-popup-btn" id="sirajTriple3">'+opt3.text+'</button></div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var close=function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#sirajTriple1').onclick=function(){close();if(opt1.onClick)opt1.onClick();};
      el.querySelector('#sirajTriple2').onclick=function(){close();if(opt2.onClick)opt2.onClick();};
      el.querySelector('#sirajTriple3').onclick=function(){close();if(opt3.onClick)opt3.onClick();};
      el.addEventListener('click', function(e){ if(e.target===el) close(); });
    }

    function makeSelect(id,value,options,label){
      var cur=options.find(function(o){return o.value===value;})||options[0];
      var items=options.map(function(o){
        return '<div class="siraj-select-item '+(o.value===value?'active':'')+'" data-value="'+o.value+'">'+(o.dot?'<span class="dot '+o.dot+'"></span>':'')+'<span>'+esc(o.label)+'</span></div>';
      }).join('');
      return '<div class="siraj-select" id="'+id+'">'+(label?'<div class="siraj-select-label">'+esc(label)+'</div>':'')+'<div class="siraj-select-trigger"><span class="siraj-select-value">'+(cur.dot?'<span class="dot '+cur.dot+'"></span>':'')+esc(cur.label)+'</span><svg class="siraj-select-arrow" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></div><div class="siraj-select-panel">'+items+'</div></div>';
    }
    function bindSelects(root,handlers){
      if(!root) return;
      root.querySelectorAll('.siraj-select').forEach(function(sel){
        var trig=sel.querySelector('.siraj-select-trigger'); if(!trig) return;
        trig.onclick=function(e){
          e.stopPropagation();
          var was=sel.classList.contains('open');
          document.querySelectorAll('.siraj-select.open').forEach(function(s){s.classList.remove('open');});
          if(!was) sel.classList.add('open');
        };
        sel.querySelectorAll('.siraj-select-item').forEach(function(item){
          item.onclick=function(e){
            e.stopPropagation();
            var val=item.getAttribute('data-value');
            sel.classList.remove('open');
            if(handlers&&handlers[sel.id]) handlers[sel.id](val,item);
          };
        });
      });
    }
    document.addEventListener('click',function(){
      document.querySelectorAll('.siraj-select.open').forEach(function(s){s.classList.remove('open');});
    });

    function smartUpdateHero(tab,direction){
      var c=document.querySelector('.phc-center'); if(!c) return;
      var d=new Date(window.plannerDate||new Date());
      var map={};
      if(tab==='daily'){
        var p=dateParts(d);
        map.weekday=p.weekday;map.dayNum=p.dayNum;map.monthName=p.monthName;map.yearNum=p.yearNum;
      } else if(tab==='weekly'){
        var days=myWeekDays();var p2=dateParts(d);
        map.monthName2=p2.monthName;map.yearNum2=p2.yearNum;
        map.weekOrdinal='هفته '+weekOrd(weekOfMonth())+' ماه';
        map.weekRange='از '+days[0].date+' تا '+days[6].date;
      } else if(tab==='monthly'){
        var p3=dateParts(d);map.monthName3=p3.monthName;map.yearNum3=p3.yearNum;
        var pl=window.loadPlannerNew();
        var mk=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
        var goals=(pl.months[mk]&&pl.months[mk].goals)||[];
        var dg=goals.filter(function(g){return g.done;}).length;
        map.monthStat=toFa(dg)+' از '+toFa(goals.length)+' هدف این ماه انجام شده';
      } else if(tab==='yearly'){
        map.yearNum4=d.toLocaleDateString('fa-IR',{year:'numeric'});
      }
      var isNext=direction!=='right';
      c.querySelectorAll('[data-anim-key]').forEach(function(el){
        var k=el.getAttribute('data-anim-key');
        if(map[k]===undefined) return;
        var nv=map[k];
        if(el.textContent.trim()===nv) return;
        el.classList.remove('heroOutRight','heroOutLeft','heroInFromLeft','heroInFromRight');
        void el.offsetWidth;
        el.classList.add(isNext?'heroOutRight':'heroOutLeft');
        setTimeout(function(){
          el.classList.remove('heroOutRight','heroOutLeft');
          el.textContent=nv;
          void el.offsetWidth;
          el.classList.add(isNext?'heroInFromLeft':'heroInFromRight');
          setTimeout(function(){el.classList.remove('heroInFromLeft','heroInFromRight');},400);
        },220);
      });
      var bbEl=c.querySelector('.phc-back-inline');
      if(bbEl){
        var hideIt=false;
        if(tab==='daily') hideIt=isCurrentDay();
        else if(tab==='weekly') hideIt=isCurrentWeek();
        else if(tab==='monthly') hideIt=isCurrentMonth();
        else if(tab==='yearly') hideIt=isCurrentYear();
        if(hideIt){
          bbEl.classList.add('hidden');
          bbEl.classList.remove('appearing');
        } else {
          var wasHidden=bbEl.classList.contains('hidden');
          bbEl.classList.remove('hidden');
          if(wasHidden){
            bbEl.classList.remove('appearing');
            void bbEl.offsetWidth;
            bbEl.classList.add('appearing');
          }
        }
      }
      var tb=c.querySelector('.phc-today');
      if(tb){
        var isT=window.dateKey(d)===window.dateKey(new Date());
        if(isT){
          if(tb.style.display==='none'||!tb.style.display){
            tb.style.display='';
            tb.classList.remove('phc-today-anim');
            void tb.offsetWidth;
            tb.classList.add('phc-today-anim');
          }
        } else tb.style.display='none';
      }
    }

    function moveDate(dir,unit){
      var d=new Date(window.plannerDate||new Date());
      if(unit==='day') d.setDate(d.getDate()+dir);
      else if(unit==='week') d.setDate(d.getDate()+dir*7);
      else if(unit==='month'){d.setDate(1);d.setMonth(d.getMonth()+dir);}
      else if(unit==='year') d.setFullYear(d.getFullYear()+dir);
      window.plannerDate=d;
      var tab = getTab();
      if(tab && window._savedPlannerDate){
        window._savedPlannerDate[tab] = new Date(d);
        window._plannerNavState[tab] = true;
      }
      refreshBody(dir>0?'left':'right');
    }
    window.__navDay=function(d){moveDate(d,'day');};
    window.__navWeek=function(d){moveDate(d,'week');};
    window.__navMonth=function(d){moveDate(d,'month');};
    window.__navYear=function(d){moveDate(d,'year');};
    window.__goToday=function(){
      window.plannerDate=new Date();
      var tab = getTab();
      if(tab && window._savedPlannerDate){
        window._savedPlannerDate[tab] = new Date();
        window._plannerNavState[tab] = true;
      }
      refreshBody('left');
    };
    window.__goThisWeek=window.__goToday;
    window.__goThisMonth=window.__goToday;
    window.__goThisYear=window.__goToday;

    function refreshBody(direction){
      var pane=document.getElementById('plannerPane'); if(!pane) return;
      if(pane.dataset.animating==='1') return;
      var tab=getTab();
      var isSameTab=pane.dataset.lastTab===tab;
      pane.dataset.lastTab=tab;
      var dir=direction||'left';
      if(isSameTab){
        smartUpdateHero(tab,dir);
        var body=pane.querySelector('.planner-body-content');
        if(!body){renderPane(tab);return;}
        if(tab==='monthly'){
          var cal=pane.querySelector('.month-calendar');
          if(cal){
            var outC=dir==='left'?'cal-out-right':'cal-out-left';
            var inC =dir==='left'?'cal-in-from-left':'cal-in-from-right';
            cal.classList.add(outC);
            setTimeout(function(){
              var html=monthlyContentHTML();
              body.innerHTML=html;
              bindPaneEvents(tab);
              var newCal=body.querySelector('.month-calendar');
              if(newCal){
                newCal.classList.remove('cal-in-from-left','cal-in-from-right');
                void newCal.offsetWidth;
                newCal.classList.add(inC);
                setTimeout(function(){newCal.classList.remove(inC);},420);
              }
            },220);
            return;
          }
        }
        var html='';
        if(tab==='daily') html=dailyContentHTML();
        else if(tab==='weekly') html=weeklyContentHTML();
        else if(tab==='yearly') html=yearlyContentHTML();
        body.innerHTML=html;
        bindPaneEvents(tab);
        if(tab==='weekly') setTimeout(setupWeekSummaryClicks,50);
        body.style.animation='none';
        void body.offsetWidth;
        body.style.animation='bodyFadeIn .3s ease';
        return;
      }
      pane.dataset.animating='1';
      pane.style.pointerEvents='none';
      var html='';
      if(tab==='daily') html=viewDaily();
      else if(tab==='weekly') html=viewWeekly();
      else if(tab==='monthly') html=viewMonthly();
      else if(tab==='yearly') html=viewYearly();
      pane.innerHTML=html;
      bindPaneEvents(tab);
      if(tab==='weekly') setTimeout(setupWeekSummaryClicks,50);
      var hero=pane.querySelector('.planner-hero-card');
      var bodyEl=pane.querySelector('.planner-body-content');
      if(hero){ hero.style.opacity='0'; hero.style.transform='translateY(-10px)'; }
      if(bodyEl){ bodyEl.style.opacity='0'; bodyEl.style.transform='translateY(20px)'; }
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          if(hero){
            hero.style.transition='opacity .4s cubic-bezier(.22,1,.36,1),transform .5s cubic-bezier(.34,1.2,.64,1)';
            hero.style.opacity='1'; hero.style.transform='translateY(0)';
          }
          if(bodyEl){
            bodyEl.style.transition='opacity .45s cubic-bezier(.22,1,.36,1),transform .55s cubic-bezier(.34,1.2,.64,1)';
            bodyEl.style.opacity='1'; bodyEl.style.transform='translateY(0)';
          }
          setTimeout(function(){
            if(hero){hero.style.transition='';hero.style.opacity='';hero.style.transform='';}
            if(bodyEl){bodyEl.style.transition='';bodyEl.style.opacity='';bodyEl.style.transform='';}
          },620);
        });
      });
      setTimeout(function(){pane.style.pointerEvents='';delete pane.dataset.animating;},50);
    }
    window.__refreshCurrentTab=refreshBody;

    window.switchPlannerTab=function(tab){
      var prev = getTab();
      if(prev && prev !== tab && window._plannerNavState[prev]){
        window._savedPlannerDate[prev] = new Date(window.plannerDate||new Date());
      }
      _lastTab=tab;
      document.querySelectorAll('.panel-planner-tab').forEach(function(b){b.classList.remove('active');});
      var idx={daily:0,weekly:1,monthly:2,yearly:3}[tab];
      var btns=document.querySelectorAll('.panel-planner-tab');
      if(btns[idx]) btns[idx].classList.add('active');
      if(!window._plannerNavState[tab]){
        window.plannerDate = new Date();
        window._plannerNavState[tab] = true;
      } else if(window._savedPlannerDate[tab]){
        window.plannerDate = new Date(window._savedPlannerDate[tab]);
      }
      var pane=document.getElementById('plannerPane');
      if(pane) pane.dataset.lastTab='';
      refreshBody('left');
      if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
    };

    function renderPane(tab){
      var pane=document.getElementById('plannerPane'); if(!pane) return;
      pane.innerHTML='';
      void pane.offsetWidth;
      if(tab==='daily') pane.innerHTML=viewDaily();
      else if(tab==='weekly') pane.innerHTML=viewWeekly();
      else if(tab==='monthly') pane.innerHTML=viewMonthly();
      else if(tab==='yearly') pane.innerHTML=viewYearly();
      bindPaneEvents(tab);
      if(tab==='weekly') setTimeout(setupWeekSummaryClicks,50);
      pane.dataset.lastTab=tab;
    }
    window.renderPlannerPane=function(){renderPane(getTab());};

    function bindPaneEvents(tab){
      var pane=document.getElementById('plannerPane'); if(!pane) return;
      if(tab==='daily'){
        bindSelects(pane,{
          pNewTime:function(val,item){var el=pane.querySelector('#pNewTime .siraj-select-value');if(el)el.textContent=item.textContent.trim();window.__pendingTime=val;},
          pNewPri:function(val,item){var el=pane.querySelector('#pNewPri .siraj-select-value');if(el)el.innerHTML=item.innerHTML;window.__pendingPri=val;}
        });
      }
    }

    /* ═══ HERO FUNCTIONS ═══ */
    function heroDaily(){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var key=window.dateKey(d);
      var isToday=key===window.dateKey(new Date());
      var monthKey=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
      if(!pl.months[monthKey]) pl.months[monthKey]={goals:[]};
      var goals=pl.months[monthKey].goals||[];
      var goal=goals.length?(goals.find(function(g){return !g.done;})||goals[0]):null;
      var p=dateParts(d);
      var backBtn = isToday
        ? '<button class="phc-back-inline hidden" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد امروز</span></button>'
        : '<button class="phc-back-inline appearing" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد امروز</span></button>';
      return '<div class="planner-hero-card">'
        +'<button class="phc-nav-btn" onclick="window.__navDay(-1)"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>'
        +'<div class="phc-center">'
        +'<div class="phc-day">'
        +'<span data-anim-key="weekday">'+esc(p.weekday||'')+'</span>'
        +'<span class="phc-today" style="'+(isToday?'':'display:none')+'">امروز</span>'
        +backBtn
        +'</div>'
        +'<div class="phc-date"><span data-anim-key="dayNum">'+esc(p.dayNum||'')+'</span> <span data-anim-key="monthName">'+esc(p.monthName||'')+'</span> <span data-anim-key="yearNum">'+esc(p.yearNum||'')+'</span></div>'
        +(goal?'<div class="phc-goal"><span>🎯</span><span>هدف ماه: '+esc(goal.text)+'</span></div>':'<div class="phc-goal empty">🎯 هنوز هدف ماهانه‌ای ثبت نکردی</div>')
        +'</div>'
        +'<button class="phc-nav-btn" onclick="window.__navDay(1)"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>'
        +'</div>';
    }
    function heroWeekly(){
      var d=new Date(window.plannerDate||new Date());
      var days=myWeekDays();
      var p=dateParts(d);
      var ic=isCurrentWeek();
      var backBtn = ic
        ? '<button class="phc-back-inline hidden" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد این هفته</span></button>'
        : '<button class="phc-back-inline appearing" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد این هفته</span></button>';
      return '<div class="planner-hero-card">'
        +'<button class="phc-nav-btn" onclick="window.__navWeek(-1)"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>'
        +'<div class="phc-center">'
        +'<div class="phc-day">'
        +'<span data-anim-key="monthName2">'+esc(p.monthName||'')+'</span>'
        +'<span data-anim-key="yearNum2">'+esc(p.yearNum||'')+'</span>'
        +backBtn
        +'</div>'
        +'<div class="phc-date"><span data-anim-key="weekOrdinal">هفته '+weekOrd(weekOfMonth())+' ماه</span> — <span data-anim-key="weekRange">از '+esc(days[0].date||'')+' تا '+esc(days[6].date||'')+'</span></div>'
        +'</div>'
        +'<button class="phc-nav-btn" onclick="window.__navWeek(1)"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>'
        +'</div>';
    }
    function heroMonthly(){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var p=dateParts(d);
      var monthKey=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
      if(!pl.months[monthKey]) pl.months[monthKey]={goals:[]};
      var goals=pl.months[monthKey].goals||[];
      var dg=goals.filter(function(g){return g.done;}).length;
      var ic=isCurrentMonth();
      var backBtn = ic
        ? '<button class="phc-back-inline hidden" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد این ماه</span></button>'
        : '<button class="phc-back-inline appearing" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد این ماه</span></button>';
      return '<div class="planner-hero-card">'
        +'<button class="phc-nav-btn" onclick="window.__navMonth(-1)"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>'
        +'<div class="phc-center">'
        +'<div class="phc-day">'
        +'<span data-anim-key="monthName3">'+esc(p.monthName||'')+'</span>'
        +'<span data-anim-key="yearNum3">'+esc(p.yearNum||'')+'</span>'
        +backBtn
        +'</div>'
        +'<div class="phc-date" data-anim-key="monthStat">'+toFa(dg)+' از '+toFa(goals.length)+' هدف این ماه انجام شده</div>'
        +'</div>'
        +'<button class="phc-nav-btn" onclick="window.__navMonth(1)"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>'
        +'</div>';
    }
    function heroYearly(){
      var d=new Date(window.plannerDate||new Date());
      var y=d.getFullYear();
      var pl=window.loadPlannerNew();
      if(!pl.years) pl.years={};
      if(!pl.years[y]) pl.years[y]={goals:[]};
      var goals=pl.years[y].goals||[];
      var done=goals.filter(function(g){return g.done;}).length;
      var ic=isCurrentYear();
      var backBtn = ic
        ? '<button class="phc-back-inline hidden" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد امسال</span></button>'
        : '<button class="phc-back-inline appearing" onclick="window.__goToday()"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg><span>برگرد امسال</span></button>';
      return '<div class="planner-hero-card">'
        +'<button class="phc-nav-btn" onclick="window.__navYear(-1)"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>'
        +'<div class="phc-center">'
        +'<div class="phc-day">'
        +'<span data-anim-key="yearNum4">'+esc(d.toLocaleDateString('fa-IR',{year:'numeric'})||'')+'</span>'
        +backBtn
        +'</div>'
        +'<div class="phc-date">'+toFa(done)+' از '+toFa(goals.length)+' هدف سالانه انجام شده</div>'
        +'</div>'
        +'<button class="phc-nav-btn" onclick="window.__navYear(1)"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>'
        +'</div>';
    }

    function weekStatsHTML(){
      var pl=window.loadPlannerNew();var days=myWeekDays();
      var sm=0,dw=0,dwo=0;
      days.forEach(function(day){
        var dd=window.getDayData(pl,day.key);
        (dd.tasks||[]).forEach(function(tk){
          if(tk.done){
            if(tk.studiedMinutes){sm+=tk.studiedMinutes;dw++;}else dwo++;
          }
        });
      });
      if(!sm&&!dw&&!dwo) return '';
      return '<div class="week-stats-bar">'
        +'<div class="wsb-item"><span>⏱️</span><b>'+formatMinutes(sm)+'</b> مطالعه</div>'
        +'<div class="wsb-item"><span>✅</span>'+toFa(dw)+' با زمان</div>'
        +(dwo>0?'<div class="wsb-item warn"><span>⚪</span>'+toFa(dwo)+' بدون زمان</div>':'')
        +'</div>';
    }
    function getStreakDays(){
      var pl=window.loadPlannerNew();
      var d=new Date();d.setHours(0,0,0,0);
      var streak=0,isToday=true;
      for(var i=0;i<365;i++){
        var key=window.dateKey(d);
        var dd=window.getDayData(pl,key);
        var hasDone=(dd.tasks||[]).some(function(tk){return tk.done;});
        if(hasDone) streak++;
        else if(!isToday) break;
        isToday=false;
        d.setDate(d.getDate()-1);
      }
      return streak;
    }
    function streakHTML(){
      var s=getStreakDays();
      if(s<2) return '';
      var msg=s>=30?'فوق‌العاده‌ای! 🏆':s>=14?'عالی پیش می‌ری! ✨':s>=7?'ادامه بده! 💪':'خوب شروع کردی! 🌱';
      return '<div class="daily-streak"><span class="ds-fire">'+SI_ICONS.flame+'</span><span class="ds-num">'+toFa(s)+'</span><span class="ds-text">روز پشت‌سرهم فعالی — '+msg+'</span></div>';
    }

    function dailyWordHTML(){
      var d=new Date(window.plannerDate||new Date());
      var dk=window.dateKey(d);
      var state=getItemState(dk);
      if(state!==null) return '';
      var it=getTodayItem(dk);
      if(!it) return '';
      var badgeIcon = it.type === 'بیت' ? SI_ICONS.bookOpen
                    : it.type === 'کلمه' ? SI_ICONS.books
                    : SI_ICONS.pencil;
      var badgeText = it.badge.replace(/^[^\s]+\s/,'');
      var html='<div class="daily-cards"><div class="daily-card">';
      html+='<div class="daily-card-head">'
        +'<span class="daily-card-badge"><span class="badge-icon">'+badgeIcon+'</span>'+esc(badgeText)+'</span>'
        +'<div class="daily-card-actions">'
        +'<button class="daily-action-btn learn-yes" onclick="window.__dailyLearn(\'learned\')">✓ یاد گرفتم</button>'
        +'<button class="daily-action-btn learn-no" onclick="window.__dailyLearn(\'practice\')">✗ یاد نگرفتم</button>'
        +'<button class="daily-action-btn learn-study" onclick="window.__dailyLearnChat()">🎓 یادگیری با سراج</button>'
        +'</div></div>';
      if(it.words){
        html+='<div class="daily-card-words">';
        it.words.forEach(function(w,i){
          html+='<div class="dcw-item"><span class="dcw-num">'+toFa(i+1)+'</span><span class="dcw-text">'+esc(w)+'</span></div>';
        });
        html+='</div>';
      } else {
        html+='<div class="daily-card-body">';
        html+='<div class="daily-card-text ar">'+esc(it.text)+'</div>';
        if(it.meaning){html+='<div class="daily-card-meaning">'+esc(it.meaning)+'</div>';}
        if(it.by){html+='<div class="daily-card-author">'+esc(it.by)+'</div>';}
        html+='</div>';
      }
      html+='</div></div>';
      return html;
    }

    window.__dailyLearn=function(mode){
      var d=new Date(window.plannerDate||new Date());
      var dk=window.dateKey(d);
      var remain=timeUntilEndOfDay();
      if(mode==='learned'){
        var old=document.getElementById('sirajPopup'); if(old) old.remove();
        var el=document.createElement('div');el.id='sirajPopup';el.className='siraj-popup-overlay';
        el.innerHTML='<div class="siraj-popup">'
          +'<span class="siraj-popup-emoji">🎉</span>'
          +'<div class="siraj-popup-title">آفرین!</div>'
          +'<div class="siraj-popup-text">هنوز '+remain.text+' تا آخر امروز مونده — چیکارش کنم؟</div>'
          +'<div class="siraj-popup-actions">'
          +'<button class="siraj-popup-btn secondary" id="dLearnDelete">🗑️ حذف کن</button>'
          +'<button class="siraj-popup-btn" id="dLearnKeep">📚 بذار مرور کنم</button>'
          +'</div></div>';
        document.body.appendChild(el);
        requestAnimationFrame(function(){
          requestAnimationFrame(function(){ el.classList.add('open'); });
        });
        var close=function(){el.classList.remove('open');setTimeout(function(){el.remove();},380);};
        el.querySelector('#dLearnDelete').onclick=function(){
          close();setItemState(dk,null);
          if(window.toast) window.toast('از یادگرفته‌ها حذف شد','info');
          refreshBody('left');
          if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
        };
        el.querySelector('#dLearnKeep').onclick=function(){
          close();setItemState(dk,'learned-review');
          if(window.toast) window.toast('به یادگرفته‌ها اضافه شد ✓','success');
          refreshBody('left');
          if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
        };
      } else {
        setItemState(dk,'practice');
        var old2=document.getElementById('sirajPopup'); if(old2) old2.remove();
        var el2=document.createElement('div');el2.id='sirajPopup';el2.className='siraj-popup-overlay';
        el2.innerHTML='<div class="siraj-popup">'
          +'<span class="siraj-popup-emoji">💪</span>'
          +'<div class="siraj-popup-title">نگران نباش</div>'
          +'<div class="siraj-popup-text">هنوز '+remain.text+' تا آخر امروز مونده — هنوز می‌تونی یادش بگیری 🌱<br><br>توی «کتابخانه یادگیری» هست برات.</div>'
          +'<button class="siraj-popup-btn" id="dPracOk">باشه</button></div>';
        document.body.appendChild(el2);
        requestAnimationFrame(function(){
          requestAnimationFrame(function(){ el2.classList.add('open'); });
        });
        el2.querySelector('#dPracOk').onclick=function(){el2.classList.remove('open');setTimeout(function(){el2.remove();},380);};
        refreshBody('left');
        if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
      }
    };

    window.__dailyLearnChat=function(){
      var d=new Date(window.plannerDate||new Date());
      var dk=window.dateKey(d);
      var it=getTodayItem(dk);
      if(!it) return;
      var promptText;
      if(it.words){
        promptText='می‌خوام این کلمات رو با هم یاد بگیریم. برام توضیح بده و مثال بزن:\n\n'+it.words.map(function(w,i){return (i+1)+'. '+w;}).join('\n');
      } else {
        promptText='می‌خوام این '+it.type+' رو با هم یاد بگیریم و بررسی کنیم:\n\n'+it.text;
        if(it.meaning) promptText+='\n\nمعنی: '+it.meaning;
        if(it.by) promptText+='\n— '+it.by;
        promptText+='\n\nبرام شرح بده، نکات بلاغی و ادبیش رو بگو و با چند مثال کمکم کن یادش بگیرم.';
      }
      if(typeof window.switchView==='function') window.switchView('chat');
      setTimeout(function(){
        var q=document.getElementById('q');
        if(q){q.value=promptText;if(typeof window.handleInput==='function') window.handleInput();q.focus();}
      },500);
    };

    window.__dailyStudy=function(){
      var d=new Date(window.plannerDate||new Date());
      var dk=window.dateKey(d);
      var it=getTodayItem(dk);
      if(!it) return;
      window.__openStudy('مرور '+it.type+' امروز');
    };

    function showConfetti(){
      var old=document.getElementById('sirajConfetti');if(old) old.remove();
      var el=document.createElement('div');el.id='sirajConfetti';el.className='confetti-wrap';
      var colors=['#F59E0B','#10B981','#3B82F6','#EF4444','#A855F7','#EC4899','#FBBF24','#06B6D4'];
      var html='';
      for(var i=0;i<80;i++){
        var l=Math.random()*100,de=Math.random()*0.6,du=2.2+Math.random()*1.6;
        var c=colors[Math.floor(Math.random()*colors.length)];
        var sz=6+Math.random()*8;
        html+='<span class="confetti-piece" style="left:'+l+'%;background:'+c+';width:'+sz+'px;height:'+sz+'px;animation-delay:'+de+'s;animation-duration:'+du+'s"></span>';
      }
      el.innerHTML=html;
      document.body.appendChild(el);
      setTimeout(function(){if(el.parentNode)el.remove();},4200);
    }
    function maybeCelebrate(dayKey){
      dayKey=dayKey||window.dateKey(window.plannerDate||new Date());
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dayKey);
      var tasks=(dd.tasks||[]);
      if(tasks.length===0) return;
      if(tasks.every(function(t){return t.done;})){
        showConfetti();
        setTimeout(function(){showPopup('🎉','آفرین!','همه‌ی کارهای امروز رو انجام دادی! 🏆');},400);
      }
    }

    /* ═══════════════════════════════════════════════════════════════
       NOTIFICATION SYSTEM
       ═══════════════════════════════════════════════════════════════ */
    var NOTIF_KEY      = 'siraj-notif-history';
    var NOTIF_SEEN_KEY = 'siraj-notif-seen';
    var NOTIF_PRE_KEY  = 'siraj_notif_pre_';
    var NOTIF_END_KEY  = 'siraj_notif_end_';
    var _notifTab      = 'all';

    function timeAgoShort(ts){
      var d = Date.now() - ts;
      var s = Math.floor(d/1000);
      if(s < 60) return 'الان';
      var m = Math.floor(s/60);
      if(m < 60) return m + ' د';
      var h = Math.floor(m/60);
      if(h < 24) return h + ' س';
      return Math.floor(h/24) + ' روز';
    }
    function loadNotifHistory(){try{return JSON.parse(localStorage.getItem(NOTIF_KEY)||'[]');}catch(e){return [];}}
    function saveNotifHistory(a){try{localStorage.setItem(NOTIF_KEY, JSON.stringify(a.slice(-100)));}catch(e){}}
    function addNotifToHistory(n){
      var list = loadNotifHistory();
      list.push(n);
      saveNotifHistory(list);
      updateNotifBadge();
      var panel = document.getElementById('notifPanel');
      if(panel && panel.classList.contains('open')) renderNotifPanel();
    }
    function updateNotifBadge(){
      var btns = [document.getElementById('notifBtn'), document.getElementById('pmNotifBtn')].filter(function(b){ return !!b; });
      if(!btns.length) return;
      var list = loadNotifHistory();
      var seen = parseInt(localStorage.getItem(NOTIF_SEEN_KEY)||'0');
      var unseen = list.filter(function(n){
        return (n.ts||0) > seen && (n.type === 'pre' || n.type === 'end');
      }).length;
      var faDigits = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
      btns.forEach(function(btn){
        var badge = btn.querySelector('.notif-badge');
        if(unseen > 0){
          if(!badge){
            badge = document.createElement('span');
            badge.className = 'notif-badge';
            badge.style.transition = 'all .35s cubic-bezier(.34,1.4,.64,1)';
            badge.style.transform = 'scale(0) translateY(-6px)';
            badge.style.opacity = '0';
            btn.appendChild(badge);
            requestAnimationFrame(function(){
              badge.style.transform = 'scale(1) translateY(0)';
              badge.style.opacity = '1';
            });
            btn.classList.add('shake');
            setTimeout(function(){ btn.classList.remove('shake'); }, 750);
          }
          badge.textContent = unseen > 9 ? '۹+' : String(unseen).replace(/\d/g, function(d){ return faDigits[+d]; });
        } else if(badge){
          badge.style.transition = 'all .35s cubic-bezier(.34,1.4,.64,1)';
          badge.style.transform = 'scale(0) translateY(-6px)';
          badge.style.opacity = '0';
          setTimeout(function(){ if(badge.parentNode) badge.remove(); }, 360);
        }
      });
    }
    function markAllNotifsRead(){
      var list = loadNotifHistory();
      var now = Date.now();
      var changed = false;
      list.forEach(function(n){
        if(!n.readAt){ n.readAt = now; changed = true; }
      });
      if(changed) saveNotifHistory(list);
      localStorage.setItem(NOTIF_SEEN_KEY, String(now));
      updateNotifBadge();
    }
    function checkTaskNotifications(){
      try{
        var preMin = 10;
        try{if(typeof settings !== 'undefined' && settings.notifPreMinutes){preMin = parseInt(settings.notifPreMinutes) || 10;}}catch(e){}
        var notifEnabled = true;
        try{if(typeof settings !== 'undefined' && settings.notifEnabled === false) notifEnabled = false;}catch(e){}
        if(!notifEnabled) return;

        var now = new Date();
        var todayKey = window.dateKey(now);
        var pl = window.loadPlannerNew();
        var dd = window.getDayData(pl, todayKey);
        var tasks = dd.tasks || [];
        var currentHour = now.getHours();
        var currentMin = now.getMinutes();
        var nowMins = currentHour * 60 + currentMin;

        tasks.forEach(function(t){
          if(t.done || !t.time) return;
          var m = t.time.match(/^(\d{1,2})/);
          if(!m) return;
          var startHour = parseInt(m[1]);
          var preTime = startHour * 60 - preMin;
          var endTime = (startHour + 1) * 60;
          var preKey = NOTIF_PRE_KEY + todayKey + '_' + t.id;
          var endKey = NOTIF_END_KEY + todayKey + '_' + t.id;

          if(nowMins >= preTime && nowMins < endTime && !localStorage.getItem(preKey)){
            localStorage.setItem(preKey, '1');
            fireNotification({
              id: 'n_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
              type: 'pre', taskId: t.id, taskTitle: t.title,
              dayKey: todayKey, time: t.time, ts: Date.now(), answered: false
            });
          }
          if(nowMins >= endTime && !localStorage.getItem(endKey)){
            localStorage.setItem(endKey, '1');
            fireNotification({
              id: 'n_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
              type: 'end', taskId: t.id, taskTitle: t.title,
              dayKey: todayKey, time: t.time, ts: Date.now(), answered: false
            });
          }
        });
      }catch(e){ console.warn('[NotifCheck]', e); }
    }

    function fireNotification(n){
      addNotifToHistory(n);
      showNotifLivePopup(n);
      if(document.hidden && 'Notification' in window && Notification.permission === 'granted'){
        try{
          var title = n.type === 'pre' ? '🔔 یادت نره' : '⏰ وقت تمومه';
          var body  = n.type === 'pre'
            ? 'کار «'+n.taskTitle+'» رو شروع کن'
            : 'کار «'+n.taskTitle+'» رو انجام دادی؟';
          var sys = new Notification(title, { body: body, icon:'siraj-logo.png', tag:'siraj_notif_'+n.id });
          sys.onclick = function(){ window.focus(); showNotifLivePopup(n); sys.close(); };
        }catch(e){}
      }
    }

    function showNotifLivePopup(n){
      var old = document.getElementById('notifLivePopup');
      if(old) old.remove();
      var el = document.createElement('div');
      el.id = 'notifLivePopup';
      el.className = 'task-notif-popup';
      var icon  = n.type === 'pre' ? '⏰' : '🔔';
      var title = n.type === 'pre' ? 'یادآور کار' : 'پایان زمان کار';
      var text  = n.type === 'pre'
        ? 'کار «'+esc(n.taskTitle)+'» رو شروع کن'
        : 'کار «'+esc(n.taskTitle)+'» رو انجام دادی؟';
      var actions = n.type === 'pre'
        ? '<button class="yes-btn" id="nlYes">✓ انجام دادم</button><button class="no-btn" id="nlResched">⏰ انتقال</button>'
        : '<button class="yes-btn" id="nlYes">✓ انجام دادم</button><button class="no-btn" id="nlNo">✗ نه</button>';
      el.innerHTML =
        '<button class="task-notif-close" id="nlClose">✕</button>'
        +'<div class="task-notif-head"><div class="task-notif-icon">'+icon+'</div><div class="task-notif-title">'+title+'</div></div>'
        +'<div class="task-notif-task">'+text+'</div>'
        +'<div class="task-notif-actions">'+actions+'</div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          el.classList.add('show');
        });
      });
      var close = function(){ el.classList.remove('show'); setTimeout(function(){ el.remove(); }, 550); };
      el.querySelector('#nlClose').onclick = close;
      el.querySelector('#nlYes').onclick = function(){ close(); markTaskDone(n.taskId, n.dayKey); markNotifAnswered(n.id); };
      if(n.type === 'pre'){
        el.querySelector('#nlResched').onclick = function(){ close(); smartReschedule(n.taskId, n.dayKey); markNotifAnswered(n.id); };
      } else {
        el.querySelector('#nlNo').onclick = function(){ close(); showNotifChoicePopup(n); markNotifAnswered(n.id); };
      }
      setTimeout(function(){ if(el.parentNode && el.classList.contains('show')) close(); }, 5000);
    }

    function markNotifAnswered(id){
      var list = loadNotifHistory();
      var n = list.find(function(x){ return x.id === id; });
      if(n){ n.answered = true; saveNotifHistory(list); }
      var panel = document.getElementById('notifPanel');
      if(panel && panel.classList.contains('open')) renderNotifPanel();
    }

    function markTaskDone(taskId, dayKey){
      try{
        var pl = window.loadPlannerNew();
        var dd = window.getDayData(pl, dayKey);
        var idx = (dd.tasks||[]).findIndex(function(t){ return t.id === taskId; });
        if(idx < 0) return;
        dd.tasks[idx].done = true;
        window.savePlanner(pl);
        if(window.toast) window.toast('✓ انجام شد','success');
        refreshBody('left');
        if(dayKey === window.dateKey(window.plannerDate||new Date())){maybeCelebrate(dayKey);}
      }catch(e){}
    }
    function deleteTask(taskId, dayKey){
      try{
        var pl = window.loadPlannerNew();
        var dd = window.getDayData(pl, dayKey);
        var idx = (dd.tasks||[]).findIndex(function(t){ return t.id === taskId; });
        if(idx < 0) return;
        dd.tasks.splice(idx, 1);
        window.savePlanner(pl);
        if(window.toast) window.toast('حذف شد','info');
        refreshBody('left');
      }catch(e){}
    }
    function findNextFreeSlot(pl, fromDayKey){
      var HOURS = [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
      var base = new Date(fromDayKey + 'T12:00:00');
      if(isNaN(base.getTime())) base = new Date();
      var nowHour = new Date().getHours();
      for(var d = 0; d < 7; d++){
        var day = new Date(base);
        day.setDate(day.getDate() + d);
        var dayKey = window.dateKey(day);
        var dd = window.getDayData(pl, dayKey);
        var startIdx = 0;
        if(d === 0){
          var found = -1;
          for(var k=0;k<HOURS.length;k++){ if(HOURS[k] > nowHour){ found = k; break; } }
          if(found < 0) continue;
          startIdx = found;
        }
        for(var i = startIdx; i < HOURS.length; i++){
          var h = HOURS[i];
          var occupied = (dd.tasks||[]).some(function(t){
            if(t.done || !t.time) return false;
            var m = t.time.match(/^(\d{1,2})/);
            return m && parseInt(m[1]) === h;
          });
          if(!occupied) return { dayKey: dayKey, hour: h };
        }
      }
      return null;
    }
    function smartReschedule(taskId, dayKey){
      try{
        var pl = window.loadPlannerNew();
        var dd = window.getDayData(pl, dayKey);
        var idx = (dd.tasks||[]).findIndex(function(t){ return t.id === taskId; });
        if(idx < 0) return;
        var slot = findNextFreeSlot(pl, dayKey);
        if(!slot){ if(window.toast) window.toast('جای خالی پیدا نشد','error'); return; }
        var newTime = slot.hour + ':00 تا ' + (slot.hour+1) + ':00';
        if(slot.dayKey !== dayKey){
          var task = dd.tasks.splice(idx, 1)[0];
          task.time = newTime;
          var newDD = window.getDayData(pl, slot.dayKey);
          if(!newDD.tasks) newDD.tasks = [];
          newDD.tasks.push(task);
        } else {
          dd.tasks[idx].time = newTime;
        }
        window.savePlanner(pl);
        if(window.toast) window.toast('به ساعت '+slot.hour+' منتقل شد ✓','success');
        refreshBody('left');
      }catch(e){ console.warn('[Resched]', e); }
    }
    function showNotifChoicePopup(n){
      var old = document.getElementById('notifChoicePopup');
      if(old) old.remove();
      var el = document.createElement('div');
      el.id = 'notifChoicePopup';
      el.className = 'siraj-popup-overlay';
      el.innerHTML = '<div class="siraj-popup">'
        +'<span class="siraj-popup-emoji">🤔</span>'
        +'<div class="siraj-popup-title">چیکارش کنم؟</div>'
        +'<div class="siraj-popup-text">کار «'+esc(n.taskTitle)+'» رو انجام ندادی.<br>می‌خوای منتقلش کنی یا حذفش کنی؟</div>'
        +'<div class="siraj-popup-actions-3">'
        +'<button class="siraj-popup-btn secondary" id="ncpDel">🗑️ حذف</button>'
        +'<button class="siraj-popup-btn secondary" id="ncpResch">⏰ انتقال</button>'
        +'<button class="siraj-popup-btn" id="ncpKeep">✋ بعداً</button>'
        +'</div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var close = function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#ncpDel').onclick = function(){ close(); deleteTask(n.taskId, n.dayKey); };
      el.querySelector('#ncpResch').onclick = function(){ close(); smartReschedule(n.taskId, n.dayKey); };
      el.querySelector('#ncpKeep').onclick = close;
      el.addEventListener('click', function(e){ if(e.target===el) close(); });
    }

    function renderNotifTarget(tabsEl, list){
      if(!list) return;
      var all = loadNotifHistory();
      var seen = parseInt(localStorage.getItem(NOTIF_SEEN_KEY)||'0');
      var unreadList = all.filter(function(n){ return !n.readAt && (n.ts||0) > seen; });
      var readList = all.filter(function(n){ return n.readAt || (n.ts||0) <= seen; });
      var history;
      if(_notifTab === 'unread') history = unreadList.slice().reverse();
      else if(_notifTab === 'read') history = readList.slice().reverse();
      else history = all.slice().reverse();

      if(tabsEl){
        tabsEl.innerHTML =
          '<button class="notif-tab'+(_notifTab==='all'?' active':'')+'" onclick="event.stopPropagation();window.__setNotifTab(\'all\',event)">همه <span class="notif-tab-count">'+toFaPl(all.length)+'</span></button>'
          +'<button class="notif-tab'+(_notifTab==='unread'?' active':'')+'" onclick="event.stopPropagation();window.__setNotifTab(\'unread\',event)">نخوانده <span class="notif-tab-count">'+toFaPl(unreadList.length)+'</span></button>'
          +'<button class="notif-tab'+(_notifTab==='read'?' active':'')+'" onclick="event.stopPropagation();window.__setNotifTab(\'read\',event)">خوانده <span class="notif-tab-count">'+toFaPl(readList.length)+'</span></button>';
      }

      if(history.length === 0){
        var emptyMsg = _notifTab === 'unread' ? 'اعلان نخوانده نداری' : _notifTab === 'read' ? 'اعلان خوانده‌شده نداری' : 'هنوز اعلانی نداری';
        list.innerHTML = '<div class="notif-empty"><span class="notif-empty-ico"><svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span><span>'+emptyMsg+'</span></div>';
        return;
      }

      list.innerHTML = history.map(function(n){
        var isUnread = !n.readAt && (n.ts||0) > seen;
        var unread = isUnread ? ' unread' : '';
        var typeCls = n.type === 'pre' ? ' notif-pre' : n.type === 'end' ? ' notif-end' : n.type === 'dev' ? ' notif-dev' : '';
        var iconSvg = n.type === 'pre'
          ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
          : n.type === 'end'
            ? '<svg viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
            : '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>';
        var title = n.type === 'pre' ? 'یادآور کار' : n.type === 'end' ? 'پایان زمان کار' : (n.title || 'اعلان از سراج');
        var text = n.type === 'pre'
          ? 'کار «'+esc(n.taskTitle)+'» — یادت نره شروع کنی!'
          : n.type === 'end'
            ? 'کار «'+esc(n.taskTitle)+'» — انجامش دادی؟'
            : esc(n.body || '');
        var actions = '';
        if(!n.answered && n.type !== 'dev'){
          if(n.type === 'pre'){
            actions = '<div class="notif-item-actions">'
              +'<button class="notif-btn yes" onclick="event.stopPropagation();window.__notifDone(\''+n.id+'\')"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg><span>انجام دادم</span></button>'
              +'<button class="notif-btn reschedule" onclick="event.stopPropagation();window.__notifResched(\''+n.id+'\')"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>انتقال</span></button>'
              +'</div>';
          } else if(n.type === 'end'){
            actions = '<div class="notif-item-actions">'
              +'<button class="notif-btn yes" onclick="event.stopPropagation();window.__notifDone(\''+n.id+'\')"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg><span>انجام دادم</span></button>'
              +'<button class="notif-btn no" onclick="event.stopPropagation();window.__notifNo(\''+n.id+'\')"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg><span>نه</span></button>'
              +'</div>';
          }
        }
        return '<div class="notif-item'+unread+typeCls+'" onclick="event.stopPropagation();window.__markOneNotifRead(\''+n.id+'\')">'
          +'<div class="notif-item-head">'
          +'<span class="notif-item-icon">'+iconSvg+'</span>'
          +'<span class="notif-item-title">'+title+'</span>'
          +'<span class="notif-item-time">'+timeAgoShort(n.ts)+'</span>'
          +'</div>'
          +'<div class="notif-item-text">'+text+'</div>'
          +actions
          +'</div>';
      }).join('');
    }
    function renderNotifPanel(){
      renderNotifTarget(document.getElementById('notifTabs'), document.getElementById('notifList'));
      renderNotifTarget(document.getElementById('pmNotifTabs'), document.getElementById('pmNotifList'));
    }
    window.__renderPmNotifs = function(){
      renderNotifTarget(document.getElementById('pmNotifTabs'), document.getElementById('pmNotifList'));
      markAllNotifsRead();
    };
    window.__clearPmNotifs = function(){
      saveNotifHistory([]);
      renderNotifPanel();
      updateNotifBadge();
    };

    window.__setNotifTab = function(t, ev){
      if(ev && ev.stopPropagation) ev.stopPropagation();
      _notifTab = t;
      renderNotifPanel();
    };
    window.__markOneNotifRead = function(id){
      var list = loadNotifHistory();
      var n = list.find(function(x){ return x.id === id; });
      if(!n) return;
      if(!n.readAt){
        n.readAt = Date.now();
        saveNotifHistory(list);
        var currentSeen = parseInt(localStorage.getItem(NOTIF_SEEN_KEY)||'0');
        if(n.ts > currentSeen){localStorage.setItem(NOTIF_SEEN_KEY, String(Math.min(n.ts, Date.now())));}
        updateNotifBadge();
        renderNotifPanel();
      }
    };

    function __notifOutsideClose(e){
      var p = document.getElementById('notifPanel');
      if(!p) return;
      if(!e.target.closest('#notifPanel') && !e.target.closest('#notifBtn') && !e.target.closest('#pmNotifBtn')){
        p.classList.remove('open');
        document.removeEventListener('click', __notifOutsideClose);
      }
    }

    function positionNotifPanel(panel){
      if(!panel) return;
      if(window.matchMedia && window.matchMedia('(max-width: 760px)').matches){
        panel.style.removeProperty('left');
        panel.style.removeProperty('top');
        panel.style.removeProperty('transform-origin');
        return;
      }
      var activeV = document.querySelector('.view.active');
      var notifBtn = document.querySelector('#sirajGlobalHeader #notifBtn') || (activeV && activeV.querySelector('#notifBtn')) || document.getElementById('notifBtn');
      if(!notifBtn) return;
      var rect = notifBtn.getBoundingClientRect();
      if(!rect.width && !rect.height) return;
      var panelW = Math.min(380, window.innerWidth - 32);
      var panelLeft = rect.left;
      if(panelLeft + panelW > window.innerWidth - 8){
        panelLeft = window.innerWidth - panelW - 8;
      }
      if(panelLeft < 8) panelLeft = 8;
      panel.style.setProperty('left', panelLeft + 'px', 'important');
      panel.style.setProperty('top', (rect.bottom + 12) + 'px', 'important');
      var originX = Math.max(18, Math.min(panelW - 18, (rect.left + rect.width / 2) - panelLeft));
      panel.style.setProperty('transform-origin', originX.toFixed(0) + 'px top', 'important');
    }
    window.addEventListener('resize', function(){
      var p = document.getElementById('notifPanel');
      if(p && p.classList.contains('open')) positionNotifPanel(p);
    });

    window.__toggleNotifPanel = function(){
      var panel = document.getElementById('notifPanel');
      if(panel){
        var wasOpen = panel.classList.contains('open');
        if(wasOpen){
          panel.classList.remove('open');
          document.removeEventListener('click', __notifOutsideClose);
        } else {
          positionNotifPanel(panel);
          renderNotifPanel();
          markAllNotifsRead();
          requestAnimationFrame(function(){
            positionNotifPanel(panel);
            panel.classList.add('open');
          });
          setTimeout(function(){ document.addEventListener('click', __notifOutsideClose); }, 50);
        }
        return;
      }
      panel = document.createElement('div');
      panel.id = 'notifPanel';
      panel.className = 'notif-panel';
      panel.innerHTML =
        '<div class="notif-header">'
        +'<div class="notif-header-title"><svg class="notif-h-ico" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span>اعلان‌ها</span></div>'
        +'<button class="notif-clear-btn" id="notifClearBtn">پاک کردن</button>'
        +'</div>'
        +'<div class="notif-tabs" id="notifTabs"></div>'
        +'<div class="notif-list" id="notifList"></div>';
      document.body.appendChild(panel);
      /* ★ موقعیت پنل وابسته به دکمه نوتیف فعال */
      positionNotifPanel(panel);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          panel.classList.add('open');
        });
      });
      panel.querySelector('#notifClearBtn').onclick = function(e){
        e.stopPropagation();
        saveNotifHistory([]);
        renderNotifPanel();
        updateNotifBadge();
      };
      panel.addEventListener('click', function(e){ e.stopPropagation(); });
      setTimeout(function(){ document.addEventListener('click', __notifOutsideClose); }, 100);
      renderNotifPanel();
      markAllNotifsRead();
    };

    window.__notifDone = function(id){
      var list = loadNotifHistory();
      var n = list.find(function(x){ return x.id === id; });
      if(!n) return;
      n.answered = true;
      saveNotifHistory(list);
      markTaskDone(n.taskId, n.dayKey);
      renderNotifPanel();
    };
    window.__notifNo = function(id){
      var list = loadNotifHistory();
      var n = list.find(function(x){ return x.id === id; });
      if(!n) return;
      n.answered = true;
      saveNotifHistory(list);
      renderNotifPanel();
      var p = document.getElementById('notifPanel');
      if(p) p.classList.remove('open');
      showNotifChoicePopup(n);
    };
    window.__notifResched = function(id){
      var list = loadNotifHistory();
      var n = list.find(function(x){ return x.id === id; });
      if(!n) return;
      n.answered = true;
      saveNotifHistory(list);
      smartReschedule(n.taskId, n.dayKey);
      renderNotifPanel();
    };

    window.__sendTestNotification = function(){
      try{
        if('Notification' in window && Notification.permission === 'default'){
          Notification.requestPermission().then(function(p){
            if(p === 'granted'){
              fireNotification({id:'n_test_'+Date.now(),type:'pre',taskId:'test',taskTitle:'این یک نوتیف تست هست 🎯',dayKey:window.dateKey(new Date()),time:'',ts:Date.now(),answered:false});
            }
          });
        } else if(Notification.permission === 'granted'){
          fireNotification({id:'n_test_'+Date.now(),type:'pre',taskId:'test',taskTitle:'این یک نوتیف تست هست 🎯',dayKey:window.dateKey(new Date()),time:'',ts:Date.now(),answered:false});
        } else {
          if(window.toast) window.toast('ابتدا اجازه نوتیف رو از مرورگر بگیر','error');
        }
      }catch(e){if(window.toast) window.toast('خطا در ارسال نوتیف','error');}
    };

    window.__requestNotifPermission = function(){
      if(!('Notification' in window)){ if(window.toast) window.toast('مرورگر پشتیبانی نمی‌کنه','error'); return; }
      if(Notification.permission === 'granted'){ if(window.toast) window.toast('اجازه نوتیف از قبل داده شده ✓','success'); return; }
      Notification.requestPermission().then(function(p){
        if(p === 'granted' && window.toast) window.toast('اجازه نوتیف داده شد ✓','success');
        else if(p === 'denied' && window.toast) window.toast('اجازه رد شد','error');
      });
    };

    window.__pushDevNotificationToPanel = function(n){
      try{ addNotifToHistory(n); }catch(e){ console.warn('[DevNotif]', e); }
    };

    setTimeout(function(){
      if('Notification' in window && Notification.permission === 'default'){
        try{ Notification.requestPermission(); }catch(e){}
      }
      updateNotifBadge();
      checkTaskNotifications();
    }, 1500);
    setInterval(checkTaskNotifications, 30000);
    setInterval(updateNotifBadge, 15000);

    function adaptivePlannerHTML(){
      if(!window.__SirajAdaptive || typeof window.__SirajAdaptive.computeDailyRecommendation !== 'function') return '';
      var info = window.__SirajAdaptive.computeDailyRecommendation();
      var st = info.st || { capacity:'balanced', focus:'auto' };
      var yest = info.yest || { summary:'عملکرد دیروز ثبت نشده' };
      var rec = info.rec || { title:'' };
      var caps = [
        { k:'light', label:'کمتر (محدودیت دارم)' },
        { k:'balanced', label:'متعادل' },
        { k:'intense', label:'تمرکز عمیق' }
      ];
      var focList = [
        { k:'auto', label:'تطبیقی' },
        { k:'literature', label:'ادبیات و اعراب' },
        { k:'tavan', label:'توان (مکالمه)' },
        { k:'vocab', label:'واژگان' }
      ];
      return '<div class="planner-adaptive-box" id="plannerAdaptiveBox">'
        +'<div class="pa-top">'
          +'<div class="pa-title-wrap">'
            +'<span class="pa-badge">برنامه هوشمند امروز</span>'
            +'<div class="pa-yest">بر اساس عملکرد دیروز: '+esc(yest.summary)+'</div>'
          +'</div>'
          +'<button type="button" class="pa-apply-btn" onclick="window.__plannerApplyAdaptive()">چیدمان خودکار امروز</button>'
        +'</div>'
        +'<div class="pa-rec-line">پیشنهاد مسیر: <strong>'+esc(rec.title)+'</strong></div>'
        +'<div class="pa-row">'
          +'<span class="pa-row-lbl">ظرفیت امروز:</span>'
          +'<div class="pa-pills">'
            +caps.map(function(c){
              return '<button type="button" class="pa-pill'+(st.capacity===c.k?' active':'')+'" onclick="window.__plannerSetCap(\''+c.k+'\')">'+c.label+'</button>';
            }).join('')
          +'</div>'
        +'</div>'
        +'<div class="pa-row">'
          +'<span class="pa-row-lbl">تمرکز دلخواه:</span>'
          +'<div class="pa-pills">'
            +focList.map(function(f){
              return '<button type="button" class="pa-pill'+(st.focus===f.k?' active':'')+'" onclick="window.__plannerSetFocus(\''+f.k+'\')">'+f.label+'</button>';
            }).join('')
          +'</div>'
        +'</div>'
      +'</div>';
    }

    window.__plannerSetCap = function(cap){
      if(!window.__SirajAdaptive) return;
      var st = window.__SirajAdaptive.getAdaptiveState();
      window.__SirajAdaptive.setTodayOptions(cap, st.focus);
      window.__plannerApplyAdaptive(true);
    };
    window.__plannerSetFocus = function(focus){
      if(!window.__SirajAdaptive) return;
      var st = window.__SirajAdaptive.getAdaptiveState();
      window.__SirajAdaptive.setTodayOptions(st.capacity, focus);
      window.__plannerApplyAdaptive(true);
    };
    window.__plannerApplyAdaptive = function(silent){
      if(!window.__SirajAdaptive) return;
      var pl = window.loadPlannerNew();
      var tk = window.dateKey(new Date());
      var dd = window.getDayData(pl, tk);
      var manual = (dd.tasks||[]).filter(function(x){ return !x.autoAdaptive || x.done; });
      var gen = window.__SirajAdaptive.buildDailyAdaptiveTasks();
      dd.tasks = gen.concat(manual);
      window.savePlanner(pl);
      refreshBody('left');
      if(typeof window.renderNegahBento==='function') window.renderNegahBento();
      if(!silent && window.toast) window.toast('برنامه امروز بر اساس عملکرد دیروز و انتخابت چیده شد ✓','success');
    };
    window.__refreshPlannerAdaptive = function(){
      var b = document.getElementById('plannerAdaptiveBox');
      if(b && document.getElementById('view-planner') && document.getElementById('view-planner').classList.contains('active')){
        refreshBody('left');
      }
    };

    /* ═══ DAILY CONTENT ═══ */
    function dailyContentHTML(){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var key=window.dateKey(d);
      var dd=window.getDayData(pl,key);
      var allTasks=(dd.tasks||[]);
      var active=allTasks.filter(function(tk){return !tk.done;});
      var done=allTasks.filter(function(tk){return tk.done;});

      var punishmentHTML = '';
      var punishments = (dd.tasks||[]).filter(function(tk){ return !tk.done && tk.isPunishment; });
      if(punishments.length > 0){
        punishmentHTML = punishments.map(function(tk){
          return '<div class="punishment-reminder"><span class="pr-icon">⚖️</span><div><span class="pr-title">تنبیه فعال</span>'+esc(tk.title)+'</div></div>';
        }).join('');
      }

      var activeHTML = active.length===0
        ? '<div class="tasks-empty"><span class="emoji">📝</span>کاری در جریان نداری<br>از کادر بالا کار جدید اضافه کن</div>'
        : '<div class="tasks-list">'+active.map(function(tk){
            var idx=allTasks.indexOf(tk);
            var pm={high:'بالا',med:'متوسط',low:'پایین'};
            var punishBadge = tk.isPunishment ? '<span class="punishment-badge">تنبیه</span>' : (tk.autoAdaptive ? '<span class="pa-task-tag">هوشمند</span>' : '');
            return '<div class="task-item pri-'+(tk.priority||'med')+'" data-idx="'+idx+'">'
              +'<button class="task-check" onclick="event.stopPropagation();window.__dToggleTask('+idx+')"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button>'
              +'<div class="task-info"><div class="task-title" ondblclick="event.stopPropagation();window.__dEditTask('+idx+')" title="دابل کلیک برای ویرایش">'+punishBadge+esc(tk.title)+'</div>'
              +'<div class="task-meta">'+(tk.time?'<span>🕐 '+esc(tk.time)+'</span>':'')+'<span class="task-badge pri-'+(tk.priority||'med')+'">'+(pm[tk.priority]||'متوسط')+'</span></div></div>'
              +'<button class="task-edit" onclick="event.stopPropagation();window.__dEditTask('+idx+')" title="ویرایش"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/></svg></button>'
                           +'<button class="task-remind'+(tk.remindEnabled?' on':'')+'" onclick="event.stopPropagation();window.__dToggleRemind('+idx+')" title="'+(tk.remindEnabled?'خاموش کردن یادآور':'فعال کردن یادآور')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></button>'
              +'<button class="task-del" onclick="event.stopPropagation();window.__dDeleteTask('+idx+')"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
              +'</div>';
          }).join('')+'</div>';

      var doneHTML = done.length===0
        ? '<div class="tasks-done-empty">هنوز کاری انجام ندادی</div>'
        : '<div class="tasks-list tasks-done-list">'+done.map(function(tk){
            var idx=allTasks.indexOf(tk);
            var tb=tk.studiedMinutes
              ? '<span class="studied-badge">⏱️ '+formatMinutes(tk.studiedMinutes)+'</span>'
              : '<span class="no-time-badge">⚪ بدون زمان</span>';
            return '<div class="task-item done pri-'+(tk.priority||'med')+'" style="cursor:default">'
              +'<button class="task-check checked" onclick="window.__dToggleTask('+idx+')"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button>'
              +'<div class="task-info"><div class="task-title">'+esc(tk.title)+'</div><div class="task-meta">'+tb+'</div></div>'
              +'<button class="task-del" onclick="window.__dDeleteTask('+idx+')"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
              +'</div>';
          }).join('')+'</div>';

      var ho=[{value:'',label:'ساعت (اختیاری)'}].concat(
        [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(function(h){
          return {value:h+':00 تا '+(h+1)+':00',label:'ساعت '+h+' تا '+(h+1)};
        })
      );
      var po=[{value:'high',label:'بالا',dot:'red'},{value:'med',label:'متوسط',dot:'yellow'},{value:'low',label:'پایین',dot:'green'}];
      window.__pendingTime='';window.__pendingPri='med';

      return streakHTML()+punishmentHTML+dailyWordHTML()+weekStatsHTML()+adaptivePlannerHTML()
        +'<div class="task-add-form">'
        +'<input type="text" id="pNewTitle" placeholder="عنوان کار جدید..." onkeydown="if(event.key===\'Enter\')window.__dAddTask()">'
        +'<div class="task-form-selects">'+makeSelect('pNewTime','',ho)+makeSelect('pNewPri','med',po,'اولویت‌بندی')+'</div>'
        +'<button class="task-add-btn" onclick="window.__dAddTask()"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>افزودن</button>'
        +'</div>'
        +'<div class="tasks-list-title"><span class="title-icon">'+SI_ICONS.target+'</span>در جریان:</div>'+activeHTML
        +'<div class="tasks-list-title done-title"><span class="title-icon">'+SI_ICONS.checkCircle+'</span>انجام شده ('+toFa(done.length)+'):</div>'+doneHTML;
    }
    function viewDaily(){return heroDaily()+'<div class="planner-body-content">'+dailyContentHTML()+'</div>';}

    var _libCat='all';
    var _libState='learned';
    var _libraryMobileMode=false;
    function getPlannerPdfBooks(){
      return loadStudyBooks().filter(function(book){return book&&(book.type==='application/pdf'||/\.pdf$/i.test(book.name||''));});
    }
    function savePlannerPdfBooks(books){
      try{localStorage.setItem('siraj-study-books',JSON.stringify(books));return true;}
      catch(_){if(window.toast)window.toast('فضای ذخیره‌سازی برای این PDF کافی نیست','error');return false;}
    }
    function handlePlannerPdfUpload(input){
      var files=Array.prototype.slice.call(input.files||[]);
      if(!files.length)return;
      input.value='';
      var index=0;
      function readNext(){
        if(index>=files.length){renderLibList();return;}
        var file=files[index++];
        if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){
          if(window.toast)window.toast('فقط فایل PDF قابل افزودن است','error');readNext();return;
        }
        if(file.size>10*1024*1024){
          if(window.toast)window.toast('حجم هر کتاب PDF حداکثر ۱۰ مگابایت است','error');readNext();return;
        }
        var reader=new FileReader();
        reader.onload=function(event){
          var books=loadStudyBooks();
          books.push({id:'book_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),name:file.name,size:file.size,type:file.type||'application/pdf',data:event.target.result,ts:Date.now()});
          if(savePlannerPdfBooks(books)&&window.toast)window.toast('کتاب PDF به کتابخانه اضافه شد ✓','success');
          readNext();
        };
        reader.onerror=function(){if(window.toast)window.toast('خواندن فایل PDF ناموفق بود','error');readNext();};
        reader.readAsDataURL(file);
      }
      readNext();
    }
    function removePlannerPdfBook(id){
      savePlannerPdfBooks(loadStudyBooks().filter(function(book){return book.id!==id;}));
      renderLibList();
    }
    function openPlannerPdfBook(id){
      var book=getPlannerPdfBooks().find(function(item){return item.id===id;});
      if(!book)return;
      closeLibrary();
      if(typeof window.__openZharfaPdf==='function') setTimeout(function(){window.__openZharfaPdf(book);},430);
      else if(window.toast)window.toast('اتاق ژرفا در حال بارگذاری است...','info');
    }

      window.__openLibrary=function(userInitiated){
      if (userInitiated !== true) return;
      var old=document.getElementById('learnLibrary');if(old) old.remove();
      _libCat='all';
      var learned=getAllLearned();
      var practice=getAllPractice();
      var el=document.createElement('div');el.id='learnLibrary';el.className='learn-library-overlay';
      _libraryMobileMode=!!(window.matchMedia&&window.matchMedia('(max-width: 600px)').matches);
      if(_libraryMobileMode){
        el.innerHTML='<div class="learn-library-box">'
          +'<div class="ll-drag-handle" id="libDragHandle" aria-label="کشیدن برای باز کردن کتابخانه"></div>'
          +'<div class="learn-library-header">'
          +'<div class="learn-library-title"><svg class="ll-book-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/><path d="M8 7h8M8 10h7"/></svg><strong>کتابخانه</strong></div>'
          +'<button type="button" class="learn-library-close" id="libClose" aria-label="بستن کتابخانه"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
          +'</div>'
          +'<div class="ll-upload-row"><label class="ll-upload-pdf" for="libPdfInput"><span aria-hidden="true">＋</span> افزودن کتاب PDF</label><input id="libPdfInput" type="file" accept=".pdf,application/pdf" multiple></div>'
          +'<div class="learn-library-list" id="libList"></div>'
          +'</div>';
      } else {
        el.innerHTML='<div class="learn-library-box">'
          +'<div class="learn-library-header">'
          +'<div class="learn-library-title"><svg class="ll-book-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20"/><path d="M8 7h8M8 10h7"/></svg> کتابخانه یادگیری</div>'
          +'<button type="button" class="learn-library-close" id="libClose" aria-label="بستن کتابخانه"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
          +'</div>'
          +'<div class="learn-library-stats">'
          +'<div class="ll-stat"><div class="ll-stat-num">'+toFa(learned.length)+'</div><div class="ll-stat-lbl">یادگرفته</div></div>'
          +'<div class="ll-stat"><div class="ll-stat-num">'+toFa(practice.length)+'</div><div class="ll-stat-lbl">نیاز به تمرین</div></div>'
          +'</div>'
          +'<div class="learn-library-filters">'
          +'<div class="ll-filter-group">'
          +'<span class="ll-filter-label">دسته:</span>'
          +'<button class="ll-filter'+(_libCat==='all'?' active':'')+'" data-cat="all">همه</button>'
          +'<button class="ll-filter'+(_libCat==='بیت'?' active':'')+'" data-cat="بیت">📖 شعر</button>'
          +'<button class="ll-filter'+(_libCat==='کلمه'?' active':'')+'" data-cat="کلمه">📚 کلمه</button>'
          +'<button class="ll-filter'+(_libCat==='قواعد'?' active':'')+'" data-cat="قواعد">✏️ قواعد</button>'
          +'</div>'
          +'<div class="ll-filter-group">'
          +'<span class="ll-filter-label">وضعیت:</span>'
          +'<button class="ll-filter'+(_libState==='learned'?' active':'')+'" data-state="learned">✅ یادگرفته</button>'
          +'<button class="ll-filter'+(_libState==='practice'?' active':'')+'" data-state="practice">📚 یادنگرفته</button>'
          +'</div>'
          +'</div>'
          +'<div class="learn-library-list" id="libList"></div>'
          +'<button class="lib-study-btn" id="libStudyBtn">🎓 ورود به حالت مطالعه</button>'
          +'</div>';
      }
      document.body.appendChild(el);
      el.getBoundingClientRect();
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){el.classList.add('open');});
      });
      el.querySelector('#libClose').onclick=closeLibrary;
      el.addEventListener('click',function(e){if(e.target===el) closeLibrary();});
      var libBox=el.querySelector('.learn-library-box');
      var libHandle=el.querySelector('#libDragHandle');
      var libStartY=0, suppressHandleClick=false;
      if(libHandle){
        libHandle.addEventListener('touchstart',function(e){libStartY=e.touches[0].clientY;},{passive:true});
        libHandle.addEventListener('touchend',function(e){
          var delta=e.changedTouches[0].clientY-libStartY;
          if(Math.abs(delta)>18) suppressHandleClick=true;
          if(delta < -35) libBox.classList.add('expanded');
          else if(delta > 55){
            if(libBox.classList.contains('expanded')) libBox.classList.remove('expanded');
            else closeLibrary();
          }
          setTimeout(function(){suppressHandleClick=false;},280);
        },{passive:true});
        libHandle.addEventListener('click',function(){
          if(suppressHandleClick)return;
          libBox.classList.toggle('expanded');
        });
      }
      var pdfInput=el.querySelector('#libPdfInput');
      if(pdfInput) pdfInput.addEventListener('change',function(){handlePlannerPdfUpload(pdfInput);});
      var studyButton=el.querySelector('#libStudyBtn');
      if(studyButton) studyButton.onclick=function(){
        var catName = _libCat==='all'?'همه':_libCat;
        var stateName = _libState==='learned'?'یادگرفته‌ها':'تمرین‌ها';
        closeLibrary();
        window.__openStudy('مرور '+stateName+' — '+catName);
      };
      el.querySelectorAll('.ll-filter').forEach(function(b){
        b.onclick=function(){
          if(b.dataset.cat){
            _libCat=b.dataset.cat;
            el.querySelectorAll('.ll-filter[data-cat]').forEach(function(x){x.classList.remove('active');});
            b.classList.add('active');
          } else if(b.dataset.state){
            _libState=b.dataset.state;
            el.querySelectorAll('.ll-filter[data-state]').forEach(function(x){x.classList.remove('active');});
            b.classList.add('active');
          }
          renderLibList();
        };
      });
      renderLibList();
    };

    // Do not preserve an open library panel when the browser restores/reloads the page.
    window.addEventListener('pageshow', function(){
      var restoredLibrary = document.getElementById('learnLibrary');
      if(restoredLibrary) restoredLibrary.remove();
    });

      function closeLibrary(){
      var el=document.getElementById('learnLibrary');if(!el) return;
      if(el.dataset.closing==='1') return;
      el.dataset.closing='1';
      el.classList.add('closing');
      el.classList.remove('open');
      setTimeout(function(){
        if(el.parentNode) el.remove();
      },560);
    }

    function renderLibList(){
      var listEl=document.getElementById('libList');if(!listEl) return;
      if(!_libraryMobileMode){
        var legacyItems=_libState==='learned'?getAllLearned():getAllPractice();
        if(_libCat!=='all') legacyItems=legacyItems.filter(function(x){return x.item.type===_libCat;});
        if(legacyItems.length===0){
          var label=_libState==='learned'?'یادگرفته':'یادنگرفته';
          listEl.innerHTML='<div class="ll-empty"><span class="emoji">'+(_libState==='learned'?'🎓':'📚')+'</span>هنوز چیزی تو بخش '+label+' نداری</div>';
          return;
        }
        listEl.innerHTML=legacyItems.map(function(x){
          var it=x.item;
          var dObj=new Date(x.dateKey);
          var faDate=toFa(dObj.toLocaleDateString('fa-IR',{day:'numeric',month:'long'}));
          var html='<div class="ll-item"><div class="ll-item-head">'
            +'<span class="ll-item-type">'+esc(it.type)+'</span><span class="ll-item-date">'+faDate+'</span></div>';
          if(it.words) html+='<div class="ll-item-text">'+it.words.map(function(w,i){return toFa(i+1)+'. '+esc(w);}).join('<br>')+'</div>';
          else {
            html+='<div class="ll-item-text'+(it.isAr?' ar':'')+'">'+esc(it.text)+'</div>';
            if(it.meaning) html+='<div class="ll-item-by" style="font-style:normal">📝 '+esc(it.meaning)+'</div>';
            if(it.by) html+='<div class="ll-item-by">— '+esc(it.by)+'</div>';
          }
          html+='<div class="ll-item-actions">';
          if(_libState==='practice') html+='<button class="ll-action ask-siraj" onclick="window.__askSiraj(\''+x.dateKey+'\')">🎓 رفع مشکل با سراج</button><button class="ll-action mark-learned" onclick="window.__markLearned(\''+x.dateKey+'\')">✓ یاد گرفتم</button>';
          else html+='<button class="ll-action ask-siraj" onclick="window.__askSiraj(\''+x.dateKey+'\')">🎓 مرور با سراج</button>';
          return html+'<button class="ll-action delete" onclick="window.__deleteLearned(\''+x.dateKey+'\')">🗑️ حذف</button></div></div>';
        }).join('');
        return;
      }
      var books=getPlannerPdfBooks();
      if(books.length===0){
        listEl.innerHTML='<div class="ll-empty ll-pdf-empty"><span class="ll-empty-icon" aria-hidden="true">＋</span><strong>کتابی اضافه نشده</strong><span>برای افزودن کتاب، یک فایل PDF انتخاب کن.</span></div>';
        return;
      }
      listEl.innerHTML=books.map(function(book){
        var size=book.size?toFa((book.size/(1024*1024)).toFixed(1))+' مگابایت':'PDF';
        return '<article class="ll-pdf-book">'
          +'<span class="ll-pdf-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 2h8l4 4v16H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5M8 13h8M8 17h8"/></svg></span>'
          +'<div class="ll-pdf-info"><strong>'+esc(book.name||'کتاب PDF')+'</strong><small>'+size+'</small></div>'
          +'<button type="button" class="ll-pdf-open" data-open-book="'+esc(book.id)+'">باز کردن</button>'
          +'<button type="button" class="ll-pdf-remove" aria-label="حذف '+esc(book.name||'کتاب')+'" data-remove-book="'+esc(book.id)+'">×</button>'
          +'</article>';
      }).join('');
      listEl.querySelectorAll('[data-open-book]').forEach(function(button){
        button.onclick=function(){openPlannerPdfBook(button.dataset.openBook);};
      });
      listEl.querySelectorAll('[data-remove-book]').forEach(function(button){
        button.onclick=function(){removePlannerPdfBook(button.dataset.removeBook);};
      });
    }

    window.__markLearned=function(dk){
      setItemState(dk,'learned-review');
      if(window.toast) window.toast('✓ به یادگرفته‌ها اضافه شد','success');
      renderLibList();
      if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
    };
    window.__deleteLearned=function(dk){
      setItemState(dk,null);
      if(window.toast) window.toast('حذف شد','info');
      renderLibList();
      if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
      refreshBody('left');
    };
    window.__askSiraj=function(dk){
      var it=getTodayItem(dk);
      if(!it) return;
      closeLibrary();
      var promptText;
      if(it.words){
        promptText='این کلمات رو برام توضیح بده و کمکم کن یادشون بگیرم:\n\n'+it.words.map(function(w,i){return (i+1)+'. '+w;}).join('\n');
      } else {
        promptText='درباره این '+it.type+' کمکم کن یاد بگیرم:\n\n'+it.text;
        if(it.meaning) promptText+='\n\nمعنی: '+it.meaning;
        if(it.by) promptText+='\n— '+it.by;
        promptText+='\n\nبرام توضیح بده و با چند مثال کمکم کن یادش بگیرم.';
      }
      if(typeof window.switchView==='function') window.switchView('chat');
      setTimeout(function(){
        var q=document.getElementById('q');
        if(q){q.value=promptText;if(typeof window.handleInput==='function') window.handleInput();q.focus();}
      },500);
    };

    window.__taskClick=function(e,dayKey,idx){
      e.stopPropagation();
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dayKey);
      var task=dd.tasks[idx];
      if(!task||task.done) return;
      showConfirm('🎯','ورود به اتاق مطالعه','کار «'+task.title+'» رو شروع کنی؟',function(){
        window.__studyTask=task.title;
        window.__studyTaskSourceId=task.id;
        window.__studyTaskSourceDay=dayKey;
        window.__openStudy();
      },'بریم','نه');
    };

    window.__dToggleTask=function(i,forceMode){
      var pl=window.loadPlannerNew();
      var key=window.dateKey(window.plannerDate||new Date());
      var dd=window.getDayData(pl,key);
      if(!dd.tasks[i]) return;
      var task=dd.tasks[i];
      if(task.done||forceMode==='silent'){
        var wd=task.done;
        task.done=!task.done;
        if(!task.done) delete task.studiedMinutes;
        window.savePlanner(pl);
        if(task.done&&!wd) maybeCelebrate(key);
        refreshBody('left');
        return;
      }
      showTriple('✅','کار انجام شد!','زمانش ثبت نشد ⏱️ چطور ثبت کنیم؟',
        {text:'همینطور ثبت',onClick:function(){task.done=true;window.savePlanner(pl);maybeCelebrate(key);refreshBody('left');}},
        {text:'دقیقه بزن',onClick:function(){
          var m=prompt('چند دقیقه؟','25');
          if(m===null){refreshBody('left');return;}
          m=parseInt(m);if(isNaN(m)||m<1) m=25;
          task.done=true;task.studiedMinutes=m;
          window.savePlanner(pl);maybeCelebrate(key);refreshBody('left');
        }},
        {text:'بریم مطالعه 🎯',onClick:function(){
          window.__studyTask=task.title;
          window.__studyTaskSourceId=task.id;
          window.__studyTaskSourceDay=key;
          window.__openStudy();
        }}
      );
    };

    window.__dAddTask=function(){
      var inp=document.getElementById('pNewTitle');if(!inp) return;
      var t=inp.value.trim();if(!t) return;
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var dd=window.getDayData(pl,window.dateKey(d));
      dd.tasks.push({
        id:'tk_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
        title:t,time:window.__pendingTime||'',priority:window.__pendingPri||'med',
        done:false,createdAt:Date.now()
      });
      window.savePlanner(pl);
      inp.value='';
      window.__pendingTime='';window.__pendingPri='med';
      refreshBody('left');
    };
       window.__dDeleteTask=function(i){
      var pl=window.loadPlannerNew();
      var key=window.dateKey(window.plannerDate||new Date());
      var dd=window.getDayData(pl,key);
      if(!dd.tasks[i]) return;
      /* ★ ذخیره برای Undo */
      var deleted = JSON.parse(JSON.stringify(dd.tasks[i]));
      var deletedIdx = i;
      window._lastDeleted = { task: deleted, idx: deletedIdx, dayKey: key };
      /* ★ حذف */
      dd.tasks.splice(i,1);
      window.savePlanner(pl);
      /* ★ Toast با دکمه Undo */
      showUndoToast('کار حذف شد', function(){
        var pl2 = window.loadPlannerNew();
        var dd2 = window.getDayData(pl2, key);
        dd2.tasks.splice(deletedIdx, 0, deleted);
        window.savePlanner(pl2);
        refreshBody('left');
        if (window.toast) window.toast('✓ بازیابی شد','success');
      });
      refreshBody('left');
    };

    function showUndoToast(msg, onUndo){
      var old = document.getElementById('undoToast');
      if (old) old.remove();
      var el = document.createElement('div');
      el.id = 'undoToast';
      el.className = 'undo-toast';
      el.innerHTML = '<span>'+esc(msg)+'</span><button class="undo-btn">بازگرداندن</button>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){ el.classList.add('show'); });
      var closed = false;
      function close(){ if(closed) return; closed=true; el.classList.remove('show'); setTimeout(function(){ el.remove(); }, 320); }
      el.querySelector('.undo-btn').onclick = function(){ close(); onUndo(); };
      setTimeout(close, 5000);
    }
        window.__dEditTask = function(i){
      var pl = window.loadPlannerNew();
      var key = window.dateKey(window.plannerDate||new Date());
      var dd = window.getDayData(pl, key);
      if (!dd.tasks[i]) return;
      var task = dd.tasks[i];
      var item = document.querySelector('.task-item[data-idx="'+i+'"]');
      if (!item) return;
      var titleEl = item.querySelector('.task-title');
      if (!titleEl || titleEl.dataset.editing==='1') return;
      titleEl.dataset.editing='1';
      var currentText = task.title;
      titleEl.innerHTML = '<input type="text" class="task-inline-edit" value="'+esc(currentText)+'" onkeydown="if(event.key===\'Enter\'){window.__saveTaskEdit('+i+',this.value)}else if(event.key===\'Escape\'){window.__refreshCurrentTab()}">';
      var inp = titleEl.querySelector('input');
      if (inp) { inp.focus(); inp.select(); }
    };
        window.__dToggleRemind = function(i){
      var pl = window.loadPlannerNew();
      var key = window.dateKey(window.plannerDate||new Date());
      var dd = window.getDayData(pl, key);
      if (!dd.tasks[i]) return;
      dd.tasks[i].remindEnabled = !dd.tasks[i].remindEnabled;
      window.savePlanner(pl);
      if (window.toast) {
        window.toast(dd.tasks[i].remindEnabled ? '🔔 یادآور فعال شد' : '🔕 یادآور خاموش شد', 'info');
      }
      refreshBody('left');
    };
        window.__dCopyTask = function(i){
      var pl = window.loadPlannerNew();
      var key = window.dateKey(window.plannerDate||new Date());
      var dd = window.getDayData(pl, key);
      if (!dd.tasks[i]) return;
      var task = dd.tasks[i];

      /* ★ پاپ‌آپ انتخاب روز */
      var old = document.getElementById('copyTaskPopup');
      if (old) old.remove();
      var el = document.createElement('div');
      el.id = 'copyTaskPopup';
      el.className = 'siraj-popup-overlay';

      /* ★ ساخت لیست ۷ روز آینده */
      var days = [];
      for (var d=1; d<=7; d++){
        var dt = new Date(window.plannerDate||new Date());
        dt.setDate(dt.getDate()+d);
        var dk = window.dateKey(dt);
        var dayName = window.getDayName(dt);
        var dateStr = dt.toLocaleDateString('fa-IR',{month:'short',day:'numeric'});
        days.push({key:dk, label:dayName+' — '+dateStr});
      }

      el.innerHTML = '<div class="siraj-popup">'
        +'<span class="siraj-popup-emoji">📋</span>'
        +'<div class="siraj-popup-title">کپی «'+esc(task.title.substring(0,30))+'» به:</div>'
        +'<div class="copy-days-list">'
        + days.map(function(d){
            return '<button class="copy-day-btn" onclick="window.__doCopyTask('+i+',\''+d.key+'\')">'+esc(d.label)+'</button>';
          }).join('')
        +'</div>'
        +'<button class="siraj-popup-btn secondary" onclick="document.getElementById(\'copyTaskPopup\').remove()">لغو</button>'
        +'</div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
    };

    window.__doCopyTask = function(i, targetKey){
      var pl = window.loadPlannerNew();
      var srcKey = window.dateKey(window.plannerDate||new Date());
      var src = window.getDayData(pl, srcKey);
      if (!src.tasks[i]) return;
      var task = src.tasks[i];
      /* ★ کپی به روز مقصد */
      var dst = window.getDayData(pl, targetKey);
      dst.tasks.push({
        id: 'tk_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
        title: task.title,
        time: task.time || '',
        priority: task.priority || 'med',
        done: false,
        createdAt: Date.now()
      });
      window.savePlanner(pl);
      var p = document.getElementById('copyTaskPopup');
      if (p) p.remove();
      if (window.toast) window.toast('✓ به روز مقصد کپی شد','success');
      refreshBody('left');
    };

    window.__saveTaskEdit = function(i, newTitle){
      newTitle = (newTitle||'').trim();
      if (!newTitle) return;
      var pl = window.loadPlannerNew();
      var key = window.dateKey(window.plannerDate||new Date());
      var dd = window.getDayData(pl, key);
      if (!dd.tasks[i]) return;
      dd.tasks[i].title = newTitle;
      window.savePlanner(pl);
      if (window.toast) window.toast('✓ ویرایش شد','success');
      refreshBody('left');
    };

    function buildWeekCell(day,hk,pl){
      var dd=window.getDayData(pl,day.key);
      var ht=(dd.tasks||[]).filter(function(tk){return tk.time&&tk.time.indexOf(hk+':00')===0;});
      var ft=ht[0];
      if(ft){
        var isDone=ft.done;
        return '<div class="week-cell-task'+(isDone?' done':'')+'">'
          +'<span class="wt-title">'+esc(ft.title)+'</span>'
          +'<div class="wt-actions">'
          +'<button type="button" class="wt-btn edit" onclick="event.stopPropagation();window.__wEditTask(\''+day.key+'\',\''+ft.id+'\')"><svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>'
          +'<button type="button" class="wt-btn tick'+(isDone?' on':'')+'" onclick="event.stopPropagation();window.__wTickTask(\''+day.key+'\',\''+ft.id+'\')"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></button>'
          +'<button type="button" class="wt-btn del" onclick="event.stopPropagation();window.__wDeleteTask(\''+day.key+'\',\''+ft.id+'\')"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>'
          +'</div></div>';
      }
      return '<div class="week-cell-edit" data-day="'+day.key+'" data-hour="'+hk+'">'
        +'<input type="text" class="wc-input" placeholder="+ افزودن..." onkeydown="if(event.key===\'Enter\'){event.preventDefault();window.__wQuickSave(this)}" oninput="window.__wInputChange(this)">'
        +'<div class="wc-btns">'
        +'<button type="button" class="wc-btn save" onclick="event.preventDefault();event.stopPropagation();window.__wQuickSave(this.closest(\'.week-cell-edit\').querySelector(\'.wc-input\'))">✓ ثبت</button>'
        +'<button type="button" class="wc-btn cancel" onclick="event.preventDefault();event.stopPropagation();window.__wQuickCancel(this)">✕ لغو</button>'
        +'</div></div>';
    }

    function weeklyContentHTML(){
      var pl=window.loadPlannerNew();
      var days=myWeekDays();
      var tk=window.dateKey(new Date());
      var hr='<tr><th class="hour-col">ساعت</th>'+days.map(function(day){
        var isT=day.key===tk;
        return '<th'+(isT?' style="background:var(--accent-soft);color:var(--accent)"':'')+'>'+esc(day.name)+'<div style="font-size:9.5px;opacity:.7;margin-top:2px">'+esc(day.date)+'</div></th>';
      }).join('')+'</tr>';
      var HOURS=[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23];
      var br=HOURS.map(function(h){
        var hk=String(h).padStart(2,'0');
        var cells=days.map(function(day){
          var isT=day.key===tk;
          var dd=window.getDayData(pl,day.key);
          var hasT=(dd.tasks||[]).some(function(x){return x.time&&x.time.indexOf(hk+':00')===0;});
          return '<td class="task-cell'+(isT?' today':'')+(hasT?' has-task':'')+'">'+buildWeekCell(day,hk,pl)+'</td>';
        }).join('');
        return '<tr><td class="hour-cell">'+toFa(hk)+':۰۰</td>'+cells+'</tr>';
      }).join('');
      var tt=0,dc=0;
      days.forEach(function(day){
        var dd=window.getDayData(pl,day.key);
        (dd.tasks||[]).forEach(function(x){tt++;if(x.done)dc++;});
      });
      var pct=tt?Math.round((dc/tt)*100):0;
      var sh='<div class="week-summary">'
        +'<div class="ws-box" data-stat="total"><div class="ws-num">'+toFa(tt)+'</div><div class="ws-lbl">کل کارها</div></div>'
        +'<div class="ws-box" data-stat="done"><div class="ws-num">'+toFa(dc)+'</div><div class="ws-lbl">انجام شده</div></div>'
        +'<div class="ws-box" data-stat="progress"><div class="ws-num">'+toFa(pct)+'%</div><div class="ws-lbl">پیشرفت</div></div>'
        +'</div>';
      var karnamehHTML = '';
      if(window.__SirajAdaptive && typeof window.__SirajAdaptive.getSkillProgress === 'function'){
        var sp = window.__SirajAdaptive.getSkillProgress();
        var sItems = [
          { k:'speaking', name:'مکالمه' },
          { k:'listening', name:'شنیدن' },
          { k:'reading', name:'خواندن' },
          { k:'writing', name:'نوشتن' },
          { k:'vocabulary', name:'واژگان' }
        ];
        karnamehHTML = '<div class="karnameh-card">'
          +'<div class="karnameh-head"><span>کارنامه ۵ مهارت توان</span><span class="karnameh-sub">گزارش پیشرفت فردی</span></div>'
          +'<div class="karnameh-bars">'
          +sItems.map(function(it){
            var val = Math.max(4, Math.min(100, sp[it.k]||10));
            return '<div class="kbar-item"><div class="kbar-top"><span>'+it.name+'</span><span>'+toFa(val)+'٪</span></div><div class="kbar-track"><div class="kbar-fill" style="width:'+val+'%"></div></div></div>';
          }).join('')
          +'</div></div>';
      }
      return '<div class="week-grid-wrap"><table class="week-table"><thead>'+hr+'</thead><tbody>'+br+'</tbody></table></div>'+sh+karnamehHTML;
    }
    function viewWeekly(){return heroWeekly()+'<div class="planner-body-content">'+weeklyContentHTML()+'</div>';}

    window.__wInputChange=function(inp){
      var w=inp.closest('.week-cell-edit');if(!w) return;
      var b=w.querySelector('.wc-btns');if(!b) return;
      if(inp.value.trim().length>0) b.classList.add('visible');else b.classList.remove('visible');
    };
    window.__wQuickCancel=function(btn){
      var w=btn.closest('.week-cell-edit');if(!w) return;
      var i=w.querySelector('.wc-input');if(i){i.value='';i.blur();}
      var b=w.querySelector('.wc-btns');if(b)b.classList.remove('visible');
    };
    window.__wQuickSave=function(inp){
      if(!inp) return;
      var v=(inp.value||'').trim();if(!v) return;
      var w=inp.closest('.week-cell-edit');if(!w) return;
      var dk=w.getAttribute('data-day'),hk=w.getAttribute('data-hour');
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dk);
      if(!dd.tasks) dd.tasks=[];
      dd.tasks.push({
        id:'tk_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
        title:v,time:hk+':00 تا '+(parseInt(hk)+1)+':00',
        priority:'med',done:false,createdAt:Date.now()
      });
      window.savePlanner(pl);
      var td=w.closest('td');
      if(td){
        var days=myWeekDays();
        var day=days.find(function(x){return x.key===dk;});
        if(day){td.classList.add('has-task');td.innerHTML=buildWeekCell(day,hk,pl);}
      }
      updateWeekStats();
    };
    function updateWeekStats(){
      var sw=document.querySelector('.week-summary');if(!sw) return;
      var pl=window.loadPlannerNew();
      var days=myWeekDays();
      var tt=0,dc=0;
      days.forEach(function(day){
        var dd=window.getDayData(pl,day.key);
        (dd.tasks||[]).forEach(function(x){tt++;if(x.done)dc++;});
      });
      var pct=tt?Math.round((dc/tt)*100):0;
      var nums=sw.querySelectorAll('.ws-num');
      if(nums.length>=3){nums[0].textContent=toFa(tt);nums[1].textContent=toFa(dc);nums[2].textContent=toFa(pct)+'%';}
    }
    function setupWeekSummaryClicks(){
      document.querySelectorAll('.week-summary .ws-box').forEach(function(box){
        box.onclick=function(){
          var s=box.getAttribute('data-stat');
          var cells;
          if(s==='total') cells=document.querySelectorAll('.week-cell-task');
          else if(s==='done') cells=document.querySelectorAll('.week-cell-task.done');
          else cells=document.querySelectorAll('.week-cell-task:not(.done)');
          if(!cells.length){if(window.toast) window.toast('چیزی برای نمایش نیست','info');return;}
          cells.forEach(function(c){
            c.classList.remove('highlight');
            void c.offsetWidth;
            c.classList.add('highlight');
            setTimeout(function(){c.classList.remove('highlight');},1700);
          });
          var first=cells[0];
          if(first&&first.scrollIntoView) first.scrollIntoView({behavior:'smooth',block:'center'});
        };
      });
    }
    window.__wTickTask=function(dk,ti){
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dk);
      var idx=(dd.tasks||[]).findIndex(function(x){return x.id===ti;});
      if(idx<0) return;
      var t=dd.tasks[idx];
      if(t.done){t.done=false;delete t.studiedMinutes;window.savePlanner(pl);refreshBody('left');return;}
      showTriple('✅','کار انجام شد!','چطور ثبت کنیم؟',
        {text:'همینطور ثبت',onClick:function(){t.done=true;window.savePlanner(pl);maybeCelebrate(dk);refreshBody('left');}},
        {text:'دقیقه بزن',onClick:function(){
          var m=prompt('چند دقیقه؟','25');
          if(m===null){refreshBody('left');return;}
          m=parseInt(m);if(isNaN(m)||m<1) m=25;
          t.done=true;t.studiedMinutes=m;
          window.savePlanner(pl);maybeCelebrate(dk);refreshBody('left');
        }},
        {text:'بریم مطالعه 🎯',onClick:function(){
          window.__studyTask=t.title;
          window.__studyTaskSourceId=t.id;
          window.__studyTaskSourceDay=dk;
          window.__openStudy();
        }}
      );
    };
    window.__wDeleteTask=function(dk,ti){
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dk);
      var idx=(dd.tasks||[]).findIndex(function(x){return x.id===ti;});
      if(idx<0) return;
      dd.tasks.splice(idx,1);
      window.savePlanner(pl);refreshBody('left');
    };
    window.__wEditTask=function(dk,ti){
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,dk);
      var idx=(dd.tasks||[]).findIndex(function(x){return x.id===ti;});
      if(idx<0) return;
      var c=dd.tasks[idx];
      var nt=prompt('عنوان جدید:',c.title);
      if(nt===null) return;
      nt=nt.trim();if(!nt) return;
      dd.tasks[idx].title=nt;
      window.savePlanner(pl);refreshBody('left');
    };

    function monthlyContentHTML(){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var year=d.getFullYear(),month=d.getMonth();
      var mk=year+'-'+String(month+1).padStart(2,'0');
      if(!pl.months[mk]) pl.months[mk]={goals:[]};
      var goals=pl.months[mk].goals||[];
      var fom=new Date(year,month,1);
      var dim=new Date(year,month+1,0).getDate();
      var so=(fom.getDay()+1)%7;
      var tk=window.dateKey(new Date());
      var sk=window.dateKey(d);
      var wd=['ش','ی','د','س','چ','پ','ج'];
      var cells=[];
      for(var i=0;i<so;i++) cells.push('<div class="cal-day empty"></div>');
      for(var dd=1;dd<=dim;dd++){
        var dt=new Date(year,month,dd);
        var k=window.dateKey(dt);
        var isT=k===tk,isS=k===sk,isF=dt.getDay()===5;
        var dData=window.getDayData(pl,k);
        var dC=(dData.tasks||[]).filter(function(x){return x.done;}).length;
        var total=(dData.tasks||[]).length;
        var rems=getDayReminders(k);
        var evt=getIranianEvent(k);
        var dc='';
        if(total>0){
          var r=dC/total;
          if(r>=1) dc='day-done'; else if(r>0) dc='day-partial'; else dc='day-pending';
        }
        if(isF) dc+=' friday';
        var ic='';
        if(rems.length) ic+='<span class="cal-day-icon icon-evt">'+SI_ICONS.bell+(rems.length>1?'<b>'+toFa(rems.length)+'</b>':'')+'</span>';
        if(evt) ic+='<span class="cal-day-icon icon-occ">'+SI_ICONS.star+'</span>';
        var si='';
        if(total>0){
          if(dC===total) si='<span class="cal-day-status st-done">✓</span>';
          else if(dC>0) si='<span class="cal-day-status st-partial">◐</span>';
          else si='<span class="cal-day-status st-pending">✗</span>';
        }
        cells.push('<div class="cal-day'+(isT?' today':'')+(isS?' selected':'')+(dc?' '+dc:'')+'" title="'+(evt||'')+'" onclick="window.__calDayClick('+dd+')">'
          +'<span class="cal-day-num">'+toFa(dd)+'</span>'+si
          +(ic?'<div class="cal-day-icons-row">'+ic+'</div>':'')
          +'</div>');
      }
      var gh='';
      if(goals.length===0) gh='<div class="mg-empty-compact"><span class="title-icon">'+SI_ICONS.target+'</span>هنوز هدفی نداری</div>';
      else gh='<div class="month-goals-list">'+goals.map(function(g,i){
        return '<div class="month-goal'+(g.done?' done':'')+'">'
          +'<label class="mg-check-wrap"><input type="checkbox" '+(g.done?'checked':'')+' onchange="window.__toggleMonthGoalLocal(\''+mk+'\','+i+',this)"><span class="mg-check"></span></label>'
          +'<span class="mg-text">'+esc(g.text)+'</span>'
          +'<button class="mg-del" onclick="window.__deleteMonthGoalLocal(\''+mk+'\','+i+')">✕</button>'
          +'</div>';
      }).join('')+'</div>';
      var dg=goals.filter(function(g){return g.done;}).length;
      return '<div class="monthly-layout">'
        +'<div class="monthly-side"><div class="month-goals compact">'
                +'<div class="month-goals-title"><span class="title-icon">'+SI_ICONS.target+'</span><span>اهداف این ماه</span>'+(goals.length>0?'<span class="mg-counter">'+toFa(dg)+'/'+toFa(goals.length)+'</span>':'')+'</div>'
        +gh
        +'<div class="month-goal-add compact"><input type="text" id="newGoalInput" placeholder="هدف جدید..." onkeydown="if(event.key===\'Enter\')addMonthGoal(\''+mk+'\')"><button onclick="addMonthGoal(\''+mk+'\')">+</button></div>'
        +'</div></div>'
        +'<div class="monthly-main">'
        +'<div class="cal-legend">'
        +'<span class="cl-item done"><svg class="cl-icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>کامل</span>'
        +'<span class="cl-item partial"><svg class="cl-icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 7v5l3.5 2"/></svg>نیمه</span>'
        +'<span class="cl-item pending"><svg class="cl-icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>انجام نشده</span>'
        +'<span class="cl-item evt"><svg class="cl-icon-svg" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/></svg>یادآور</span>'
        +'<span class="cl-item occ"><svg class="cl-icon-svg" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>مناسبت</span>'
        +'</div>'
        +'<div class="month-calendar">'
        +'<div class="cal-weekdays">'+wd.map(function(w){return '<div class="cal-weekday">'+w+'</div>';}).join('')+'</div>'
        +'<div class="cal-grid">'+cells.join('')+'</div>'
        +'</div></div></div>';
    }
    function viewMonthly(){return heroMonthly()+'<div class="planner-body-content">'+monthlyContentHTML()+'</div>';}

    window.__calDayClick=function(day){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
      var dd=window.getDayData(pl,k);
      var tasks=dd.tasks||[];
      var dC=tasks.filter(function(t){return t.done;}).length;
      var rems=getDayReminders(k);
      var ne=getIranianEvent(k);
      var tl=tasks.length?tasks.map(function(t){
        return '<div class="cal-popup-task'+(t.done?' done':'')+'">'+(t.done?'✓':'○')+' '+esc(t.title)+'</div>';
      }).join(''):'';
      var rl=rems.length?rems.map(function(r,i){
        return '<div class="cal-rem-item'+(r.done?' done':'')+'">'
          +'<label class="mg-check-wrap" style="width:18px;height:18px;min-width:18px"><input type="checkbox" '+(r.done?'checked':'')+' onchange="window.__toggleReminder(\''+k+'\','+i+',this)"><span class="mg-check" style="width:18px;height:18px;min-width:18px"></span></label>'
          +'<span class="cal-rem-text">'+esc(r.text)+(r.time?' <span class="cal-rem-time">🕐 '+esc(r.time)+'</span>':'')+'</span>'
          +'<button class="cal-rem-del" onclick="window.__delReminder(\''+k+'\','+i+')">✕</button>'
          +'</div>';
      }).join(''):'';
      var old=document.getElementById('calDayPopup');if(old) old.remove();
      var el=document.createElement('div');el.id='calDayPopup';el.className='siraj-popup-overlay';
       el.innerHTML='<div class="siraj-popup cal-popup-wide">'
        +'<div class="siraj-popup-title">'+SI_ICONS.calendar+' '+toFa(day)+' '+d.toLocaleDateString('fa-IR',{month:'long',year:'numeric'})+'</div>'
        +(ne?'<div class="cal-national-badge">🇮🇷 '+esc(ne)+'</div>':'')
        +'<div class="cal-popup-section">'
        +'<div class="cal-popup-label">'+SI_ICONS.target+' کارها</div>'
        +(tasks.length===0?'<div class="cal-popup-empty">کاری ثبت نشده</div>':'<div class="cal-popup-text">'+toFa(dC)+' از '+toFa(tasks.length)+' انجام شده</div>'+tl)
        +'</div>'
        +'<div class="cal-popup-section">'
        +'<div class="cal-popup-label">'+SI_ICONS.bell+' یادآورها</div>'
        +'<div class="cal-rem-list">'+(rl||'<div class="cal-popup-empty">یادآوری نداری</div>')+'</div>'
        +'<div class="cal-rem-add"><input type="text" id="newRemText" placeholder="یادآور جدید..." onkeydown="if(event.key===\'Enter\')window.__addReminder(\''+k+'\')"><input type="text" id="newRemTime" placeholder="ساعت" maxlength="5"><button onclick="window.__addReminder(\''+k+'\')">افزودن</button></div>'
        +'</div>'
        +'<div class="siraj-popup-actions">'
        +'<button class="siraj-popup-btn secondary" id="calPopupClose">بستن</button>'
        +'<button class="siraj-popup-btn" id="calPopupGo">برو به این روز</button>'
        +'</div></div>';
           document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var close=function(){el.classList.remove('open');setTimeout(function(){el.remove();},380);};
      el.querySelector('#calPopupClose').onclick=close;
      el.querySelector('#calPopupGo').onclick=function(){close();selectMonthDay(day);};
    };

    function selectMonthDay(day){
      window.plannerDate=new Date(window.plannerDate.getFullYear(),window.plannerDate.getMonth(),day);
      window.switchPlannerTab('daily');
    }
    window.__addReminder=function(key){
      var inp=document.getElementById('newRemText');
      var tInp=document.getElementById('newRemTime');
      if(!inp) return;
      var v=inp.value.trim();if(!v) return;
      var list=getDayReminders(key);
      list.push({text:v,time:(tInp?tInp.value.trim():''),done:false});
      setDayReminders(key,list);
      window.__calDayClick(parseInt(key.split('-')[2],10));
    };
    window.__toggleReminder=function(key,i,checkbox){
      var list=getDayReminders(key);
      if(!list[i]) return;
      list[i].done=!!checkbox.checked;
      setDayReminders(key,list);
    };
    window.__delReminder=function(key,i){
      var list=getDayReminders(key);
      list.splice(i,1);
      setDayReminders(key,list);
      window.__calDayClick(parseInt(key.split('-')[2],10));
    };

    function yearlyContentHTML(){
      var pl=window.loadPlannerNew();
      var d=new Date(window.plannerDate||new Date());
      var y=d.getFullYear();
      if(!pl.years) pl.years={};
      if(!pl.years[y]) pl.years[y]={goals:[]};
      var goals=pl.years[y].goals||[];
      var gh='';
      if(goals.length===0) gh='<div class="mg-empty-compact"><span class="title-icon">'+SI_ICONS.award+'</span>هنوز هدفی نداری</div>';
      else gh='<div class="month-goals-list">'+goals.map(function(g,i){
        return '<div class="month-goal'+(g.done?' done':'')+'">'
          +'<label class="mg-check-wrap"><input type="checkbox" '+(g.done?'checked':'')+' onchange="window.__toggleYearGoalLocal('+y+','+i+',this)"><span class="mg-check"></span></label>'
          +'<span class="mg-text">'+esc(g.text)+'</span>'
          +'<button class="mg-del" onclick="window.__deleteYearGoalLocal('+y+','+i+')">✕</button>'
          +'</div>';
      }).join('')+'</div>';
      var dg=goals.filter(function(g){return g.done;}).length;
      var months=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
      var cmi=-1;
      try{
        var fm=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{month:'numeric'}).format(new Date()));
        if(fm>=1&&fm<=12) cmi=fm-1;
      }catch(e){}
      var mc=months.map(function(mName,idx){
        var mk=y+'-'+String(idx+1).padStart(2,'0');
        var mg=(pl.months[mk]&&pl.months[mk].goals)||[];
        var md=mg.filter(function(g){return g.done;}).length;
        var pct=mg.length?Math.round((md/mg.length)*100):0;
        var isC=idx===cmi;
        return '<div class="year-month-card'+(isC?' current':'')+'" onclick="window.__goToMonth('+idx+')">'
          +'<div class="ymc-name">'+mName+'</div>'
          +'<div class="ymc-bar"><div class="ymc-fill" style="width:'+pct+'%"></div></div>'
          +'<div class="ymc-stat">'+toFa(md)+'/'+toFa(mg.length)+'</div>'
          +'</div>';
      }).join('');
      return '<div class="monthly-layout">'
        +'<div class="monthly-side"><div class="month-goals year-goals compact">'
        +'<div class="month-goals-title"><span class="title-icon">'+SI_ICONS.award+'</span><span>اهداف سالانه</span>'+(goals.length>0?'<span class="mg-counter">'+toFa(dg)+'/'+toFa(goals.length)+'</span>':'')+'</div>'
        +gh
        +'<div class="month-goal-add compact"><input type="text" id="newYearGoalInput" placeholder="هدف جدید..." onkeydown="if(event.key===\'Enter\')addYearGoal('+y+')"><button onclick="addYearGoal('+y+')">+</button></div>'
        +'</div></div>'
        +'<div class="monthly-main"><div class="year-overview">'
        +'<div class="year-overview-title"><span class="title-icon">'+SI_ICONS.chart+'</span>نگاه کلی به ماه‌ها</div>'
        +'<div class="year-months-grid">'+mc+'</div>'
        +'</div></div></div>';
    }
    function viewYearly(){return heroYearly()+'<div class="planner-body-content">'+yearlyContentHTML()+'</div>';}

    window.__goToMonth=function(mi){
      var base=new Date(window.plannerDate||new Date());
      var faYear=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric'}).format(base));
      var ref=new Date(faYear+621,2,15);
      for(var i=0;i<40;i++){
        try{
          var fY=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric'}).format(ref));
          var fM=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{month:'numeric'}).format(ref));
          var fD=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{day:'numeric'}).format(ref));
          if(fY===faYear&&fM===1&&fD===1) break;
        }catch(e){}
        ref.setDate(ref.getDate()+1);
      }
      for(var j=0;j<400;j++){
        try{
          var fY2=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric'}).format(ref));
          var fM2=parseInt(new Intl.DateTimeFormat('en-US-u-ca-persian',{month:'numeric'}).format(ref));
          if(fY2===faYear&&fM2===(mi+1)){window.plannerDate=new Date(ref);window.switchPlannerTab('monthly');return;}
        }catch(e){}
        ref.setDate(ref.getDate()+1);
      }
    };

    window.__toggleMonthGoalLocal=function(mk,i,cb){
      var pl=window.loadPlannerNew();
      if(!pl.months[mk]||!pl.months[mk].goals[i]) return;
      pl.months[mk].goals[i].done=!!cb.checked;
      window.savePlanner(pl);
      var p=cb.closest('.month-goal');if(p)p.classList.toggle('done',!!cb.checked);
      var t=document.querySelector('.month-goals-title .mg-counter');
      if(t){var gs=pl.months[mk].goals;t.textContent=toFa(gs.filter(function(g){return g.done;}).length)+'/'+toFa(gs.length);}
    };
    window.__deleteMonthGoalLocal=function(mk,i){
      var pl=window.loadPlannerNew();
      if(!pl.months[mk]||!pl.months[mk].goals) return;
      pl.months[mk].goals.splice(i,1);
      window.savePlanner(pl);refreshBody('left');
    };
    window.__toggleYearGoalLocal=function(y,i,cb){
      var pl=window.loadPlannerNew();
      if(!pl.years||!pl.years[y]||!pl.years[y].goals[i]) return;
      pl.years[y].goals[i].done=!!cb.checked;
      window.savePlanner(pl);
      var p=cb.closest('.month-goal');if(p)p.classList.toggle('done',!!cb.checked);
    };
    window.__deleteYearGoalLocal=function(y,i){
      var pl=window.loadPlannerNew();
      if(!pl.years||!pl.years[y]||!pl.years[y].goals) return;
      pl.years[y].goals.splice(i,1);
      window.savePlanner(pl);refreshBody('left');
    };
    window.addMonthGoal=function(mk){
      var inp=document.getElementById('newGoalInput');if(!inp) return;
      var v=inp.value.trim();if(!v) return;
      var pl=window.loadPlannerNew();
      if(!pl.months[mk]) pl.months[mk]={goals:[]};
      pl.months[mk].goals.push({text:v,done:false});
      window.savePlanner(pl);inp.value='';refreshBody('left');
    };
    window.addYearGoal=function(y){
      var inp=document.getElementById('newYearGoalInput');if(!inp) return;
      var v=inp.value.trim();if(!v) return;
      var pl=window.loadPlannerNew();
      if(!pl.years) pl.years={};
      if(!pl.years[y]) pl.years[y]={goals:[]};
      pl.years[y].goals.push({text:v,done:false});
      window.savePlanner(pl);inp.value='';refreshBody('left');
    };

        window.renderPanelForPlanner=function(){
      var p=getProfile();
      var te=document.getElementById('panelTitleText');
      var se=document.getElementById('panelSubText');
      if(te) te.textContent='برنامه';
      if(se) se.textContent=p.name?('سلام '+p.name+'، خوشومدی'):'سلام، خوشومدی';
      var tab=getTab();
      var tabs=[
        {id:'daily',label:'روزانه',icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'},
        {id:'weekly',label:'هفتگی',icon:'<path d="M3 21h18"/><path d="M5 21v-6M9 21v-10M13 21v-7M17 21v-13M21 21v-4"/>'},
        {id:'monthly',label:'ماهانه',icon:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'},
        {id:'yearly',label:'سالانه',icon:'<path d="M3 20h18"/><path d="m7 20 5-14 5 14"/>'}
      ];
      var th='<div class="panel-planner-tabs">'+tabs.map(function(t){
        return '<button class="panel-planner-tab'+(t.id===tab?' active':'')+'" onclick="window.switchPlannerTab(\''+t.id+'\')"><svg viewBox="0 0 24 24">'+t.icon+'</svg><span>'+t.label+'</span></button>';
      }).join('')+'</div>';

      var learned=getAllLearned();
      var practice=getAllPractice();
      var lc=learned.length,pc=practice.length;

      var pc2=document.getElementById('panelContent');if(!pc2) return;
      pc2.innerHTML=th
        +'<button onclick="window.__openStudy()" class="panel-study-btn" style="margin-top:14px">'
        +'<span class="panel-btn-icon">'+SI_ICONS.lamp+'</span>'
        +'<div style="text-align:right;flex:1"><div>حالت مطالعه</div><div style="font-size:11px;opacity:.85;font-weight:600;margin-top:3px">با تایمر و تمرکز</div></div>'
        +'</button>'
        +'<button onclick="window.__openLibrary(true)" class="panel-library-btn">'
        +'<span class="panel-btn-icon">'+SI_ICONS.library+'</span>'
        +'<div style="text-align:right;flex:1"><div>کتابخانه یادگیری</div><div style="font-size:11px;opacity:.85;font-weight:600;margin-top:3px">یادگرفته‌ها و تمرین‌ها'+(lc+pc>0?' · '+toFa(lc+pc)+' آیتم':'')+'</div></div>'
        +'</button>'
        +'<div class="panel-card guide-card">'
        +'<div class="card-title"><span class="title-icon">'+SI_ICONS.bookOpen+'</span>راهنما</div>'
        +'<div class="guide-list">'
        +'<div class="guide-item"><span class="guide-icon">'+SI_ICONS.sparkle+'</span>روی حالت مطالعه بزن</div>'
        +'<div class="guide-item"><span class="guide-icon">'+SI_ICONS.books+'</span>یه کار انتخاب کن</div>'
        +'<div class="guide-item"><span class="guide-icon">'+SI_ICONS.clock+'</span>زمان تنظیم کن</div>'
        +'<div class="guide-item"><span class="guide-icon">'+SI_ICONS.graduation+'</span>کتابخانه یادگیری رو ببین</div>'
        +'</div></div>';
    };
    var currentAudio = null;
    var masterVolume = 0.4;
    var _studyAmbient = { ctx: null, master: null, nodes: [], timers: [], soundType: '' };

    function _createNoiseBuffer(ctx, durationSec, brown) {
      var len = Math.floor(ctx.sampleRate * durationSec);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      var lastOut = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        if (brown) {
          lastOut = (lastOut + 0.025 * w) / 1.025;
          data[i] = lastOut * 3.1;
        } else {
          data[i] = w * 0.42;
        }
      }
      // Seamless crossfade loop ends
      var fade = Math.min(2400, Math.floor(len * 0.08));
      for (var k = 0; k < fade; k++) {
        var g = k / fade;
        data[k] = data[k] * g + data[len - fade + k] * (1 - g);
      }
      return buf;
    }

    function stopAudio(){
      if(currentAudio){
        try{ currentAudio.pause(); currentAudio.currentTime = 0; }catch(e){}
        currentAudio = null;
      }
      if(_studyAmbient.timers.length){
        _studyAmbient.timers.forEach(function(id){ try{ clearInterval(id); }catch(e){} });
        _studyAmbient.timers = [];
      }
      if(_studyAmbient.nodes.length){
        _studyAmbient.nodes.forEach(function(n){
          try{ if(typeof n.stop==='function') n.stop(); }catch(e){}
          try{ if(typeof n.disconnect==='function') n.disconnect(); }catch(e){}
        });
        _studyAmbient.nodes = [];
      }
      if(_studyAmbient.master && _studyAmbient.ctx){
        try{ _studyAmbient.master.disconnect(); }catch(e){}
        _studyAmbient.master = null;
      }
      _studyAmbient.soundType = '';
    }

    function playSound(t){
      stopAudio();
      if(!t) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if(!AC){
        var u = SOUND_FILES[t]; if(!u) return;
        var a = new Audio(u); a.loop=true; a.volume=masterVolume;
        a.play().catch(function(err){console.warn('[Sound]',err.message);});
        currentAudio = a;
        return;
      }
      try{
        var ctx = _studyAmbient.ctx;
        if(!ctx || ctx.state === 'closed'){
          ctx = new AC();
          _studyAmbient.ctx = ctx;
        }
        if(ctx.state === 'suspended') ctx.resume().catch(function(){});
        var master = ctx.createGain();
        master.gain.setValueAtTime(0.001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(Math.max(0.015, masterVolume * 0.65), ctx.currentTime + 0.45);
        master.connect(ctx.destination);
        _studyAmbient.master = master;
        _studyAmbient.soundType = t;

        var startLoopNoise = function(bufSec, brown){
          var src = ctx.createBufferSource();
          src.buffer = _createNoiseBuffer(ctx, bufSec, brown);
          src.loop = true;
          _studyAmbient.nodes.push(src);
          return src;
        };

        if(t === 'nature'){
          var ocean = startLoopNoise(5, true);
          var lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=420; lp.Q.value=0.7;
          var swellGain = ctx.createGain(); swellGain.gain.value = 0.55;
          var lfo = ctx.createOscillator(); lfo.type='sine'; lfo.frequency.value=0.11;
          var lfoDepth = ctx.createGain(); lfoDepth.gain.value = 260;
          var lfoAmp = ctx.createGain(); lfoAmp.gain.value = 0.28;
          lfo.connect(lfoDepth); lfoDepth.connect(lp.frequency);
          lfo.connect(lfoAmp); lfoAmp.connect(swellGain.gain);
          ocean.connect(lp); lp.connect(swellGain); swellGain.connect(master);
          ocean.start(); lfo.start();
          _studyAmbient.nodes.push(lp, swellGain, lfo, lfoDepth, lfoAmp);
        } else if(t === 'forest'){
          var breeze = startLoopNoise(4, true);
          var bp = ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=620; bp.Q.value=1.1;
          var bg = ctx.createGain(); bg.gain.value=0.38;
          breeze.connect(bp); bp.connect(bg); bg.connect(master);
          breeze.start();
          _studyAmbient.nodes.push(bp, bg);
          var notes = [523.25, 587.33, 659.25, 783.99, 880];
          var timerId = setInterval(function(){
            if(_studyAmbient.soundType !== 'forest' || !_studyAmbient.master) return;
            try{
              var o = ctx.createOscillator(), g = ctx.createGain();
              o.type='sine';
              o.frequency.value = notes[Math.floor(Math.random()*notes.length)];
              var now = ctx.currentTime;
              g.gain.setValueAtTime(0.0001, now);
              g.gain.linearRampToValueAtTime(0.055, now + 0.12);
              g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
              o.connect(g); g.connect(_studyAmbient.master);
              o.start(now); o.stop(now + 1.45);
            }catch(_){}
          }, 3400);
          _studyAmbient.timers.push(timerId);
        } else if(t === 'hall'){
          var room = startLoopNoise(5, true);
          var rlp = ctx.createBiquadFilter(); rlp.type='lowpass'; rlp.frequency.value=230;
          var rg = ctx.createGain(); rg.gain.value=0.22;
          room.connect(rlp); rlp.connect(rg); rg.connect(master);
          room.start();
          _studyAmbient.nodes.push(rlp, rg);
          [110, 164.81, 220].forEach(function(freq, idx){
            var osc = ctx.createOscillator(), og = ctx.createGain();
            osc.type='sine'; osc.frequency.value = freq;
            og.gain.value = idx === 0 ? 0.08 : 0.045;
            osc.connect(og); og.connect(master); osc.start();
            _studyAmbient.nodes.push(osc, og);
          });
        } else if(t === 'rain'){
          var shower = startLoopNoise(4, false);
          var hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=380;
          var lpR = ctx.createBiquadFilter(); lpR.type='lowpass'; lpR.frequency.value=1950;
          var rg2 = ctx.createGain(); rg2.gain.value=0.45;
          shower.connect(hp); hp.connect(lpR); lpR.connect(rg2); rg2.connect(master);
          shower.start();
          _studyAmbient.nodes.push(hp, lpR, rg2);
        }
      }catch(err){ console.warn('[StudySound]', err); }
    }

    function setMasterVolume(v){
      masterVolume = Math.max(0, Math.min(1, v));
      if(currentAudio) currentAudio.volume = masterVolume;
      if(_studyAmbient.master && _studyAmbient.ctx && !studyPaused){
        try{ _studyAmbient.master.gain.setTargetAtTime(Math.max(0.0001, masterVolume * 0.65), _studyAmbient.ctx.currentTime, 0.04); }catch(e){}
      }
    }
    window.__playStudySound = playSound;
    window.__stopStudySound = stopAudio;
    window.__getStudyAudioState = function(){
      return {
        soundType: _studyAmbient.soundType,
        ctxState: _studyAmbient.ctx ? _studyAmbient.ctx.state : 'idle',
        nodeCount: _studyAmbient.nodes.length
      };
    };

    function loadStudyChat(){try{return JSON.parse(sessionStorage.getItem(STUDY_CHAT_KEY)||'[]');}catch(e){return[];}}
    function saveStudyChat(){try{sessionStorage.setItem(STUDY_CHAT_KEY,JSON.stringify(studyChatHistory));}catch(e){}}
    function clearStudyChat(){studyChatHistory=[];try{sessionStorage.removeItem(STUDY_CHAT_KEY);}catch(e){}}
    var studyChatHistory=loadStudyChat();
    var studyTimer=null,studySeconds=0,studyRunning=false,studyPaused=false,studyTotalMinutes=0;

    function buildStudyOverlay(){
      var old=document.getElementById('studyOverlay');if(old) old.remove();
      var pl=window.loadPlannerNew();
      var tk=window.dateKey(new Date());
      var ddT=window.getDayData(pl,tk);
      var aTasks=(ddT.tasks||[]).filter(function(x){return !x.done;}).map(function(x){return {id:x.id,title:x.title,dayKey:tk};});
      var hT=aTasks.length>0;
      var tf=hT
        ? '<div class="siraj-select" id="studyTaskSelect" style="width:100%"><div class="siraj-select-trigger" style="width:100%"><span class="siraj-select-value">'+(window.__studyTask?esc(window.__studyTask):'— یک کار از امروز (اختیاری) —')+'</span><svg class="siraj-select-arrow" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></div><div class="siraj-select-panel" style="width:100%;min-width:100%">'+aTasks.map(function(x){
            return '<div class="siraj-select-item" data-value="'+esc(x.title)+'" data-id="'+esc(x.id)+'" data-day="'+esc(x.dayKey)+'"><span>'+esc(x.title)+'</span></div>';
          }).join('')+'</div></div>'
        : '<div class="study-empty-box">📝 کاری برای امروز نداری</div>';

      var el=document.createElement('div');
      el.id='studyOverlay';el.className='study-overlay';
      el.innerHTML=
        '<div id="studySetup" class="study-setup study-setup-card">'
        +'<div class="study-setup-head">'
          +'<div class="study-icon"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3A7 7 0 0 0 12 2z"/><path d="M9 22h6"/></svg></div>'
          +'<div class="study-title">اتاق مطالعه سراج</div>'
          +'<div class="study-setup-sub">فضای متمرکز برای مطالعه بدون حواس‌پرتی</div>'
        +'</div>'
        +tf
        +'<div class="stp-wrap" id="studyTimePicker"><div class="stp-hint">↑ بکش بالا / ↓ پایین</div><span class="stp-num" id="studyTimeNum">۰۰:۲۵</span></div>'
        +'<div class="study-time-presets" id="studyTimePresets">'
          +'<button type="button" class="stp-preset" data-min="15">۱۵ دقیقه</button>'
          +'<button type="button" class="stp-preset active" data-min="25">۲۵ دقیقه</button>'
          +'<button type="button" class="stp-preset" data-min="45">۴۵ دقیقه</button>'
          +'<button type="button" class="stp-preset" data-min="60">۶۰ دقیقه</button>'
        +'</div>'
        +'<div class="study-music-section"><div class="study-music-title"><svg viewBox="0 0 24 24" class="study-h-ico"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span>صدای محیطی آرامش‌بخش</span></div>'
        +'<div class="study-sound-grid">'
        +'<button type="button" class="study-sound-btn" data-sound="nature"><span class="ss-icon"><svg viewBox="0 0 24 24"><path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 5 0"/><path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 5 0"/></svg></span><span>موج دریا</span></button>'
        +'<button type="button" class="study-sound-btn" data-sound="forest"><span class="ss-icon"><svg viewBox="0 0 24 24"><path d="M12 3 5 12h4l-3 6h12l-3-6h4z"/><path d="M12 18v3"/></svg></span><span>جنگل</span></button>'
        +'<button type="button" class="study-sound-btn" data-sound="hall"><span class="ss-icon"><svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></span><span>سکوت گرم</span></button>'
        +'<button type="button" class="study-sound-btn" data-sound="rain"><span class="ss-icon"><svg viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v2m4-4v2m4-2v2"/></svg></span><span>بارش</span></button>'
        +'<button type="button" class="study-sound-btn off-btn on" data-sound=""><span class="ss-icon"><svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg></span><span>خاموش</span></button>'
        +'</div>'
        +'<div class="study-volume-row"><input type="range" min="0" max="100" value="40" id="studyVolume" style="--vp:40%"></div>'
        +'</div>'
        +'<div class="study-actions">'
        +'<div class="study-actions-row bottom">'
        +'<button type="button" class="study-btn" id="studyStartBtn">شروع مطالعه</button>'
        +'<button type="button" class="study-btn secondary" id="studyCancelBtn">انصراف</button>'
        +'</div></div></div>'
        +'<div id="studyRunning" class="study-setup" style="display:none">'
        +'<div class="study-icon"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3A7 7 0 0 0 12 2z"/><path d="M9 22h6"/></svg></div>'
        +'<div class="study-mode-badge"><svg viewBox="0 0 24 24" class="study-h-ico"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg><span>در حال تمرکز</span></div>'
        +'<div class="study-timer" id="studyTimer"><span class="study-digit" data-k="m1">۰</span><span class="study-digit" data-k="m2">۰</span><span class="study-colon">:</span><span class="study-digit" data-k="s1">۰</span><span class="study-digit" data-k="s2">۰</span></div>'
        +'<div class="study-task" id="studyTaskName">—</div>'
        +'<div class="study-sub" id="studyRunningSub">تا اتمام تایمر متمرکز بمان</div>'
        +'<div class="study-actions">'
        +'<div class="study-actions-row top">'
        +'<button class="study-btn" id="studyToolsBtn"><svg viewBox="0 0 24 24" class="study-btn-ico"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><span>ابزارک</span></button>'
        +'<button class="study-btn" id="studyChatBtn"><svg viewBox="0 0 24 24" class="study-btn-ico"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg><span>هوشواره سراج</span></button>'
        +'<button class="study-btn" id="studySearchBtn"><svg viewBox="0 0 24 24" class="study-btn-ico"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>جستجوی گوگل</span></button>'
        +'<button class="study-btn" id="studyLibraryBtn"><svg viewBox="0 0 24 24" class="study-btn-ico"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span>کتابخانه</span></button>'
        +'</div>'
        +'<div class="study-actions-row bottom">'
        +'<button class="study-btn pause-mode" id="studyPauseBtn"><span id="studyPauseLabel">توقف</span></button>'
        +'<button class="study-btn finish-mode" id="studyFinishBtn">پایان و ثبت</button>'
        +'</div>'
        +'</div></div>';
      document.body.appendChild(el);

      var picker=el.querySelector('#studyTimePicker');
      var numEl=el.querySelector('#studyTimeNum');
      var pv=25,dSY=0,dSV=25,dg=false;
      try{if(typeof settings!=='undefined' && settings.studyDefaultMinutes){pv = parseInt(settings.studyDefaultMinutes) || 25;}}catch(e){}
      function setPV(v){
        pv=Math.max(1,Math.min(180,Math.round(v)));
        numEl.textContent=formatTimer(pv);
        el.querySelectorAll('#studyTimePresets .stp-preset').forEach(function(pb){
          pb.classList.toggle('active', parseInt(pb.getAttribute('data-min'),10)===pv);
        });
      }
      setPV(pv);
      el.querySelectorAll('#studyTimePresets .stp-preset').forEach(function(pb){
        pb.onclick=function(){ setPV(parseInt(pb.getAttribute('data-min'),10)||25); };
      });
      function pd(e){dg=true;dSY=(e.touches?e.touches[0].clientY:e.clientY);dSV=pv;picker.classList.add('dragging');e.preventDefault();}
      function pm(e){if(!dg) return;var y=(e.touches?e.touches[0].clientY:e.clientY);setPV(dSV+Math.round((dSY-y)/6));}
      function pu(){if(!dg) return;dg=false;picker.classList.remove('dragging');}
      picker.addEventListener('mousedown',pd);
      picker.addEventListener('touchstart',pd,{passive:false});
      document.addEventListener('mousemove',pm);
      document.addEventListener('mouseup',pu);
      document.addEventListener('touchmove',pm,{passive:false});
      document.addEventListener('touchend',pu);
      _studyDragHandlers={move:pm,up:pu};
      window.__studyMinutesGetter=function(){return pv;};

      el.querySelectorAll('.study-sound-btn').forEach(function(b){
        b.onclick=function(){
          var s=b.getAttribute('data-sound');
          el.querySelectorAll('.study-sound-btn').forEach(function(x){x.classList.remove('on');});
          if(!s){stopAudio();b.classList.add('on');return;}
          b.classList.add('on');playSound(s);
        };
      });
      var vol=el.querySelector('#studyVolume');
      if(vol){vol.oninput=function(){var pct=this.value;this.style.setProperty('--vp',pct+'%');setMasterVolume(pct/100);};}
      var tSel=el.querySelector('#studyTaskSelect');
      if(tSel){
        var tr=tSel.querySelector('.siraj-select-trigger');
        tr.onclick=function(e){
          e.stopPropagation();
          var w=tSel.classList.contains('open');
          document.querySelectorAll('.siraj-select.open').forEach(function(s){s.classList.remove('open');});
          if(!w) tSel.classList.add('open');
        };
        tSel.querySelectorAll('.siraj-select-item').forEach(function(it){
          it.onclick=function(e){
            e.stopPropagation();
            var v=it.getAttribute('data-value'),id=it.getAttribute('data-id'),dk=it.getAttribute('data-day');
            window.__studyTask=v;window.__studyTaskSourceId=id||null;window.__studyTaskSourceDay=dk||null;
            tSel.querySelector('.siraj-select-value').textContent=v;
            tSel.classList.remove('open');
          };
        });
      }
      el.querySelector('#studyStartBtn').onclick=startStudy;
            el.querySelector('#studyCancelBtn').onclick=function(e){
        if(e){ e.preventDefault(); e.stopPropagation(); }
        try{ stopAudio(); }catch(err){}
        try{ unlockSite(); }catch(err){}
        closeStudy();
      };
      el.querySelector('#studyChatBtn').onclick=function(){ toggleStudyChat('ai'); };
      el.querySelector('#studySearchBtn').onclick=function(){ toggleStudyChat('search'); };
      el.querySelector('#studyToolsBtn').onclick=toggleStudyTools;
      el.querySelector('#studyLibraryBtn').onclick=toggleStudyLibrary;
      el.querySelector('#studyPauseBtn').onclick=toggleStudyPause;
      el.querySelector('#studyFinishBtn').onclick=finishAndRecord;
    }

    function startStudy(){
      var o=document.getElementById('studyOverlay');if(!o) return;
      var t=window.__studyTask||'';
      var m=window.__studyMinutesGetter?window.__studyMinutesGetter():25;
      if(!m||m<1) m=25;
      if(m>180) m=180;
      studySeconds=m*60;studyTotalMinutes=m;
      studyRunning=true;studyPaused=false;

      var setup=o.querySelector('#studySetup');
      var running=o.querySelector('#studyRunning');

      setup.style.transition='opacity .28s ease, transform .32s ease';
      setup.style.opacity='0';
      setup.style.transform='scale(.94)';

      setTimeout(function(){
        setup.style.display='none';
        setup.style.opacity='';
        setup.style.transform='';
        setup.style.transition='';

        running.style.display='flex';
        running.style.opacity='0';
        running.style.transform='translateY(20px) scale(.94)';
        running.style.transition='none';
        void running.offsetWidth;
        running.style.transition='opacity .5s cubic-bezier(.22,1,.36,1), transform .55s cubic-bezier(.34,1.4,.64,1)';
        running.style.opacity='1';
        running.style.transform='translateY(0) scale(1)';

        setTimeout(function(){
          running.style.transition='';
          running.style.opacity='';
          running.style.transform='';
        },600);
      }, 300);

      o.querySelector('#studyTaskName').textContent=t||'مطالعه آزاد';
      o.classList.remove('paused');
      updateStudyTimer(true);
      startStudyTimer();
      lockSite();
    }
    function elapsedMinutes(){return Math.max(1,studyTotalMinutes-Math.floor(studySeconds/60));}
    function markSourceTaskDone(){
      if(!window.__studyTaskSourceId||!window.__studyTaskSourceDay) return;
      var pl=window.loadPlannerNew();
      var dd=window.getDayData(pl,window.__studyTaskSourceDay);
      var idx=(dd.tasks||[]).findIndex(function(x){return x.id===window.__studyTaskSourceId;});
      if(idx>=0){dd.tasks[idx].done=true;dd.tasks[idx].studiedMinutes=elapsedMinutes();window.savePlanner(pl);}
    }
    function startStudyTimer(){
      if(studyTimer) clearInterval(studyTimer);
      studyTimer=setInterval(function(){
        if(studyPaused) return;
        studySeconds--;
        updateStudyTimer(false);
        if(studySeconds<=0){
          clearInterval(studyTimer);studyTimer=null;studyRunning=false;
          stopAudio();
          try{
            var ac=new (window.AudioContext||window.webkitAudioContext)();
            var o=ac.createOscillator(),g=ac.createGain();
            o.type='sine';o.frequency.value=880;
            g.gain.setValueAtTime(0,ac.currentTime);
            g.gain.linearRampToValueAtTime(0.2,ac.currentTime+0.05);
            g.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+0.8);
            o.connect(g);g.connect(ac.destination);
            o.start();o.stop(ac.currentTime+0.85);
            setTimeout(function(){try{ac.close();}catch(e){}},1200);
          }catch(e){}
          showPopup('🎉','عالی بود!','زمان مطالعه تموم شد.');
        }
      },1000);
    }
    function toggleStudyPause(){
      var o=document.getElementById('studyOverlay');if(!o) return;
      var b=o.querySelector('#studyPauseBtn');
      var l=o.querySelector('#studyPauseLabel');
      var s=o.querySelector('#studyRunningSub');
      if(b) b.classList.add('switching');
      setTimeout(function(){
        studyPaused=!studyPaused;
        if(studyPaused){
          o.classList.add('paused');
          if(b){b.classList.remove('pause-mode');b.classList.add('resume-mode');}
          if(l) l.textContent='ادامه';
          if(currentAudio) currentAudio.volume=0;
          if(_studyAmbient.master && _studyAmbient.ctx){ try{ _studyAmbient.master.gain.setTargetAtTime(0.0001,_studyAmbient.ctx.currentTime,0.04); }catch(e){} }
          if(s) s.textContent='متوقف شده';
        } else {
          o.classList.remove('paused');
          if(b){b.classList.remove('resume-mode');b.classList.add('pause-mode');}
          if(l) l.textContent='توقف';
          var vol=o.querySelector('#studyVolume');
          var v=vol?(parseInt(vol.value)/100):0.4;
          if(currentAudio) currentAudio.volume=v;
          if(_studyAmbient.master && _studyAmbient.ctx){ try{ _studyAmbient.master.gain.setTargetAtTime(Math.max(0.0001,v*0.65),_studyAmbient.ctx.currentTime,0.04); }catch(e){} }
          if(s) s.textContent='تا اتمام تایمر متمرکز بمان';
        }
        setTimeout(function(){if(b) b.classList.remove('switching');},240);
      },140);
    }
    function setDigit(k,v,a){
      var el=document.querySelector('.study-digit[data-k="'+k+'"]');if(!el) return;
      var f=toFa(v);if(el.textContent===f) return;
      if(a){el.classList.remove('roll');void el.offsetWidth;el.classList.add('roll');}
      el.textContent=f;
    }
    function updateStudyTimer(i){
      if(studySeconds<0) studySeconds=0;
      var m=Math.floor(studySeconds/60),s=studySeconds%60;
      var mS=(m<10?'0':'')+m;var sS=(s<10?'0':'')+s;
      var a=!i;
      setDigit('m1',mS[0],a);setDigit('m2',mS[1],a);
      setDigit('s1',sS[0],a);setDigit('s2',sS[1],a);
    }
    function finishAndRecord(){
      var strictMode = true;
      try{ if(typeof settings!=='undefined' && settings.studyStrictMode===false) strictMode=false; }catch(e){}
      if(strictMode && studyRunning && studySeconds>10){showEarlyExitPopup();return;}
      doFinishRecord();
    }
        function doFinishRecord(){
      /* ★ اول state رو پاک کن، بعد پاپ‌آپ نشون بده */
      studyRunning=false;
      studyPaused=false;
      if(studyTimer){ clearInterval(studyTimer); studyTimer=null; }
      var m=elapsedMinutes();
      var sd=window.__studyTaskSourceDay;
      var st=window.__studyTask;
      try{ markSourceTaskDone(); }catch(e){}
      /* ★ اول overlay رو ببند، بعد پاپ‌آپ */
      try{ clearStudyChat(); }catch(e){}
      try{ stopAudio(); }catch(e){}
      try{ unlockSite(); }catch(e){}
      closeStudy();
      /* ★ پاپ‌آپ موفقیت بعد از بستن overlay */
      setTimeout(function(){
        if(st) showPopup('🏆','جلسه تموم شد!','«'+st+'» با '+formatMinutes(m)+' ثبت شد.');
        else showPopup('✨','خوب بود!',formatMinutes(m)+' ثبت شد.');
      }, 200);
      window.__studyTask='';window.__studyTaskSourceId=null;window.__studyTaskSourceDay=null;
      if(sd) setTimeout(function(){maybeCelebrate(sd);},800);
    }
    function showEarlyExitPopup(){
      var old=document.getElementById('earlyExitPopup');if(old) old.remove();
      var el=document.createElement('div');el.id='earlyExitPopup';el.className='siraj-popup-overlay';
      el.innerHTML='<div class="siraj-popup">'
        +'<span class="siraj-popup-emoji">⚠️</span>'
        +'<div class="siraj-popup-title">هنوز تایمر تموم نشده!</div>'
        +'<div class="siraj-popup-text">مطمئنی می‌خوای الان خارج شی؟ هنوز '+formatMinutes(Math.floor(studySeconds/60))+' مونده 💪</div>'
        +'<div class="siraj-popup-actions">'
        +'<button class="siraj-popup-btn secondary" id="earlyStay">✋ نه، ادامه می‌دم</button>'
        +'<button class="siraj-popup-btn" id="earlyLeave" style="background:linear-gradient(135deg,#EF4444,#DC2626)">بله، خارج می‌شم</button>'
        +'</div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      var close=function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#earlyStay').onclick=function(){close();if(window.toast) window.toast('ادامه بده! 💪','success');};
      el.querySelector('#earlyLeave').onclick=function(){close();showExitReasonPopup();};
      el.addEventListener('click',function(e){if(e.target===el) close();});
    }
    function showExitReasonPopup(){
      var old=document.getElementById('exitReasonPopup');if(old) old.remove();
      var el=document.createElement('div');el.id='exitReasonPopup';el.className='exit-reason-overlay';
      el.innerHTML='<div class="exit-reason-box">'
        +'<div class="exit-reason-ico"><svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>'
        +'<div class="exit-reason-title">دلیل خروجت رو بنویس</div>'
        +'<div class="exit-reason-text">اگه دلیلت واقعی باشه می‌تونی خارج شی، اما حواست به هدف مطالعت باشه.</div>'
        +'<div class="exit-reason-warning" dir="rtl"><svg viewBox="0 0 24 24" class="erw-ico"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>حواست باشه دلیل الکی نیاری — من از لحن پیامت می‌فهمم!</span></div>'
        +'<textarea class="exit-reason-input" id="exitReasonText" placeholder="علت خروج خود را واضح بنویس..."></textarea>'
        +'<div class="exit-reason-error" id="exitReasonError"></div>'
        +'<div class="exit-reason-actions">'
        +'<button class="btn-continue" id="exitReasonCancel">ادامه می‌دم</button>'
        +'<button class="btn-exit btn-exit-red" id="exitReasonSubmit">بررسی دلیل</button>'
        +'</div></div>';
      document.body.appendChild(el);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('open'); });
      });
      setTimeout(function(){var t=document.getElementById('exitReasonText');if(t) t.focus();},300);
      var errEl=el.querySelector('#exitReasonError');
      var closeReasonPopup=function(){
        if(el.dataset.closing==='1') return;
        el.dataset.closing='1';
        el.classList.add('closing');
        el.classList.remove('open');
        setTimeout(function(){ if(el.parentNode) el.remove(); }, 380);
      };
      el.querySelector('#exitReasonCancel').onclick=closeReasonPopup;
      el.querySelector('#exitReasonSubmit').onclick=async function(){
        var reason=(document.getElementById('exitReasonText')||{}).value||'';
        reason=reason.trim();
        if(!reason){errEl.textContent='دلیل خروج رو بنویس';return;}
        if(reason.length<8){errEl.textContent='دلیل خروج خیلی کوتاهه — واضح‌تر بنویس';return;}
        var box=el.querySelector('.exit-reason-box');
        box.innerHTML='<div class="exit-reason-checking"><div class="spinner"></div><span>حواسم بهت هست پسر خوب 👁️👁️🫵 دلیلت غیرموجه باشه تنبیه میشی</span></div>';
        var result=await checkReasonWithAI(reason);
        if(result.valid){
          box.innerHTML='<span class="exit-reason-emoji">✅</span>'
            +'<div class="exit-reason-title">دلیلت موجه بود</div>'
            +'<div class="exit-reason-text">باشه، می‌تونی خارج شی. موفق باشی 🌱</div>'
            +'<div class="exit-reason-actions"><button class="btn-continue" id="finalExitBtn">خروج</button></div>';
          box.querySelector('#finalExitBtn').onclick=function(){closeReasonPopup();doFinishRecord();};
        } else {
          box.innerHTML='<span class="exit-reason-emoji">❌</span>'
            +'<div class="exit-reason-title">دلیلت موجه نیست</div>'
            +'<div class="exit-reason-text">اگه واقعاً مجبوری بری، یه راه دیگه هست...</div>'
            +'<div class="punishment-box">'
            +'<span class="pb-title">🎯 تنبیه خروج زودهنگام</span>'
            +'فردا باید <b>دو برابر</b> امروز مطالعه کنی!'
            +'</div>'
            +'<div class="exit-reason-actions">'
            +'<button class="btn-continue secondary" id="stayBtn">✋ نه، ادامه می‌دم</button>'
            +'<button class="btn-exit" id="acceptPunish">قبول می‌کنم و خارج می‌شم</button>'
            +'</div>';
          box.querySelector('#stayBtn').onclick=closeReasonPopup;
          box.querySelector('#acceptPunish').onclick=function(){
            try{
              var baseDate = window.plannerDate || new Date();
              var tomorrow = new Date(baseDate);
              tomorrow.setHours(12,0,0,0);
              tomorrow.setDate(tomorrow.getDate()+1);
              var tk = window.dateKey(tomorrow);
              var pl=window.loadPlannerNew();
              var dd=window.getDayData(pl,tk);
              if(!dd.tasks) dd.tasks=[];
              dd.tasks.push({
                id:'punish_'+Date.now(),
                title:'مطالعه دو برابر (به خاطر خروج زودهنگام از حالت مطالعه)',
                time:'', priority:'high', done:false, isPunishment:true, createdAt:Date.now()
              });
              window.savePlanner(pl);
              if(window.toast) window.toast('یادآور برای فردا ثبت شد ⚖️','info');
            }catch(e){}
            closeReasonPopup();doFinishRecord();
          };
        }
      };
    }
               async function checkReasonWithAI(reason){
      try{
        var prompt = 'کاربر توی حالت مطالعه بود و قبل از تموم شدن تایمر، دکمه پایان رو زده. دلیلش:\n\n'
          +'«'+reason+'»\n\n'
          +'═══ وظیفه تو ═══\n'
          +'بررسی کن آیا این یه دلیل «واقعی و موجه» هست یا نه.\n\n'
          +'✅ فقط اینا موجه‌ان (پاسخ: بله):\n'
          +'• بیماری ناگهانی (سردرد شدید، دل‌درد، حالت تهوع، تب)\n'
          +'• حادثه، اتفاق غیرمنتظره\n'
          +'• کار اداری/خانوادگی فوق‌ضروری\n'
          +'• تماس یا مهمون ناخونده‌ی مهم\n'
          +'• مشکل جسمی یا روحی جدی\n'
          +'• دستشویی، گرسنگی شدید، خواب‌آلودگی غیرقابل کنترل\n\n'
          +'❌ هر چیز دیگه غیرموجهه (پاسخ: خیر):\n'
          +'• جملات بی‌ربط، نامفهوم، تایپی\n'
          +'• «می‌خوام برم»، «باید برم»، «حوصله ندارم»، «خسته‌ام»\n'
          +'• «ولش کن»، «بسه»، «کافیه»\n'
          +'• دلیل کوتاه‌تر از ۱۵ کاراکتر\n'
          +'• دلیل تکراری، ساختگی، الکی\n'
          +'• جملاتی که کلماتشون به هم ربط ندارن\n\n'
          +'═══ قاعده سخت‌گیرانه ═══\n'
          +'فقط اگه دلیل واقعاً یکی از موارد موجه بالا بود، «بله» بده. هر شک و تردیدی داشتی → «خیر» بده.\n'
          +'فقط با یک کلمه جواب بده: «بله» یا «خیر».';

        var reasonPayload = buildPlannerChatPayload([
          {role:'system',content:'تو یه ارزیاب سخت‌گیر و دقیق هستی. فقط دلایل واقعاً موجه رو قبول کن. جملات بی‌ربط و الکی رو رد کن. فقط با «بله» یا «خیر» جواب بده.'},
          {role:'user',content:prompt}
        ], { stream:false, reasoningEffort:'low', temperature:0.1, maxTokens:512 });

        var doFetch = function(u, p){
          return fetch(u, {
            method:'POST',
            headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream, */*'},
            body:JSON.stringify(p)
          });
        };
        var res = null;
        try {
          res = await doFetch(getBaseURL(), reasonPayload);
        } catch (e1) {}
        if (!res || !res.ok) {
          var fbUrl = 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions';
          var fbPayload = { model:'gemini-3.5-flash-lite', messages:reasonPayload.messages, stream:false, max_tokens:512 };
          try { res = await doFetch(fbUrl, fbPayload); } catch (e2) {}
        }
        if(!res || !res.ok){ return { valid: false }; }  /* ★ خطای شبکه = غیرموجه */
        var rawTxt = await res.text();
        var ans = '';
        try{
          var data = JSON.parse(rawTxt);
          if(data.choices && data.choices[0]){
            if(data.choices[0].message && data.choices[0].message.content){ans = data.choices[0].message.content;}
            else if(data.choices[0].delta && data.choices[0].delta.content){ans = data.choices[0].delta.content;}
            else if(data.choices[0].text){ans = data.choices[0].text;}
          }else if(data.candidates && data.candidates[0] && data.candidates[0].content && Array.isArray(data.candidates[0].content.parts)){
            ans = data.candidates[0].content.parts.filter(function(p){return !p.thought&&p.text;}).map(function(p){return p.text;}).join('');
          }
        }catch(e){
          rawTxt.split('\n').forEach(function(line){
            var tr=line.trim();
            if(!tr.startsWith('data:')) return;
            var dd=tr.slice(5).trim();
            if(!dd||dd==='[DONE]') return;
            try{
              var jj=JSON.parse(dd);
              var dlt=jj.choices&&jj.choices[0]&&jj.choices[0].delta&&jj.choices[0].delta.content;
              if(dlt) ans+=dlt;
            }catch(e2){}
          });
        }
        ans = String(ans||'').trim();
        var lower = ans.toLowerCase();
        var hasNo = (ans.indexOf('خیر') > -1) || (ans === 'نه') || (lower.indexOf('no') > -1);
        var hasYes = (ans.indexOf('بله') > -1) || (ans.indexOf('آری') > -1) || (lower.indexOf('yes') > -1);
        if(hasNo && !hasYes) return { valid: false };
        if(hasYes && !hasNo) return { valid: true };
        /* ★ پیش‌فرض = غیرموجه (سخت‌گیرانه) */
        return { valid: false };
      }catch(e){ return { valid: false }; }
    }
    function closeStudy(){
      try{stopAudio();}catch(e){}
      try{
        var softClose=function(id, ms){
          var node=document.getElementById(id);
          if(!node) return;
          if(node.dataset.closing==='1') return;
          node.dataset.closing='1';
          node.classList.add('closing');
          node.classList.remove('open');
          setTimeout(function(){ if(node.parentNode) node.remove(); }, ms || 380);
        };
        softClose('studyLeftDrawer', 420);
        softClose('studyRightDrawer', 420);
        softClose('exitReasonPopup', 380);
        softClose('earlyExitPopup', 380);
        softClose('notifChoicePopup', 380);
        softClose('sirajPopup', 380);
      }catch(e){}
      if(_studyDragHandlers){
        try{
          document.removeEventListener('mousemove',_studyDragHandlers.move);
          document.removeEventListener('mouseup',_studyDragHandlers.up);
          document.removeEventListener('touchmove',_studyDragHandlers.move);
          document.removeEventListener('touchend',_studyDragHandlers.up);
        }catch(e){}
        _studyDragHandlers=null;
      }
      /* ★ ریست state */
      try{
        if(studyTimer){ clearInterval(studyTimer); studyTimer=null; }
        studyRunning=false;
        studyPaused=false;
        studySeconds=0;
        studyTotalMinutes=0;
        window.__studyTask='';
        window.__studyTaskSourceId=null;
        window.__studyTaskSourceDay=null;
        unlockSite();
      }catch(e){}
      /* ★ حذف overlay با انیمیشن واقعی */
      var o=document.getElementById('studyOverlay');
      if(o && o.dataset.closing!=='1'){
        o.dataset.closing='1';
        o.style.transition='';
        o.style.opacity='';
        o.style.transform='';
        o.classList.add('closing');
        o.classList.remove('open');
        setTimeout(function(){
          if(o.parentNode) o.remove();
        }, 460);
      }
      /* ★ رفرش پنل */
      setTimeout(function(){
        try{
          if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
          if(typeof refreshBody==='function') refreshBody('left');
        }catch(e){}
      }, 480);
    }
    function blockKey(e){
      if(!studyRunning) return;
      var k=e.key||'';var c=e.ctrlKey||e.metaKey;
      if(k==='F5'||k==='F11'||k==='Escape'||(c&&['r','R','w','W','n','N','t','T','p','P'].indexOf(k)>=0)){
        e.preventDefault();e.stopPropagation();return false;
      }
    }
    function blockContext(e){if(studyRunning) e.preventDefault();}
    function blockUnload(e){if(!studyRunning) return;e.preventDefault();e.returnValue='در حال مطالعه';return e.returnValue;}
        function lockSite(){
      document.addEventListener('keydown',blockKey,true);
      document.addEventListener('contextmenu',blockContext,true);
      window.addEventListener('beforeunload',blockUnload);
      /* ★ اضافه: pointer-events روی اورلی، نه روی دکمه‌ها */
      var o = document.getElementById('studyOverlay');
      if (o) o.style.pointerEvents = 'auto';
    }
    function unlockSite(){
      document.removeEventListener('keydown',blockKey,true);
      document.removeEventListener('contextmenu',blockContext,true);
      window.removeEventListener('beforeunload',blockUnload);
    }
    window.__openStudy=function(customTitle){
      if(customTitle) window.__studyTask=customTitle;
      buildStudyOverlay();
      var o=document.getElementById('studyOverlay');
      if(!o) return;
      o.dataset.closing='';
      o.classList.remove('closing','open');
      o.style.opacity='';
      o.style.transform='';
      o.style.transition='';
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          o.classList.add('open');
        });
      });
    };

    var STUDY_LEVEL_MAP = window.__STUDY_LEVEL_MAP = {
      auto: { label: 'خودکار', toast: '✨ مطالعه: تفکر خودکار' },
      low: { label: 'کم', toast: '⚡ مطالعه: تفکر کم' },
      medium: { label: 'متوسط', toast: '🔮 مطالعه: تفکر متوسط' },
      high: { label: 'زیاد', toast: '🧠 مطالعه: تفکر زیاد' }
    };
    var STUDY_MODE_KEY = 'siraj_study_thinking_mode';
    window.__getStudyThinkingLevel = function(){
      try{
        var saved = localStorage.getItem(STUDY_MODE_KEY);
        if(STUDY_LEVEL_MAP[saved]) return saved;
        if(saved==='deep') return 'high';
        if(saved==='fast') return 'low';
      }catch(e){}
      if(typeof window.getActiveThinkingLevel==='function') return window.getActiveThinkingLevel();
      return (typeof settings!=='undefined'&&settings&&settings.thinking)?'high':'auto';
    };
    window.__getStudyThinkingMode = function(){
      var lvl = window.__getStudyThinkingLevel();
      return (lvl==='high'||lvl==='medium')?'deep':'fast';
    };
    window.__setStudyThinkingLevel = function(lvl, ev){
      if(ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
      var clean = STUDY_LEVEL_MAP[lvl] ? lvl : (lvl==='deep'?'high':(lvl==='fast'?'low':'auto'));
      try{ localStorage.setItem(STUDY_MODE_KEY, clean); }catch(e){}
      var pill = document.getElementById('studyModePill');
      if(pill){
        pill.setAttribute('data-mode', clean);
        var actLbl = document.getElementById('studyThinkingActiveLabel');
        if(actLbl) actLbl.textContent = STUDY_LEVEL_MAP[clean].label;
        pill.querySelectorAll('.tk-opt').forEach(function(opt){
          opt.classList.toggle('active', opt.getAttribute('data-level')===clean);
        });
      }
      var wrap = document.getElementById('studyThinkingSelector');
      if(wrap) wrap.classList.remove('open');
      if(window.toast) window.toast(STUDY_LEVEL_MAP[clean].toast,'info');
    };
    window.__setStudyThinkingMode = function(mode){
      window.__setStudyThinkingLevel(mode==='deep'?'high':'low');
    };
    window.__toggleStudyThinkingTray = function(ev){
      if(ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
      var wrap = document.getElementById('studyThinkingSelector');
      if(wrap) wrap.classList.toggle('open');
    };
    function formatStudyTehranTime(ts){
      try{
        var d=new Date(ts||Date.now());
        return new Intl.DateTimeFormat('fa-IR',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
      }catch(e){return '';}
    }
    function renderStudyChat(){
      var box=document.getElementById('studyChatMessages');if(!box) return;
      var p=getProfile();
      var name = (p.name||'').trim() || 'دوست من';
      var greetingText = 'سلام '+name+' 👋<br>من سراجم — الان توی حالت تمرکزیم 📚<br>حواست به درس باشه، من هم اینجام اگه سؤالی داشتی بپرس ✨';
      var html='<div class="sc-msg sc-bot">'+greetingText+'</div>';
      studyChatHistory.forEach(function(m){
        var tm = m.ts ? '<span class="sc-meta-time">'+esc(formatStudyTehranTime(m.ts))+'</span>' : '';
        if(m.role==='user') html+='<div class="sc-msg sc-user"><div>'+esc(m.content)+'</div>'+tm+'</div>';
        else if(m.role==='assistant') html+='<div class="sc-msg sc-bot"><div>'+(typeof window.formatMd==='function'?window.formatMd(m.content):esc(m.content).replace(/\n/g,'<br>'))+'</div>'+tm+'</div>';
      });
      box.innerHTML=html;
      box.scrollTop=box.scrollHeight;
    }

    window.__studyChatSend=async function(){
      var inp=document.getElementById('studyChatInput');
      var box=document.getElementById('studyChatMessages');
      if(!inp||!box) return;
      var q=inp.value.trim();if(!q) return;
      var nowTs=Date.now();
      box.insertAdjacentHTML('beforeend','<div class="sc-msg sc-user"><div>'+esc(q)+'</div><span class="sc-meta-time">'+esc(formatStudyTehranTime(nowTs))+'</span></div>');
      inp.value='';
      if (typeof window.__updateStudySendBtn === 'function') window.__updateStudySendBtn();
      box.scrollTop=box.scrollHeight;
      studyChatHistory.push({role:'user',content:q,ts:nowTs});
      saveStudyChat();
      var studyEffort = (typeof window.__getStudyThinkingLevel === 'function') ? window.__getStudyThinkingLevel() : 'auto';
      var isStudyDeep = (studyEffort === 'high' || studyEffort === 'medium');
      var tid='sct_'+Date.now();
      var loaderHtml = (typeof window.__sirajThinkingLoaderHTML==='function')
        ? window.__sirajThinkingLoaderHTML(studyEffort, true)
        : '<div class="siraj-loader-pill siraj-sigil-loader compact" data-mode="' + studyEffort + '"><div class="siraj-loader-copy"><span class="siraj-loader-title">سراج در حال پاسخ...</span></div></div>';
      box.insertAdjacentHTML('beforeend','<div class="sc-msg sc-bot sc-thinking" id="'+tid+'">'+loaderHtml+'</div>');
      if (typeof window.__sirajStartThinkingCycler === 'function') {
        window.__sirajStartThinkingCycler(document.getElementById(tid), studyEffort);
      }
      box.scrollTop=box.scrollHeight;
      var activeStudyTask = (window.__studyTask || '').trim();
      var sysPrompt = 'تو «سراج» در حالت مطالعه هستی.\n'
        + (activeStudyTask ? ('موضوع فعلی مطالعه: «' + activeStudyTask + '»\n') : '')
        + 'قوانین کوتاه حالت مطالعه:\n'
        + '• اگر سؤال کاربر مربوط به درس، عربی، تمرین یا برنامه‌ریزی هست، خلاصه و کاربردی جواب بده.\n'
        + '• اگر سؤال متفرقه و بی‌ربط به درس بود، به سؤال بی‌ربط جواب نده؛ فقط توی ۱ تا ۲ جمله دوستانه و خیلی کوتاه یادآوری کن که تایمر مطالعه فعاله و یه‌دونه راهکار خیلی کوچیک و رفیقانه (مثل یادداشت فکر روی کاغذ برای بعد از تایمر و برگشت به خط بعدی) برای برگشتن به تمرکز بگو.\n'
        + profilePrompt();
      try{
        var rawHist=studyChatHistory.slice(-10);
        var cleanHist=[];
        for(var hi=0;hi<rawHist.length;hi++){
          var hm=rawHist[hi];
          if(!hm||!hm.content) continue;
          var hrole=hm.role==='assistant'?'assistant':'user';
          var htxt=String(hm.content).trim();
          if(!htxt) continue;
          var hprev=cleanHist[cleanHist.length-1];
          if(hprev&&hprev.role===hrole) hprev.content+='\n\n'+htxt;
          else cleanHist.push({role:hrole,content:htxt});
        }
        while(cleanHist.length&&cleanHist[0].role==='assistant') cleanHist.shift();
        var studyMsgs = [{role:'system',content:sysPrompt}].concat(cleanHist);
        var studyPayload=buildPlannerChatPayload(
          studyMsgs,
          {stream:true,reasoningEffort:studyEffort}
        );
        var studyFetchOnce = function(targetUrl, bodyObj){
          var ctrl = (typeof AbortController!=='undefined') ? new AbortController() : null;
          var toMs = isStudyDeep ? 55000 : 32000;
          var tidTo = ctrl ? setTimeout(function(){ try{ctrl.abort();}catch(e){} }, toMs) : null;
          return fetch(targetUrl,{
            method:'POST',
            headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream, */*'},
            body:JSON.stringify(bodyObj),
            signal: ctrl ? ctrl.signal : undefined
          }).finally(function(){ if(tidTo) clearTimeout(tidTo); });
        };
        var primaryUrl = getBaseURL();
        var fallbackUrl = 'https://siraj-proxy.hamedansarifar.workers.dev/openai/chat/completions';
        var res = null;
        try {
          res = await studyFetchOnce(primaryUrl, studyPayload);
        } catch(firstErr) {}
        if(!res || !res.ok){
          try {
            var retryRes = await studyFetchOnce(fallbackUrl, { model:getModel(), messages:studyMsgs, stream:true, reasoning_effort:studyEffort });
            if(retryRes && retryRes.ok) res = retryRes;
          } catch(secErr) {}
        }
        if(!res || !res.ok){
          try {
            var liteRes = await studyFetchOnce(fallbackUrl, { model:'gemini-3.5-flash-lite', messages:studyMsgs, stream:true, reasoning_effort:'low' });
            if(liteRes && liteRes.ok) res = liteRes;
          } catch(thirdErr) {}
        }
        var te=document.getElementById(tid);
        if(!res || !res.ok){
          if(te){
            te.classList.remove('sc-thinking');
            te.textContent='خطا در اتصال به هوش مصنوعی ('+(res ? res.status : 'شبکه')+') — دوباره امتحان کن';
          }
          return;
        }
        if(te) te.remove();
        var botId='scb_'+Date.now();
        box.insertAdjacentHTML('beforeend','<div class="sc-msg sc-bot" id="'+botId+'"></div>');
        var botEl=document.getElementById(botId);
        var ctype=(res.headers.get('content-type')||'').toLowerCase();
        var full='';
        var parseStudySSELine=function(line){
          var tr=line.trim();if(!tr.startsWith('data:')) return;
          var dd=tr.slice(5).trim();if(!dd||dd==='[DONE]') return;
          try{
            var j=JSON.parse(dd);
            var delta=(j.choices&&j.choices[0]&&j.choices[0].delta&&j.choices[0].delta.content)
              ||(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)
              ||(j.candidates&&j.candidates[0]&&j.candidates[0].content&&Array.isArray(j.candidates[0].content.parts)?j.candidates[0].content.parts.filter(function(p){return !p.thought&&p.text;}).map(function(p){return p.text;}).join(''):'');
            if(delta){
              full+=delta;
              botEl.innerHTML=(typeof window.formatMd==='function'?window.formatMd(full):esc(full).replace(/\n/g,'<br>'));
              box.scrollTop=box.scrollHeight;
            }
          }catch(e){}
        };
        if(ctype.indexOf('text/event-stream')>=0 && res.body){
          var reader=res.body.getReader(),dec=new TextDecoder(),buf='';
          while(true){
            var r=await reader.read();if(r.done) break;
            buf+=dec.decode(r.value,{stream:true});
            var lines=buf.split('\n');buf=lines.pop();
            for(var i=0;i<lines.length;i++) parseStudySSELine(lines[i]);
          }
          if(buf.trim()) parseStudySSELine(buf);
          if(!full.trim()){
            botEl.textContent='⚠️ پاسخی نیامد — دوباره امتحان کن.';
          }
        }else{
          var raw=await res.text();
          try{
            var j2=JSON.parse(raw);
            if(j2.choices&&j2.choices[0]){
              full=(j2.choices[0].message&&j2.choices[0].message.content)||j2.choices[0].text||'';
            }else if(j2.candidates&&j2.candidates[0]&&j2.candidates[0].content&&Array.isArray(j2.candidates[0].content.parts)){
              full=j2.candidates[0].content.parts.filter(function(p){return !p.thought&&p.text;}).map(function(p){return p.text;}).join('');
            }else if(j2.error&&j2.error.message){
              full='⚠️ '+j2.error.message;
            }
          }catch(e){}
          botEl.innerHTML=full ? (typeof window.formatMd==='function'?window.formatMd(full):esc(full).replace(/\n/g,'<br>')) : '⚠️ پاسخی نیامد.';
        }
        if(full && !/^⚠️|^خطا/.test(full.trim())){
          var botTs=Date.now();
          studyChatHistory.push({role:'assistant',content:full,ts:botTs});
          saveStudyChat();
          botEl.insertAdjacentHTML('beforeend','<span class="sc-meta-time">'+esc(formatStudyTehranTime(botTs))+'</span>');
          box.scrollTop=box.scrollHeight;
        }
      }catch(err){
        var t2=document.getElementById(tid);
        if(t2){ t2.classList.remove('sc-thinking'); t2.textContent='خطا در پاسخگویی: '+(err&&err.message?err.message:'مشکل ارتباط'); }
        else if(botEl && !botEl.textContent){ botEl.textContent='خطا در دریافت پاسخ: '+(err&&err.message?err.message:'مشکل ارتباط'); }
      }
    };

        /* ═══════════════════════════════════════════════════════════════
       STUDY LIBRARY — کتابخانه شخصی در حالت مطالعه
       ═══════════════════════════════════════════════════════════════ */
    var STUDY_BOOKS_KEY = 'siraj-study-books';
    function loadStudyBooks(){
      try{ return JSON.parse(localStorage.getItem(STUDY_BOOKS_KEY) || '[]'); }catch(e){ return []; }
    }
    function saveStudyBooks(arr){
      try{ localStorage.setItem(STUDY_BOOKS_KEY, JSON.stringify(arr)); }catch(e){}
    }

    function handleStudyBookUpload(e){
      var files=e.target.files;
      if(!files||!files.length) return;
      var books=loadStudyBooks();
      var remaining=files.length;

      Array.prototype.forEach.call(files,function(f){
        if(f.size>10*1024*1024){
          if(window.toast) window.toast('فایل «'+f.name+'» بیش از ۱۰ مگابایته','error');
          remaining--; if(remaining===0) renderStudyLibraryList();
          return;
        }
        var r=new FileReader();
        r.onload=function(ev){
          books.push({
            id:'book_'+Date.now()+'_'+Math.random().toString(36).slice(2,6),
            name:f.name,
            size:f.size,
            type:f.type,
            data:ev.target.result,
            ts:Date.now()
          });
          remaining--;
          if(remaining===0){
            saveStudyBooks(books);
            renderStudyLibraryList();
            if(window.toast) window.toast(files.length+' کتاب اضافه شد ✓','success');
          }
        };
        r.readAsDataURL(f);
      });
      e.target.value='';
    }

    function renderStudyLibraryList(){
      var list=document.getElementById('studyLibList');
      if(!list) return;
      var books=loadStudyBooks();
      if(books.length===0){
        list.innerHTML='<div class="study-lib-empty"><span class="study-lib-empty-ico"><svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span><span>هنوز کتابی آپلود نکردی</span></div>';
        return;
      }
      list.innerHTML=books.map(function(b){
        var size=(b.size/(1024*1024)).toFixed(2)+' MB';
        return '<div class="study-lib-item">'
          +'<div class="study-lib-icon"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>'
          +'<div class="study-lib-info">'
          +'<div class="study-lib-name">'+esc(b.name)+'</div>'
          +'<div class="study-lib-meta">'+size+'</div>'
          +'</div>'
          +'<button class="study-lib-del" onclick="window.__delStudyBook(\''+b.id+'\')">✕</button>'
          +'</div>';
      }).join('');
    }

    window.__delStudyBook=function(id){
      var books=loadStudyBooks().filter(function(b){return b.id!==id;});
      saveStudyBooks(books);
      renderStudyLibraryList();
      if(window.toast) window.toast('حذف شد','info');
    };

    /* ═══════════════════════════════════════════════════════════════
       LINKIFY CONTACTS
       ═══════════════════════════════════════════════════════════════ */
    function linkifyContacts(){
      document.querySelectorAll('.contact-row').forEach(function(row){
        if(row.tagName==='A'||row.dataset.linkified==='1') return;
        row.dataset.linkified='1';
        row.querySelectorAll('.contact-copy, [data-copy], .copy-btn').forEach(function(b){b.remove();});
        var link = row.getAttribute('data-link');
        if(!link){
          var le=row.querySelector('.contact-label');
          var ve=row.querySelector('.contact-value');
          var l=(le?le.textContent:'').trim();
          var v=(ve?ve.textContent:'').trim();
          var vv=v.replace(/^[@\s]+/,'').trim();
          if(/تلگرام|telegram/i.test(l)) link='https://t.me/'+vv;
          else if(/ایمیل|email/i.test(l)) link='mailto:'+v;
          else if(/اینستاگرام|instagram/i.test(l)) link='https://instagram.com/'+vv;
          else if(/^X$|توییتر|twitter/i.test(l)) link='https://x.com/'+vv;
        }
        if(link){
          row.style.cursor='pointer';
          row.setAttribute('role','link');
          row.setAttribute('tabindex','0');
          var o=function(e){
            if(e.target.closest('a')) return;
            e.preventDefault();
            if(link.indexOf('mailto:')===0){window.location.href=link;}
            else{window.open(link,'_blank','noopener');}
          };
          row.addEventListener('click',o);
          row.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ') o(e);});
        }
      });
    }
    new MutationObserver(linkifyContacts).observe(document.body,{childList:true,subtree:true});
    setTimeout(linkifyContacts,800);
    setTimeout(linkifyContacts,1800);

    /* ═══════════════════════════════════════════════════════════════
       HEADER ACTIONS
       ═══════════════════════════════════════════════════════════════ */
    function injectMainTopActions(){
      if(_injectingHeaderActions) return;
      _injectingHeaderActions=true;
      try{
        var p=getProfile();
        var savedProfImg=''; try{ savedProfImg = localStorage.getItem('siraj-profile-img') || ''; }catch(_){}
        var src=savedProfImg || (window.settings && window.settings.profileImage) || p.avatar || USER_AVATAR_URL;
        var name=p.name?p.name:'حساب کاربری';
        var utilsMount = document.getElementById('ghUtilsIsland');
        var profMount = document.getElementById('ghProfileMount');
        document.querySelectorAll('#headerLockBtn').forEach(function(el){el.style.display='none';});

        if(utilsMount){
          if(!utilsMount.querySelector('#notifBtn') || !utilsMount.querySelector('#lockHeaderBtn')){
            utilsMount.innerHTML =
              '<button type="button" class="main-top-icon-btn notif-bell" id="notifBtn" title="اعلان‌ها">'
              +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
              +'<path d="M18 8.5a6 6 0 1 0-12 0c0 4.5-2 6-2 6h16s-2-1.5-2-6z"/>'
              +'<path d="M10.5 17a1.5 1.5 0 0 0 3 0"/>'
              +'</svg></button>'
              +'<button type="button" class="main-top-icon-btn" id="lockHeaderBtn" title="قفل کردن سایت">'
              +'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
              +'<rect x="5" y="10" width="14" height="10" rx="2.5"/>'
              +'<path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
              +'<circle cx="12" cy="15" r="1.5" fill="currentColor" stroke="none"/>'
              +'</svg></button>';
            utilsMount.querySelector('#notifBtn').onclick=function(e){
              e.stopPropagation();
              if(typeof window.closeProfileMenu==='function') window.closeProfileMenu();
              if(typeof window.__toggleNotifPanel==='function') window.__toggleNotifPanel();
            };
            utilsMount.querySelector('#lockHeaderBtn').onclick=function(){
              if(typeof window.closeProfileMenu==='function') window.closeProfileMenu();
              if(typeof window.lockNow==='function') window.lockNow();
            };
            setTimeout(updateNotifBadge, 100);
          }
        }
        if(profMount){
          var profIsland = document.getElementById('ghProfileIsland');
          if(profIsland && !profIsland.dataset.boundProfClick){
            profIsland.dataset.boundProfClick = '1';
            profIsland.onclick = function(e){
              e.stopPropagation();
              if(typeof window.toggleProfileMenu==='function') window.toggleProfileMenu(e);
              else if(typeof window.openSettings==='function') window.openSettings('profile');
            };
          }
          var avExisting = profMount.querySelector('.main-top-avatar');
          if(avExisting){
            var avImg = avExisting.querySelector('img');
            if(avImg && avImg.getAttribute('src') !== src) avImg.src = src;
            avExisting.title = name;
          } else {
            profMount.innerHTML = '<div class="main-top-avatar" title="'+esc(name)+'"><img src="'+src+'" alt="" draggable="false"></div>';
          }
        }
      }finally{_injectingHeaderActions=false;}
    }
    setTimeout(injectMainTopActions,100);
    setTimeout(injectMainTopActions,600);
    setInterval(function(){
      var u = document.getElementById('ghUtilsIsland');
      var pm = document.getElementById('ghProfileMount');
      if((u && (!u.querySelector('#notifBtn') || !u.querySelector('#lockHeaderBtn'))) || (pm && !pm.querySelector('.main-top-avatar'))){
        injectMainTopActions();
      }
    },2500);

    function updateMainTopAvatar(){
      var p=getProfile();
      var savedProfImg=''; try{ savedProfImg = localStorage.getItem('siraj-profile-img') || ''; }catch(_){}
      var s=savedProfImg || (window.settings && window.settings.profileImage) || p.avatar || USER_AVATAR_URL;
      document.querySelectorAll('.main-top-avatar').forEach(function(a){
        a.title=p.name?p.name:'شناسه من';
        a.innerHTML='<img src="'+s+'" alt="" draggable="false">';
      });
    }

    if(typeof window.openSettings==='function'){
      var origOS=window.openSettings;
      window.openSettings=function(){
        try{origOS.apply(this,arguments);}catch(e){}
        setTimeout(injectProfileTab,250);
      };
    }
    function injectProfileTab(){
      var tw=document.getElementById('settingsTabs');if(!tw) return;
      if(tw.querySelector('[data-cat="profile"]')) return;
      var btn=document.createElement('button');
      btn.className='settings-tab-btn';
      btn.setAttribute('data-cat','profile');
      btn.setAttribute('onclick',"switchSettingsCat('profile')");
      btn.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 12 0v2"/></svg>شناسه من';
      var aboutBtn=tw.querySelector('[data-cat="about"]');
      tw.insertBefore(btn,aboutBtn||null);

      var cw=document.getElementById('settingsContentWrap');
      if(cw&&!cw.querySelector('[data-cat="profile"]')){
        var p=document.createElement('div');
        p.className='settings-content';
        p.setAttribute('data-cat','profile');
        cw.appendChild(p);
      }
      renderProfilePane();
    }
    function renderProfilePane(){
      var pane=document.querySelector('.settings-content[data-cat="profile"]');if(!pane) return;
      var p=getProfile();
      var src=p.avatar||USER_AVATAR_URL;
      var lvl=getUserLevel();
      var dv=getDefaultView();
      var lo=['beginner','intermediate','advanced'];
      var lh=lo.map(function(k){return '<button class="level-opt'+(k===lvl?' active':'')+'" data-level="'+k+'">'+LEVEL_LABELS[k]+'</button>';}).join('');
      var vo=['chat','live','planner','blog','videos'];
      var vh=vo.map(function(k){return '<button class="default-view-opt'+(k===dv?' active':'')+'" data-view="'+k+'">'+VIEW_LABELS[k]+'</button>';}).join('');
      pane.innerHTML=
        '<div class="setting-group profile-section">'
        +'<label style="font-size:13px;font-weight:800;color:var(--accent)">👤 شناسه و مشخصات من</label>'
        +'<div class="about-avatar" style="margin:14px auto"><img src="'+src+'" alt=""></div>'
        +'<div class="profile-access-note">ℹ️ دستیار هوشمند سراج به این اطلاعات و سطح انتخابی دسترسی داره.</div>'
        +'<input type="text" id="profileName" placeholder="اسمت چیه؟" value="'+(p.name?esc(p.name):'')+'" style="width:100%;padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:var(--primary);color:var(--text-main);font-family:var(--font-text);font-size:12.5px;outline:none;margin-bottom:8px;margin-top:8px">'
        +'<textarea id="profileBio" placeholder="یه توضیح کوتاه..." style="width:100%;min-height:90px;padding:11px 14px;border-radius:12px;border:1px solid var(--border);background:var(--primary);color:var(--text-main);font-family:var(--font-text);font-size:12.5px;outline:none;resize:vertical;line-height:1.8;margin-bottom:8px">'+(p.bio?esc(p.bio):'')+'</textarea>'
        +'<button class="btn-primary" id="profileSaveBtn" style="width:100%;justify-content:center;margin-top:6px">💾 ذخیره</button>'
        +'</div>'
        +'<div class="level-selector"><div class="level-selector-title">🎯 سطح زبان عربیت</div>'
        +'<div class="level-options">'+lh+'</div>'
        +'<button class="level-determine-btn" id="determineLevelBtn">سطحمو نمی‌دونم، با هوش مصنوعی تعیین کن</button></div>'
        +'<div class="default-view-selector"><div class="default-view-title">📌 تب دیفالت هنگام ورود</div>'
        +'<div class="default-view-options">'+vh+'</div></div>';
      pane.querySelectorAll('.level-opt').forEach(function(b){
        b.onclick=function(){
          var l=b.getAttribute('data-level');
          setUserLevel(l);
          pane.querySelectorAll('.level-opt').forEach(function(x){x.classList.remove('active');});
          b.classList.add('active');
          if(window.toast) window.toast('سطح '+LEVEL_LABELS[l]+' انتخاب شد ✓','success');
        };
      });
      pane.querySelectorAll('.default-view-opt').forEach(function(b){
        b.onclick=function(){
          var v=b.getAttribute('data-view');
          setDefaultView(v);
          pane.querySelectorAll('.default-view-opt').forEach(function(x){x.classList.remove('active');});
          b.classList.add('active');
          if(window.toast) window.toast('تب دیفالت: '+VIEW_LABELS[v],'success');
        };
      });
      var d=pane.querySelector('#determineLevelBtn');
      if(d){
        d.onclick=function(){
          var m=document.getElementById('settingsModal');
          if(m) m.classList.remove('open');
          if(typeof window.switchView==='function') window.switchView('chat');
          setTimeout(function(){
            var q=document.getElementById('q');
            if(q){q.value='میخوام سطح عربیم رو تعیین کنی. چند سوال از آسون به سخت ازم بپرس و آخرش سطحم رو مشخص کن.';if(typeof window.handleInput==='function') window.handleInput();q.focus();}
          },500);
        };
      }
      var s=pane.querySelector('#profileSaveBtn');
      if(s){
        s.onclick=function(){
          var p2=getProfile();
          p2.name=(pane.querySelector('#profileName')||{}).value||'';
          p2.bio=(pane.querySelector('#profileBio')||{}).value||'';
          saveProfile(p2);
          if(window.toast) window.toast('ذخیره شد ✓','success');
          if(typeof window.renderPanelForPlanner==='function') window.renderPanelForPlanner();
          updateMainTopAvatar();
        };
      }
    }

     /* ═══════════════════════════════════════════════════════════════
   NAV SLIDER — Smoothing with RAF (بدون پرش)
   ═══════════════════════════════════════════════════════════════ */
(function(){
  var nav=null, slider=null, fill=null;
  var rafId = 0;
  var smooth = null;       // موقعیت smoothed
  var lastTarget = null;
  var idleCount = 0;

  function imp(el,prop,val){ el.style.setProperty(prop,val,'important'); }

  function activeBtn(){
    if(!nav) return null;
    var list = nav.querySelectorAll('.bottom-nav-btn.active');
    if(!list.length) return null;
    return list[list.length - 1];
  }

  function readTarget(btn){
    if(!btn || !nav) return null;
    var navRect = nav.getBoundingClientRect();
    var btnRect = btn.getBoundingClientRect();
    return {
      x: btnRect.left - navRect.left,
      y: btnRect.top - navRect.top,
      w: btnRect.width,
      h: btnRect.height,
      chat: btn.classList.contains('nav-btn-chat')
    };
  }

  var prevChatState = null;
  var prevView = null;
  var growTimer = null;

  function playGrow(el, cls){
    if(!el) return;
    el.classList.remove('tg-grow-in','tg-grow-out');
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function loop(){
    rafId = 0;
    if(!nav || !slider) return;

    var btn = activeBtn();
    if(!btn){
      imp(slider,'opacity','0');
      return;
    }
    var tgt = readTarget(btn);
    if(!tgt) return;
    var curView = (btn.dataset && btn.dataset.view) || (tgt.chat ? 'chat' : 'other');

    if(!smooth){
      smooth = {x: tgt.x, y: tgt.y, w: tgt.w, h: tgt.h};
      prevChatState = tgt.chat;
      prevView = curView;
      slider.classList.toggle('is-over-chat', !!tgt.chat);
      if(fill) fill.classList.toggle('is-circle', !!tgt.chat);
    } else if(prevView !== null && prevView !== curView){
      prevChatState = tgt.chat;
      prevView = curView;
      if(growTimer){ clearTimeout(growTimer); growTimer = null; }
      if(rafId){ cancelAnimationFrame(rafId); rafId = 0; }
      smooth = {x: tgt.x, y: tgt.y, w: tgt.w, h: tgt.h};
      slider.classList.toggle('is-over-chat', !!tgt.chat);
      if(fill){
        fill.classList.toggle('is-circle', !!tgt.chat);
        playGrow(fill, 'tg-grow-in');
      }
      imp(slider, 'transition', 'none');
      imp(slider, 'top', '0px');
      imp(slider, 'left', '0px');
      imp(slider, 'transform', 'translate3d(' + smooth.x.toFixed(2) + 'px,' + smooth.y.toFixed(2) + 'px,0)');
      imp(slider, 'width',  smooth.w.toFixed(2) + 'px');
      imp(slider, 'height', smooth.h.toFixed(2) + 'px');
      imp(slider, 'opacity', '1');
      return;
    } else {
      prevChatState = tgt.chat;
      prevView = curView;
      slider.classList.toggle('is-over-chat', !!tgt.chat);
      if(fill) fill.classList.toggle('is-circle', !!tgt.chat);
    }

    var dist = Math.sqrt(
      Math.pow(tgt.x - smooth.x, 2) +
      Math.pow(tgt.y - smooth.y, 2) +
      Math.pow(tgt.w - smooth.w, 2) +
      Math.pow(tgt.h - smooth.h, 2)
    );
    var lerp = dist > 200 ? 0.16 : (dist > 60 ? 0.20 : 0.26);

    smooth.x += (tgt.x - smooth.x) * lerp;
    smooth.y += (tgt.y - smooth.y) * lerp;
    smooth.w += (tgt.w - smooth.w) * lerp;
    smooth.h += (tgt.h - smooth.h) * lerp;

    if (Math.abs(tgt.x - smooth.x) < 0.25) smooth.x = tgt.x;
    if (Math.abs(tgt.y - smooth.y) < 0.25) smooth.y = tgt.y;
    if (Math.abs(tgt.w - smooth.w) < 0.25) smooth.w = tgt.w;
    if (Math.abs(tgt.h - smooth.h) < 0.25) smooth.h = tgt.h;

    slider.dataset.op = '1';

    imp(slider, 'transition', 'none');
    imp(slider, 'top', '0px');
    imp(slider, 'left', '0px');
    imp(slider, 'transform', 'translate3d(' + smooth.x.toFixed(2) + 'px,' + smooth.y.toFixed(2) + 'px,0)');
    imp(slider, 'width',  smooth.w.toFixed(2) + 'px');
    imp(slider, 'height', smooth.h.toFixed(2) + 'px');
    imp(slider, 'opacity', '1');

    /* idle چک: اگه ۲۵۰۰ میلی‌ثانیه بعد از رسیدن، idle حساب کن */
    var settled = dist < 0.4;
    if(settled){
      idleCount++;
      if(idleCount > 150){   /* ~2.5s */
        rafId = 0;
        return;
      }
    } else {
      idleCount = 0;
    }

    rafId = requestAnimationFrame(loop);
  }

  function kick(){
    idleCount = 0;
    if(!rafId) rafId = requestAnimationFrame(loop);
  }

  function activateNavBtn(tgt){
    if(!nav || !tgt || tgt.classList.contains('active')) return;
    nav.querySelectorAll('.bottom-nav-btn').forEach(function(b){
      if(b !== tgt && b.classList.contains('active')){
        b.classList.remove('active');
        b.classList.add('tg-leaving');
        clearTimeout(b.__tgLeaveTimer);
        b.__tgLeaveTimer = setTimeout(function(){ b.classList.remove('tg-leaving'); }, 340);
      } else if(b !== tgt){
        b.classList.remove('active');
      }
    });
    clearTimeout(tgt.__tgLeaveTimer);
    tgt.classList.remove('tg-leaving');
    tgt.classList.add('active');
    kick();
  }

  window.__moveNavSlider = function(){ kick(); };
  window.__navActivate = function(view){
    if(!nav) return;
    var tgt=null;
    nav.querySelectorAll('.bottom-nav-btn').forEach(function(b){
      if(b.dataset && b.dataset.view===view) tgt=b;
    });
    if(tgt) activateNavBtn(tgt);
  };

  function initNavSlider(){
    nav = document.getElementById('bottomNav');
    if(!nav) return false;
    var old = document.getElementById('navSlider');
    if(old) old.remove();
    slider = document.createElement('div');
    slider.id = 'navSlider';
    slider.className = 'nav-slider';
    fill = document.createElement('div');
    fill.className = 'nav-slider-fill';
    slider.appendChild(fill);
    imp(slider, 'will-change', 'transform,opacity,width,height');
    imp(slider, 'opacity', '0');
    nav.insertBefore(slider, nav.firstChild);

    nav.addEventListener('click', function(e){
      var btn = e.target.closest('.bottom-nav-btn[data-view]');
      if(!btn) return;
      activateNavBtn(btn);
    }, true);

    new MutationObserver(kick).observe(nav, {attributes:true, attributeFilter:['class'], subtree:true});

    function resnap(){
      smooth = null;
      kick();
      setTimeout(kick, 300);
      setTimeout(kick, 600);
    }
    new MutationObserver(resnap).observe(document.documentElement, {attributes:true, attributeFilter:['data-nav-position','data-nav-style']});
    window.addEventListener('resize', resnap);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(resnap);
    setTimeout(kick, 200);
    return true;
  }

  if(!initNavSlider()){
    var t=setInterval(function(){ if(initNavSlider()) clearInterval(t); },200);
    setTimeout(function(){ clearInterval(t); },8000);
  }
})();

    /* ★ انیمیشن سوییچ view */
    (function(){
      function hook(){
        if(typeof window.switchView!=='function') return false;
        if(window.switchView.__hooked) return true;
        var orig=window.switchView;
        window.switchView=function(view){
          var hadPending = !!(window.switchView.__t1);
          if(window.switchView.__t1){ clearTimeout(window.switchView.__t1); window.switchView.__t1=null; }
          if(window.switchView.__t2){ clearTimeout(window.switchView.__t2); window.switchView.__t2=null; }
          var currentActive=document.querySelector('.view.active');
          var currentName=currentActive?currentActive.id.replace('view-',''):'';
          if(currentName===view && !hadPending){
            if(typeof window.__moveNavSlider==='function') window.__moveNavSlider();
            return;
          }
          if(currentName===view && hadPending){
            document.querySelectorAll('.view').forEach(function(v){
              v.classList.remove('leaving','view-out-left','view-out-right','view-in-from-left','view-in-from-right');
              v.style.pointerEvents='';
            });
            _currentMainView=view;
            if(typeof window.__navActivate==='function') window.__navActivate(view);
            if(view==='chat' && typeof window.__hideAiPopup==='function') window.__hideAiPopup();
            if(typeof window.__moveNavSlider==='function') window.__moveNavSlider();
            return;
          }
          var oldName=_currentMainView;
          if(oldName===view){_currentMainView=view;return;}
          if(typeof window.__navActivate==='function') window.__navActivate(view);
                    /* ★ AI Popup — وقتی از chat خارج شدیم */
          if (view !== 'chat') {
            setTimeout(function () {
              if (typeof window.__showAiPopup === 'function') window.__showAiPopup();
            }, 200);
          } else {
            if (typeof window.__hideAiPopup === 'function') window.__hideAiPopup();
          }
          var oldEl=document.getElementById('view-'+oldName);
          var newEl=document.getElementById('view-'+view);
          var oldIdx=VIEW_ORDER.indexOf(oldName);
          var newIdx=VIEW_ORDER.indexOf(view);
          if(!oldEl||!newEl||oldIdx===-1||newIdx===-1){
            orig.apply(this,arguments);
            _currentMainView=view;
            if(typeof window.__moveNavSlider==='function') setTimeout(window.__moveNavSlider,60);
            return;
          }
          if(window.switchView.__t1) clearTimeout(window.switchView.__t1);
          if(window.switchView.__t2) clearTimeout(window.switchView.__t2);
          document.querySelectorAll('.view').forEach(function(v){
            v.classList.remove('leaving','view-out-left','view-out-right','view-in-from-left','view-in-from-right');
            v.style.pointerEvents='';
          });
          var goingLeft=newIdx>oldIdx;
          var outClass=goingLeft?'view-out-right':'view-out-left';
          var inClass=goingLeft?'view-in-from-left':'view-in-from-right';
          var origArgs=arguments;
          oldEl.classList.add('leaving',outClass);
          oldEl.style.pointerEvents='none';
          window.switchView.__t1=setTimeout(function(){
            orig.apply(window,origArgs);
            _currentMainView=view;
            newEl.classList.add(inClass);
            setTimeout(injectMainTopActions,10);
            if(typeof window.__moveNavSlider==='function') setTimeout(window.__moveNavSlider,60);
            window.switchView.__t2=setTimeout(function(){
              oldEl.classList.remove('leaving',outClass);
              oldEl.style.pointerEvents='';
              newEl.classList.remove(inClass);
            },240);
          },170);
        };
        window.switchView.__hooked=true;
        return true;
      }
      if(!hook()){
        var t=setInterval(function(){if(hook()) clearInterval(t);},300);
        setTimeout(function(){clearInterval(t);},8000);
      }
      setTimeout(function(){
        var a=document.querySelector('.view.active');
        if(a){var n=a.id.replace('view-','');if(VIEW_ORDER.indexOf(n)!==-1) _currentMainView=n;}
      },1000);
    })();
    function applyPinRotation(){
      var row=document.getElementById('navRow');
      var svg=document.querySelector('.nav-collapse-tab svg');
      if(!row||!svg) return;
      var pos=document.documentElement.getAttribute('data-nav-position')||'bottom';
      var isPinned=row.classList.contains('pinned');
      var isCollapsed=row.classList.contains('collapsed');
      var deg=0;
      if(pos==='bottom'){deg = isPinned ? 0 : (isCollapsed ? 180 : 0);}
      else if(pos==='top'){deg = isPinned ? 180 : (isCollapsed ? 0 : 180);}
      else if(pos==='right'){deg = isPinned ? -90 : (isCollapsed ? 0 : -90);}
      else if(pos==='left'){deg = isPinned ? 90 : (isCollapsed ? 0 : 90);}
      svg.style.transition='transform .55s cubic-bezier(.34,1.4,.64,1)';
      svg.style.transform='rotate('+deg+'deg)';
      svg.style.setProperty('transform','rotate('+deg+'deg)','important');
    }

    if(typeof window.toggleNavCollapse==='function'){
      var origToggle=window.toggleNavCollapse;
      window.toggleNavCollapse=function(){
        try{origToggle.apply(this,arguments);}catch(e){}
        setTimeout(applyPinRotation,50);
        setTimeout(function(){
          if(typeof window.__moveNavSlider==='function') window.__moveNavSlider();
        },520);
      };
    }

    setInterval(function(){
      var row=document.getElementById('navRow');
      var svg=document.querySelector('.nav-collapse-tab svg');
      if(!row||!svg) return;
      var pos=document.documentElement.getAttribute('data-nav-position')||'bottom';
      var isPinned=row.classList.contains('pinned');
      var isCollapsed=row.classList.contains('collapsed');
      var deg=0;
      if(pos==='bottom'){deg = isPinned ? 0 : (isCollapsed ? 180 : 0);}
      else if(pos==='top'){deg = isPinned ? 180 : (isCollapsed ? 0 : 180);}
      else if(pos==='right'){deg = isPinned ? -90 : (isCollapsed ? 0 : -90);}
      else if(pos==='left'){deg = isPinned ? 90 : (isCollapsed ? 0 : 90);}
      var target='rotate('+deg+'deg)';
      var current=svg.style.transform||'';
      if(current!==target){
        svg.style.transition='transform .45s cubic-bezier(.34,1.4,.64,1)';
        svg.style.transform=target;
      }
    },800);

        function updateNavHiddenState(){
      var row=document.getElementById('navRow');
      if(!row) return;
      var collapsed=row.classList.contains('collapsed');
      var nav=document.getElementById('bottomNav');
      if(!nav) return;
      if(collapsed) nav.classList.add('nav-collapsed');
      else nav.classList.remove('nav-collapsed');
    }
    var _navObserver = new MutationObserver(function(){updateNavHiddenState();});
    setTimeout(function(){
      var row=document.getElementById('navRow');
      if(row) _navObserver.observe(row, { attributes:true, attributeFilter:['class'] });
      updateNavHiddenState();
    }, 800);

    setTimeout(function(){
      try{
        var dv=getDefaultView();
        if(dv&&dv!=='chat'&&typeof window.switchView==='function') window.switchView(dv);
      }catch(e){}
    },50);

    setTimeout(injectMainTopActions, 100);
    setTimeout(injectMainTopActions, 800);
    setTimeout(injectMainTopActions, 2000);

    setTimeout(function () {
      try {
        var vp = document.getElementById('view-planner');
        if (vp) {
          if (typeof window.renderPlanner === 'function') window.renderPlanner();
        }
      } catch (e) { console.warn('[Planner re-render]', e); }
    }, 100);

    window.__renderStudyChat = renderStudyChat;
    window.__handleStudyBookUpload = handleStudyBookUpload;
    window.__renderStudyLibraryList = renderStudyLibraryList;

    console.log('[Siraj v1.0] planner loaded ✓');
  }
})();


/* ═══════════════════════════════════════════════════════════════
   STUDY DRAWERS — اضافه شده در انتهای فایل
   ═══════════════════════════════════════════════════════════════ */

window.closeStudyDrawer = function(side){
  var el = document.getElementById(side === 'left' ? 'studyLeftDrawer' : 'studyRightDrawer');
  if (!el) return;
  el.classList.remove('open');
  setTimeout(function(){ if (el.parentNode) el.remove(); }, 420);
};

window.__closeStudyDrawer = window.closeStudyDrawer;

var _studySttRec = null;
var _studySttListening = false;
var _studySttHoldActive = false;
var _studySttHoldEndTs = 0;
var _studySttGraceTimer = null;
var _studyLeftMode = 'ai';
var _studySearchLang = 'auto';
var _studySuggestTimer = null;

function _escStudyHtml(s){
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

window.__updateStudySendBtn = function(){
  var inp = document.getElementById('studyChatInput');
  var sb = document.getElementById('studySendBtn');
  if (!sb) return;
  var hasText = !!(inp && inp.value.trim().length > 0);
  sb.classList.toggle('has-content', hasText);
  sb.classList.toggle('stt-listening', _studySttListening);
  sb.classList.toggle('stt-mode', !hasText && !_studySttListening);
  sb.title = _studySttListening ? 'در حال گوش دادن — رها کنید تا متوقف شود' : (hasText ? 'ارسال پیام' : 'دکمه را نگه دارید و صحبت کنید');
};
window.__stopStudyVoiceSTT = function(){
  _studySttListening = false;
  _studySttHoldActive = false;
  if (_studySttGraceTimer) { clearTimeout(_studySttGraceTimer); _studySttGraceTimer = null; }
  if (_studySttRec) {
    try { _studySttRec.onend = null; _studySttRec.stop(); } catch (_) {}
    _studySttRec = null;
  }
  window.__updateStudySendBtn();
};
window.__startStudyVoiceSTT = function(){
  if (_studySttListening) return;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (window.toast) window.toast('مرورگر امکان تشخیص گفتار مستقیم ندارد', 'error');
    return;
  }
  try {
    var rec = new SR();
    _studySttRec = rec;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = (typeof settings !== 'undefined' && settings.aiLang === 'ar') ? 'ar-SA' : 'fa-IR';
    var inp = document.getElementById('studyChatInput');
    var baseTxt = inp ? inp.value.trim() : '';
    var committed = '';
    rec.onresult = function(ev){
      var interim = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var tr = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) committed += (committed ? ' ' : '') + tr.trim();
        else interim += tr;
      }
      var target = [baseTxt, committed, interim.trim()].filter(Boolean).join(' ');
      if (inp) {
        if (typeof window.__sirajTypeIntoInput === 'function') {
          window.__sirajTypeIntoInput(inp, target, window.__updateStudySendBtn);
        } else {
          inp.value = target;
          window.__updateStudySendBtn();
        }
      }
    };
    rec.onerror = function(){ window.__stopStudyVoiceSTT(); };
    rec.onend = function(){ _studySttListening = false; _studySttHoldActive = false; _studySttRec = null; window.__updateStudySendBtn(); };
    rec.start();
    _studySttListening = true;
    window.__updateStudySendBtn();
  } catch (e) {
    window.__stopStudyVoiceSTT();
  }
};
window.__toggleStudyVoiceSTT = function(){
  if (_studySttListening) window.__stopStudyVoiceSTT();
  else window.__startStudyVoiceSTT();
};
window.__bindStudyHoldStt = function(sb, inp){
  if (!sb || sb.dataset.holdBound === '1') return;
  sb.dataset.holdBound = '1';
  var startHold = function(e){
    if (inp && inp.value.trim().length > 0) return;
    if (e && e.button !== undefined && e.button !== 0) return;
    if (e && e.cancelable) e.preventDefault();
    _studySttHoldActive = true;
    try { if (sb.setPointerCapture && e.pointerId !== undefined) sb.setPointerCapture(e.pointerId); } catch (_) {}
    window.__startStudyVoiceSTT();
  };
  var endHold = function(){
    if (!_studySttHoldActive) return;
    _studySttHoldActive = false;
    _studySttHoldEndTs = Date.now();
    if (_studySttGraceTimer) clearTimeout(_studySttGraceTimer);
    _studySttGraceTimer = setTimeout(function(){ window.__stopStudyVoiceSTT(); }, 180);
  };
  sb.addEventListener('pointerdown', startHold);
  sb.addEventListener('pointerup', endHold);
  sb.addEventListener('pointercancel', endHold);
  window.addEventListener('pointerup', endHold);
};
window.__handleStudySmartClick = function(){
  if (Date.now() - _studySttHoldEndTs < 280) return;
  var inp = document.getElementById('studyChatInput');
  if (inp && inp.value.trim().length > 0) {
    window.__studyChatSend();
  } else if (window.toast) {
    window.toast('برای تبدیل صدا به متن، دکمه میکروفون را نگه دارید', 'info');
  }
};

window.__syncStudySwitcher = function(trackEl, animate){
  if (!trackEl) return;
  var slider = trackEl.querySelector('.study-sw-slider');
  var active = trackEl.querySelector('.study-sw-btn.active');
  if (!slider || !active) return;
  if (!animate) slider.style.transition = 'none';
  else slider.style.transition = '';
  slider.style.width = active.offsetWidth + 'px';
  slider.style.transform = 'translate3d(' + active.offsetLeft + 'px, 0, 0)';
  if (!animate) { void slider.offsetWidth; slider.style.transition = ''; }
};

window.__switchStudyLeftTab = function(mode){
  _studyLeftMode = (mode === 'search') ? 'search' : 'ai';
  var drawer = document.getElementById('studyLeftDrawer');
  if (!drawer) return;
  drawer.querySelectorAll('.study-sw-btn').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-smode') === _studyLeftMode);
  });
  window.__syncStudySwitcher(document.getElementById('studyLeftSwitcher'), true);
  var aiPane = document.getElementById('studyAiPane');
  var searchPane = document.getElementById('studySearchPane');
  if (aiPane) aiPane.classList.toggle('active', _studyLeftMode === 'ai');
  if (searchPane) searchPane.classList.toggle('active', _studyLeftMode === 'search');
  setTimeout(function(){
    var target = document.getElementById(_studyLeftMode === 'search' ? 'studySearchInput' : 'studyChatInput');
    if (target) target.focus();
  }, 160);
};

window.__setStudySearchLang = function(lang, btn){
  _studySearchLang = lang || 'auto';
  var wrap = document.getElementById('studySearchPane');
  if (wrap) {
    wrap.querySelectorAll('.research-lang-btn').forEach(function(b){ b.classList.toggle('active', b === btn); });
  }
  var qEl = document.getElementById('studySearchInput');
  if (qEl && qEl.value.trim()) window.__runStudyGoogleSearch(qEl.value.trim());
};

window.__injectStudySearchResult = function(idx){
  var list = window.__lastStudySearchResults || [];
  var item = list[idx];
  if (!item) return;
  window.__switchStudyLeftTab('ai');
  setTimeout(function(){
    var inp = document.getElementById('studyChatInput');
    if (!inp) return;
    inp.value = 'این نتیجه جستجو را خلاصه و با مثال آموزشی توضیح بده:\n«' + (item.title || '') + '»\n' + (item.snippet || '') + '\n' + (item.url || '');
    if (typeof window.__updateStudySendBtn === 'function') window.__updateStudySendBtn();
    inp.focus();
  }, 80);
};

window.__getGoogleCseCx = function(){
  try {
    if (typeof settings !== 'undefined' && settings && settings.googleCseCx && String(settings.googleCseCx).trim()) {
      return String(settings.googleCseCx).trim();
    }
    var ls = localStorage.getItem('siraj_google_cse_cx');
    if (ls && ls.trim()) return ls.trim();
  } catch(_) {}
  return '';
};
window.__saveGoogleCseCx = function(val){
  var v = String(val || '').trim();
  try {
    localStorage.setItem('siraj_google_cse_cx', v);
    if (typeof settings !== 'undefined' && settings) {
      settings.googleCseCx = v;
      if (typeof saveSettings === 'function') saveSettings();
    }
  } catch(_) {}
  return v;
};

window.__runStudyGoogleSearch = async function(qOverride){
  var inp = document.getElementById('studySearchInput');
  var sugBox = document.getElementById('studySearchSuggest');
  var listEl = document.getElementById('studySearchResults');
  if (sugBox) { sugBox.innerHTML = ''; sugBox.classList.remove('open'); }
  var q = String(qOverride !== undefined ? qOverride : (inp ? inp.value : '')).trim();
  if (!q) {
    if (listEl) listEl.innerHTML = '<div class="study-gsearch-empty">عبارت مورد نظرت را تایپ کن تا از گوگل، ویکی‌پدیا و منابع علمی جستجو شود.</div>';
    return;
  }
  if (inp && qOverride !== undefined) inp.value = q;
  if (!listEl) return;

  var cseCx = window.__getGoogleCseCx();
  if (cseCx) {
    listEl.innerHTML = '<div class="siraj-gcse-shell"><div class="gcse-searchresults-only" data-gname="sirajCse" data-linkTarget="_blank"></div></div>';
    var execCse = function(){
      try {
        var el = window.google && window.google.search && window.google.search.cse && window.google.search.cse.element && window.google.search.cse.element.getElement('sirajCse');
        if (el) { el.execute(q); return true; }
      } catch(_) {}
      return false;
    };
    if (!execCse()) {
      var prevScript = document.getElementById('sirajGoogleCseScript');
      if (prevScript && prevScript.getAttribute('data-cx') !== cseCx) {
        prevScript.remove();
        prevScript = null;
      }
      if (!prevScript) {
        var sc = document.createElement('script');
        sc.id = 'sirajGoogleCseScript';
        sc.setAttribute('data-cx', cseCx);
        sc.async = true;
        sc.src = 'https://cse.google.com/cse.js?cx=' + encodeURIComponent(cseCx);
        sc.onload = function(){ setTimeout(function(){ execCse(); }, 180); };
        document.head.appendChild(sc);
      } else {
        setTimeout(function(){ execCse(); }, 350);
      }
    }
    return;
  }

  listEl.innerHTML = '<div class="study-gsearch-loading"><span></span><span></span><span></span><div>در حال جستجو در وب...</div></div>';
  try {
    var fetcher = (typeof window.__fetchSirajWebSearch === 'function')
      ? window.__fetchSirajWebSearch
      : null;
    if (!fetcher) throw new Error('search_unavailable');
    var data = await fetcher(q, _studySearchLang);
    var results = Array.isArray(data && data.results) ? data.results : [];
    var searchLinks = Array.isArray(data && data.searchLinks) ? data.searchLinks : [];
    window.__lastStudySearchResults = results;
    if (!results.length && !searchLinks.length) {
      listEl.innerHTML = '<div class="study-gsearch-empty">نتیجه‌ای یافت نشد. با عبارت ساده‌تر یا دکمه «گوگل ↗» امتحان کن.</div>';
      return;
    }
    var html = '';
    if (results.length) {
      html += '<div class="study-gsearch-meta">حدود ' + results.length + ' نتیجه یافت شد برای «' + _escStudyHtml(q) + '»</div>';
      html += results.map(function(r, idx){
        var dom = r.domain || r.source || 'web';
        var favTxt = dom.replace(/^www\./,'').charAt(0).toUpperCase() || 'G';
        return '<article class="study-g-card">' +
          '<div class="study-g-cite">' +
            '<span class="study-g-fav">' + _escStudyHtml(favTxt) + '</span>' +
            '<span class="study-g-dom">' + _escStudyHtml(dom) + '</span>' +
            '<span class="study-g-src">› ' + _escStudyHtml(r.source || 'منبع وب') + '</span>' +
          '</div>' +
          '<a class="study-g-title" href="' + _escStudyHtml(r.url || '#') + '" target="_blank" rel="noopener noreferrer">' + _escStudyHtml(r.title || 'بدون عنوان') + '</a>' +
          (r.snippet ? '<p class="study-g-snippet">' + _escStudyHtml(r.snippet) + '</p>' : '') +
          '<div class="study-g-actions">' +
            '<button type="button" class="study-g-use-btn" onclick="window.__injectStudySearchResult(' + idx + ')">استفاده در دستیار سراج</button>' +
          '</div>' +
        '</article>';
      }).join('');
    }
    if (searchLinks.length) {
      html += '<div class="study-g-ext-links">' + searchLinks.map(function(l){
        return '<a class="study-g-ext-chip" href="' + _escStudyHtml(l.url || '#') + '" target="_blank" rel="noopener noreferrer">' + _escStudyHtml(l.label || 'جستجو') + ' ↗</a>';
      }).join('') + '</div>';
    }
    html += '<div class="study-cse-tip">برای نتایج مستقیم Google Programmable Search، شناسه رایگان CX را در «تنظیمات ← رفتار دستیار» ثبت کن.</div>';
    listEl.innerHTML = html;
  } catch (e) {
    listEl.innerHTML = '<div class="study-gsearch-empty">اتصال جستجو برقرار نشد. از دکمه «گوگل ↗» استفاده کن یا دوباره امتحان کن.</div>';
  }
};

window.__bindStudySearchEvents = function(){
  var inp = document.getElementById('studySearchInput');
  var sug = document.getElementById('studySearchSuggest');
  if (!inp || inp.dataset.gBound === '1') return;
  inp.dataset.gBound = '1';
  inp.addEventListener('input', function(){
    var q = inp.value.trim();
    if (_studySuggestTimer) clearTimeout(_studySuggestTimer);
    if (!q || q.length < 2) {
      if (sug) { sug.innerHTML = ''; sug.classList.remove('open'); }
      return;
    }
    _studySuggestTimer = setTimeout(async function(){
      if (typeof window.__fetchGoogleSuggest !== 'function') return;
      var hl = _studySearchLang === 'ar' ? 'ar' : 'fa';
      var list = await window.__fetchGoogleSuggest(q, hl);
      if (!sug || document.activeElement !== inp) return;
      if (!list || !list.length) { sug.innerHTML = ''; sug.classList.remove('open'); return; }
      sug.innerHTML = list.slice(0, 6).map(function(txt){
        return '<button type="button" class="study-gsug-item"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>' + _escStudyHtml(txt) + '</span></button>';
      }).join('');
      sug.classList.add('open');
      sug.querySelectorAll('.study-gsug-item').forEach(function(btn){
        btn.onmousedown = function(ev){
          ev.preventDefault();
          var val = btn.textContent.trim();
          window.__runStudyGoogleSearch(val);
        };
      });
    }, 180);
  });
  inp.addEventListener('blur', function(){
    setTimeout(function(){ if (sug) sug.classList.remove('open'); }, 150);
  });
};

window.toggleStudyChat = function(initialTab){
  var ex = document.getElementById('studyLeftDrawer');
  if (ex) {
    if (initialTab === 'search' || initialTab === 'ai') {
      window.__switchStudyLeftTab(initialTab);
      return;
    }
    window.closeStudyDrawer('left');
    return;
  }

  var lvlMap = window.__STUDY_LEVEL_MAP || {
    auto: { label: 'خودکار' },
    low: { label: 'کم' },
    medium: { label: 'متوسط' },
    high: { label: 'زیاد' }
  };
  var curLvl = (typeof window.__getStudyThinkingLevel === 'function') ? window.__getStudyThinkingLevel() : 'auto';
  var curMeta = lvlMap[curLvl] || lvlMap.auto;
  var p = document.createElement('div');
  p.id = 'studyLeftDrawer';
  p.className = 'study-drawer study-drawer-left';
  p.innerHTML =
    '<div class="study-drawer-header study-left-header">' +
      '<div class="study-left-switcher" id="studyLeftSwitcher">' +
        '<span class="study-sw-slider"></span>' +
        '<button type="button" class="study-sw-btn active" data-smode="ai" onclick="window.__switchStudyLeftTab(\'ai\')">' +
          '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>' +
          '<span>هوشواره سراج</span>' +
        '</button>' +
        '<button type="button" class="study-sw-btn" data-smode="search" onclick="window.__switchStudyLeftTab(\'search\')">' +
          '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
          '<span>جستجوی گوگل</span>' +
        '</button>' +
      '</div>' +
      '<button class="study-drawer-close" onclick="window.__closeStudyDrawer(\'left\')">✕</button>' +
    '</div>' +
    '<div class="study-pane-stage">' +
      '<div class="study-left-pane study-tab-pane active" id="studyAiPane">' +
        '<div class="study-chat-messages" id="studyChatMessages"></div>' +
        '<div class="study-composer-wrap">' +
          '<div class="study-composer-row">' +
            '<div class="study-input-bar">' +
              '<input type="text" class="study-chat-input" id="studyChatInput" placeholder="سؤالت رو بپرس..." autocomplete="off" oninput="if(window.__updateStudySendBtn)window.__updateStudySendBtn()" onkeydown="if(event.key===\'Enter\')window.__studyChatSend()">' +
              '<div class="thinking-selector click-only study-thinking-selector" id="studyThinkingSelector">' +
                '<div class="mode-pill-toggle thinking-4-wrap study-mode-pill" id="studyModePill" data-mode="' + curLvl + '" role="group" aria-label="شدت تفکر مطالعه">' +
                  '<button type="button" class="thinking-active-btn" onclick="if(window.__toggleStudyThinkingTray)window.__toggleStudyThinkingTray(event)" title="شدت تفکر مطالعه">' +
                    '<span class="tk-dot"></span>' +
                    '<span class="tk-text" id="studyThinkingActiveLabel">' + curMeta.label + '</span>' +
                    '<svg class="tk-caret" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>' +
                  '</button>' +
                  '<div class="thinking-tray">' +
                    '<button type="button" class="tk-opt' + (curLvl==='auto'?' active':'') + '" data-level="auto" onclick="if(window.__setStudyThinkingLevel)window.__setStudyThinkingLevel(\'auto\', event)"><span class="tk-opt-badge"></span><span>خودکار</span></button>' +
                    '<button type="button" class="tk-opt' + (curLvl==='low'?' active':'') + '" id="studyQuickBtn" data-level="low" onclick="if(window.__setStudyThinkingLevel)window.__setStudyThinkingLevel(\'low\', event)"><span class="tk-opt-badge"></span><span>کم</span></button>' +
                    '<button type="button" class="tk-opt' + (curLvl==='medium'?' active':'') + '" data-level="medium" onclick="if(window.__setStudyThinkingLevel)window.__setStudyThinkingLevel(\'medium\', event)"><span class="tk-opt-badge"></span><span>متوسط</span></button>' +
                    '<button type="button" class="tk-opt' + (curLvl==='high'?' active':'') + '" id="studyThinkBtn" data-level="high" onclick="if(window.__setStudyThinkingLevel)window.__setStudyThinkingLevel(\'high\', event)"><span class="tk-opt-badge"></span><span>زیاد</span></button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="send-btn smart-morph-btn stt-mode study-morph-btn" id="studySendBtn" onclick="if(window.__handleStudySmartClick)window.__handleStudySmartClick()" title="نگه دارید و صحبت کنید">' +
              '<span class="morph-icon-slot">' +
                '<svg class="morph-mic-svg" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/><path d="M8 22h8"/></svg>' +
                '<svg class="morph-send-svg" viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9 22 2Z"/></svg>' +
              '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="study-left-pane study-search-pane study-tab-pane" id="studySearchPane">' +
        '<div class="study-gsearch-top">' +
          '<form class="study-gsearch-form" onsubmit="event.preventDefault();window.__runStudyGoogleSearch()">' +
            '<svg class="study-g-logo" viewBox="0 0 24 24"><path d="M21.35 11.1H12v3.7h5.35c-.45 2.4-2.45 4.1-5.35 4.1a6.4 6.4 0 1 1 0-12.8c1.65 0 3.1.62 4.2 1.65l2.7-2.7A10.2 10.2 0 1 0 12 22.2c5.9 0 9.8-4.15 9.8-9.95 0-.4-.04-.8-.08-1.15h-.37z"/></svg>' +
            '<input type="text" id="studySearchInput" class="study-gsearch-input" placeholder="جستجو در گوگل، ویکی‌پدیا و منابع علمی..." autocomplete="off">' +
            '<button type="submit" class="study-gsearch-go" title="جستجو"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>' +
          '</form>' +
          '<div class="study-gsuggest-box" id="studySearchSuggest"></div>' +
          '<div class="study-gsearch-toolbar">' +
            '<div class="research-lang-pills">' +
              '<button type="button" class="research-lang-btn active" data-rlang="auto" onclick="window.__setStudySearchLang(\'auto\',this)">همه</button>' +
              '<button type="button" class="research-lang-btn" data-rlang="fa" onclick="window.__setStudySearchLang(\'fa\',this)">فارسی</button>' +
              '<button type="button" class="research-lang-btn" data-rlang="ar" onclick="window.__setStudySearchLang(\'ar\',this)">عربی</button>' +
            '</div>' +
            '<button type="button" class="research-google-pop" onclick="if(window.openGoogleSidePopup){var el=document.getElementById(\'studySearchInput\');window.openGoogleSidePopup(el?el.value.trim():\'\')}" title="باز کردن نتایج کامل گوگل">گوگل ↗</button>' +
          '</div>' +
        '</div>' +
        '<div class="study-gsearch-results" id="studySearchResults">' +
          '<div class="study-gsearch-empty">موضوع درسی یا واژه را بنویس تا سریع نتایج معتبر را ببینی و مستقیم وارد گفتگو کنی.</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(p);
  if (typeof window.__renderStudyChat === 'function') window.__renderStudyChat();
  if (typeof window.__updateStudySendBtn === 'function') window.__updateStudySendBtn();
  window.__bindStudyHoldStt(document.getElementById('studySendBtn'), document.getElementById('studyChatInput'));
  window.__bindStudySearchEvents();
  requestAnimationFrame(function(){
    if (initialTab === 'search') window.__switchStudyLeftTab('search');
    else window.__syncStudySwitcher(document.getElementById('studyLeftSwitcher'), false);
    requestAnimationFrame(function(){ p.classList.add('open'); });
  });
  setTimeout(function(){
    var i = document.getElementById(initialTab === 'search' ? 'studySearchInput' : 'studyChatInput');
    if (i) i.focus();
  }, 380);
};

window.__switchStudyRightTab = function(tab){
  var _tab = (tab === 'library') ? 'library' : 'tools';
  var drawer = document.getElementById('studyRightDrawer');
  if (!drawer) return;
  drawer.querySelectorAll('.study-sw-btn').forEach(function(b){
    b.classList.toggle('active', b.getAttribute('data-tab') === _tab);
  });
  window.__syncStudySwitcher(document.getElementById('studyRightSwitcher'), true);
  var tp = document.getElementById('studyToolsPane');
  var lp = document.getElementById('studyLibPane');
  if (tp) tp.classList.toggle('active', _tab === 'tools');
  if (lp) lp.classList.toggle('active', _tab === 'library');
};

window.openStudyRightDrawer = function(tab){
  var _tab = (tab === 'library') ? 'library' : 'tools';
  var ex = document.getElementById('studyRightDrawer');
  if (ex) {
    window.__switchStudyRightTab(_tab);
    return;
  }

  var p = document.createElement('div');
  p.id = 'studyRightDrawer';
  p.className = 'study-drawer study-drawer-right';
  p.innerHTML =
    '<div class="study-drawer-header study-left-header">' +
      '<div class="study-left-switcher" id="studyRightSwitcher">' +
        '<span class="study-sw-slider"></span>' +
        '<button type="button" class="study-sw-btn' + (_tab==='tools'?' active':'') + '" data-tab="tools" onclick="window.__switchStudyRightTab(\'tools\')"><svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><span>ابزارک</span></button>' +
        '<button type="button" class="study-sw-btn' + (_tab==='library'?' active':'') + '" data-tab="library" onclick="window.__switchStudyRightTab(\'library\')"><svg viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span>کتابخانه</span></button>' +
      '</div>' +
      '<button class="study-drawer-close" onclick="window.__closeStudyDrawer(\'right\')">✕</button>' +
    '</div>' +
    '<div class="study-pane-stage" id="studyRightBody">' +
      '<div class="study-drawer-body study-tab-pane' + (_tab==='tools'?' active':'') + '" id="studyToolsPane">' +
        '<div class="study-tools-grid">' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'اعراب\')"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg><div class="stc-title">اعراب</div><div class="stc-desc">تجزیه و ترکیب</div></div>' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'تحلیل بیت\')"><svg viewBox="0 0 24 24"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/></svg><div class="stc-title">تحلیل بیت</div><div class="stc-desc">ادبی و بلاغی</div></div>' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'قواعد\')"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><div class="stc-title">قواعد</div><div class="stc-desc">نکات دستوری</div></div>' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'ترجمه\')"><svg viewBox="0 0 24 24"><path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12"/><path d="M9 5v14"/><path d="M15 5v14"/><path d="M21 5v14"/></svg><div class="stc-title">ترجمه</div><div class="stc-desc">عربی به فارسی</div></div>' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'تمرین\')"><svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg><div class="stc-title">تمرین ساز</div><div class="stc-desc">آزمون شخصی</div></div>' +
          '<div class="study-tool-card" onclick="window.__studyTool(\'واژه\')"><svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg><div class="stc-title">واژه جدید</div><div class="stc-desc">کلمه یاد بگیر</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="study-drawer-body study-tab-pane' + (_tab==='library'?' active':'') + '" id="studyLibPane">' +
        '<div class="study-lib-upload-row">' +
          '<label class="study-lib-upload-btn">' +
            '<input type="file" id="studyLibFileInput" accept=".pdf,.epub,.txt,.doc,.docx,.jpg,.png" multiple style="display:none">' +
            '<svg viewBox="0 0 24 24" class="study-btn-ico"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
            '<span>آپلود کتاب</span>' +
          '</label>' +
        '</div>' +
        '<div class="study-lib-list" id="studyLibList"></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(p);
  var fi = document.getElementById('studyLibFileInput');
  if (fi && typeof window.__handleStudyBookUpload === 'function') fi.onchange = window.__handleStudyBookUpload;
  if (typeof window.__renderStudyLibraryList === 'function') window.__renderStudyLibraryList();
  requestAnimationFrame(function(){
    window.__syncStudySwitcher(document.getElementById('studyRightSwitcher'), false);
    requestAnimationFrame(function(){ p.classList.add('open'); });
  });
};

window.renderStudyRightContent = function(tab){
  window.__switchStudyRightTab(tab);
};

window.__studyTool = function(topic){
  var prompts = {
    'اعراب': 'اعراب، نقش و تحلیل صرفی و نحوی این عبارت را بگو: ',
    'تحلیل بیت': 'این بیت عربی را از نظر معنی، آرایه‌های بلاغی و نکات ادبی تحلیل کن: ',
    'قواعد': 'این قاعده یا نکته دستوری عربی را ساده و با مثال توضیح بده: ',
    'ترجمه': 'این متن را با معانی دقیق به فارسی روان ترجمه کن: ',
    'تمرین': 'از مبحثی که الان می‌خوانم ۳ تمرین یا سؤال تستی/تشریحی با پاسخ بساز: ',
    'واژه': 'معنی، ریشه، باب و هم‌خانواده‌های این واژه عربی را بگو: '
  };
  if (!document.getElementById('studyLeftDrawer') && typeof window.toggleStudyChat === 'function') {
    window.toggleStudyChat('ai');
  } else if (typeof window.__switchStudyLeftTab === 'function') {
    window.__switchStudyLeftTab('ai');
  }
  setTimeout(function(){
    var inp = document.getElementById('studyChatInput');
    if (inp) {
      inp.value = prompts[topic] || (topic + ': ');
      if (typeof window.__updateStudySendBtn === 'function') window.__updateStudySendBtn();
      inp.focus();
    }
  }, 160);
};

window.toggleStudyTools = function(){ window.openStudyRightDrawer('tools'); };
window.toggleStudyLibrary = function(){ window.openStudyRightDrawer('library'); };
