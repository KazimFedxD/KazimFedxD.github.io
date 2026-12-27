(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,22497,a=>{"use strict";var s=a.i(17919),t=a.i(21298);let e=`
<div class="monitor" id="monitor">
  <div class="nameplate-wrap">
    <div class="nameplate">FX SYSTEMS</div>
    <div class="model-label">FX-01<span class="model-description"> / FEDXD WORKSTATION</span></div>
  </div>

  <div class="screen-frame">
    <div class="screen" id="screen">
      <div class="crt-inner">
        <canvas id="crtCanvas" aria-hidden="true"></canvas>
        <input class="typecatcher" id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Console input" />

        <section class="boot-hub" id="bootHub" aria-label="FX-01 Workstation Standby">
          <div class="boot-hub-card">
            <div class="boot-hub-top">
              <span class="boot-hub-badge"><span class="boot-hub-dot" aria-hidden="true"></span>FX-01 STANDBY \xb7 REMOTE-READY</span>
              <span class="boot-hub-loc">Karachi, Pakistan (PKT UTC+5)</span>
            </div>

            <h1 class="boot-hub-title">Kazim Abbas <span class="boot-hub-handle">(FedxD)</span></h1>
            <p class="boot-hub-role">Backend &amp; Applied-AI Engineer \xb7 BSE Software Engineering, Bahria University Karachi Campus</p>

            <p class="boot-hub-summary">
              I engineer production backends in Python, Django, and PostgreSQL alongside voice-first AI pipelines (Deepgram, Groq, ElevenLabs) and Linux desktop tooling — including <strong>TeachBack</strong> (Best Use of AI, AI Preneur &apos;26) and <strong>Skyntel</strong> (2nd Place, NASA Space Apps Challenge Karachi 2025). Open to remote backend roles and freelance backend/AI engineering work.
            </p>

            <div class="boot-hub-actions">
              <button type="button" class="boot-hub-pwr" id="bootHubPower">
                <span class="boot-hub-pwr-dot" aria-hidden="true"></span>
                <span>Power On FX-01 Desktop</span>
              </button>
              <a class="boot-hub-cta" href="/hire">Hire Me</a>
              <a class="boot-hub-cta boot-hub-cta-ghost" href="/resume.pdf">Resume (PDF)</a>
            </div>

            <nav class="boot-hub-nav" aria-label="Primary portfolio sections">
              <a href="/about">About</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/projects">Projects</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/skills">Skills</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/experience">Experience</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/education">Education</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/achievements">Awards</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/blog">Blog</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/contact">Contact</a>
              <span class="boot-hub-sep" aria-hidden="true">/</span>
              <a href="/portfolio">Portfolio Hub</a>
            </nav>

            <div class="boot-hub-foot">
              <span class="boot-hub-hint">Press <strong>POWER</strong> on the right bezel or click <strong>Power On</strong> above to boot the interactive retro CRT desktop.</span>
              <nav class="boot-hub-legal" aria-label="Legal and feeds">
                <a href="/privacy">Privacy</a>
                <a href="/tos">Terms</a>
                <a href="/rss.xml">RSS</a>
              </nav>
            </div>
          </div>
        </section>

        <div class="desktop" id="desktop">
          <div class="mobile-statusbar" id="mobileStatusbar" aria-hidden="true">
            <span class="msb-time" id="msbTime">--:--</span>
            <span class="msb-icons">
              <span class="icon-mask icon-signal"></span>
              <span class="icon-mask icon-battery"></span>
            </span>
          </div>

          <div class="dicons">
            <div class="dicon" data-app="term" tabindex="0" role="button">
              <div class="glyph icon-terminal"></div><span>Terminal</span>
            </div>
            <a class="dicon" href="/about" data-app="about">
              <div class="glyph icon-user"></div><span>About Me</span>
            </a>
            <a class="dicon" href="/projects" data-app="projects">
              <div class="glyph icon-code"></div><span>Projects</span>
            </a>
            <a class="dicon" href="/blog" data-app="blog">
              <div class="glyph icon-blog"></div><span>Blog</span>
            </a>
            <a class="dicon" href="/contact" data-app="contact">
              <div class="glyph icon-mail"></div><span>Contact</span>
            </a>
            <a class="dicon" href="/hire" data-app="hire">
              <div class="glyph icon-briefcase"></div><span>Hire Me</span>
            </a>
            <a class="dicon" href="/resume.pdf" data-app="resume">
              <div class="glyph icon-resume"></div><span>Resume</span>
            </a>
            <a class="dicon" href="/privacy" data-app="legal">
              <div class="glyph icon-legal"></div><span>Legal</span>
            </a>
            <div class="dicon" data-app="files" tabindex="0" role="button">
              <div class="glyph icon-folder"></div><span>My Files</span>
            </div>
            <div class="dicon" data-app="minesweeper" tabindex="0" role="button">
              <div class="glyph icon-bomb"></div><span>Minesweeper</span>
            </div>
            <div class="dicon" data-app="snake" tabindex="0" role="button">
              <div class="glyph icon-snake"></div><span>Snake</span>
            </div>
            <div class="dicon" data-app="tictactoe" tabindex="0" role="button">
              <div class="glyph icon-grid-3x3"></div><span>Tic-Tac-Toe</span>
            </div>
            <div class="dicon" data-app="2048" tabindex="0" role="button">
              <div class="glyph icon-grid-2x2"></div><span>2048</span>
            </div>
            <div class="dicon" data-app="pong" tabindex="0" role="button">
              <div class="glyph icon-target"></div><span>Pong</span>
            </div>
            <div class="dicon" data-app="memory" tabindex="0" role="button">
              <div class="glyph icon-card"></div><span>Memory Match</span>
            </div>
            <div class="dicon" data-app="simon" tabindex="0" role="button">
              <div class="glyph icon-repeat"></div><span>Simon Says</span>
            </div>
          </div>

          <div class="windows" id="windows"></div>

          <div class="rootmenu" id="rootmenu">
            <button data-app="term">Terminal</button>
            <button data-app="about">About Me</button>
            <button data-app="projects">Projects</button>
            <button data-app="blog">Blog</button>
            <button data-app="contact">Contact</button>
            <button data-app="hire">Hire Me</button>
            <button data-app="resume">Resume</button>
            <button data-app="legal">Legal</button>
            <button data-app="files">My Files</button>
            <button data-app="minesweeper">Minesweeper</button>
            <button data-app="snake">Snake</button>
            <button data-app="tictactoe">Tic-Tac-Toe</button>
            <button data-app="2048">2048</button>
            <button data-app="pong">Pong</button>
            <button data-app="memory">Memory Match</button>
            <button data-app="simon">Simon Says</button>
            <hr>
            <button id="shutdownBtn">Shut Down…</button>
          </div>

          <div class="panel">
            <div class="menubtn" id="menubtn">:: FX</div>
            <div class="tasklist" id="tasklist"></div>
            <div class="clock" id="clock">--:--</div>
          </div>
        </div>

        <div class="fx-splash" id="fxSplash" aria-hidden="true">
          <div class="fx-splash-inner">
            <div class="fx-logo">Fx</div>
            <div class="fx-subtitle">FEDXD WORKSTATION</div>
            <div class="fx-progress-track">
              <div class="fx-progress-fill" id="fxSplashBar"></div>
            </div>
            <div class="fx-splash-status" id="fxSplashStatus">Loading desktop environment...</div>
          </div>
        </div>

        <button type="button" class="boot-skip" id="bootSkip" aria-label="Skip boot sequence" hidden>
          Skip Boot &raquo;
        </button>
      </div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl-group"><div class="knob" aria-hidden="true"></div><span class="ctrl-label">BRIGHT</span></div>
    <div class="ctrl-group"><div class="knob b2" aria-hidden="true"></div><span class="ctrl-label">CONTRAST</span></div>
    <div class="ctrl-group ctrl-group-power">
      <button class="pwr" id="pwr" type="button" aria-label="Power">
        <span class="icon-mask icon-power" aria-hidden="true"></span>
        <span class="ring" id="pwrring" aria-hidden="true"></span>
      </button>
      <span class="ctrl-label">POWER</span>
    </div>
  </div>
</div>
`;a.s(["BoxComputer",0,function(){let n=(0,t.useRef)(null);return(0,t.useEffect)(()=>{let s,t=n.current;if(!t)return;let e=!1,i=null,o=(n,o,d)=>{if(e||i)return;let l=t.querySelector("#bootHubPower");if(l){l.disabled=!0;let a=l.querySelector("span:last-child");a&&(a.textContent="Booting FX-01...")}i=a.A(82408).then(({initBoxComputer:a})=>{e||(s=a(t,{autoPowerOn:!0,initialApp:n??null,initialProject:o??null,initialPost:d??null}))}).catch(()=>{if(i=null,l){l.disabled=!1;let a=l.querySelector("span:last-child");a&&(a.textContent="Power On FX-01 Desktop")}})},d=t.querySelector("#pwr"),l=t.querySelector("#bootHubPower"),c=()=>o();d?.addEventListener("click",c,{once:!0}),l?.addEventListener("click",c,{once:!0});try{let a=new URLSearchParams(window.location.search),s=a.get("app"),t=a.get("project"),e=a.get("post");s&&o(s,t,e)}catch{}return()=>{e=!0,d?.removeEventListener("click",c),l?.removeEventListener("click",c),s?.()}},[]),(0,s.jsx)("div",{id:"main-content",className:"rm-machine",ref:n,dangerouslySetInnerHTML:{__html:e}})}],22497)},82408,a=>{a.v(s=>Promise.all(["static/chunks/12go76mbbfj5d.js","static/chunks/3g23gtbxz8zzs.css"].map(s=>a.l(s))).then(()=>s(18557)))}]);