import type { BlogPost } from "./types"

export const teachbackVoicePost: BlogPost = {
  slug: "voice-first-ai-dialogue-django-channels",
  title: "Building a Real-Time Voice-First AI Dialogue Loop with Django Channels, Deepgram, Groq, and ElevenLabs",
  shortTitle: "Voice AI Loops with Django Channels",
  description:
    "Architecture guide by Kazim Abbas (FedxD): real-time voice-first AI dialogue using Django Channels WebSockets, Redis, Deepgram STT, Groq, and ElevenLabs.",
  leadAnswer:
    "A responsive voice-first AI loop requires persistent bidirectional transport rather than request-response HTTP. In TeachBack, Django Channels over ASGI coordinates a WebSocket session backed by Redis, streaming learner audio to Deepgram for transcription, routing conversational turns to Groq for Socratic interruptions, and returning synthesized ElevenLabs speech alongside asynchronous multi-dimensional evaluations.",
  category: "Backend & Voice AI",
  datePublished: "2026-11-12",
  dateModified: "2026-12-15",
  readingTimeMinutes: 11,
  keywords: [
    "Django Channels",
    "WebSockets",
    "Deepgram STT",
    "Groq LLM",
    "ElevenLabs TTS",
    "Voice AI Architecture",
    "ASGI",
    "Redis",
    "TeachBack",
    "Kazim Abbas",
  ],
  ogImage: "/og/blog/voice-first-ai-dialogue-django-channels.png",
  relatedProjects: [
    {
      slug: "teachback",
      label: "TeachBack case study",
      context: "The Best Use of AI (AI Preneur '26) voice-first learning platform where this pipeline runs.",
    },
    {
      slug: "voicematter",
      label: "VoiceMatter Linux dictation daemon",
      context: "Applying Deepgram Nova-3 and LLM editing to low-latency Wayland desktop dictation.",
    },
    {
      slug: "fullstack-template",
      label: "Full-Stack Template (Django 5.2 + React 19)",
      context: "The 7-service Docker, Nginx, PostgreSQL, Redis, and Celery base layer TeachBack builds on.",
    },
  ],
  relatedPosts: [
    {
      slug: "custom-lexer-parser-python-serialization",
      label: "Designing a Hand-Built Lexer, Parser, and Type-Safe Object Serializer in Pure Python",
    },
    {
      slug: "dual-surface-nextjs-static-export-portfolio",
      label: "Engineering a Dual-Surface Portfolio: Interactive Retro-OS and Zero-JS Static HTML",
    },
  ],
  sections: [
    {
      id: "why-http-breaks-for-voice-ai",
      heading: "Why Standard HTTP Request-Response Breaks Down in Voice-First AI",
      directAnswer:
        "Standard REST endpoints serialize voice turns into blocking upload, transcribe, generate, and synthesize stages, inflating turn latency past conversational tolerance. Full-duplex WebSockets over RFC 6455 let the client stream audio frames continuously while the Django Channels ASGI server pushes partial transcripts, interruption triggers, and audio replies over one connection.",
      paragraphs: [
        "When we started designing TeachBack — the learning platform where a student teaches a concept aloud while an AI student listens, interrupts with clarifying questions, and scores the explanation — our earliest prototype used conventional Django REST Framework endpoints. The browser recorded an audio blob, sent a multipart POST request, waited for speech-to-text, waited for the LLM, waited for text-to-speech, and finally returned a JSON payload pointing to an audio buffer.",
        "That request-response shape fails immediately under real human speech. In a genuine teaching conversation, the listener does not wait passively for a three-minute monologue to finish before reacting. If a student skips a prerequisite definition or contradicts an earlier step, a real student interrupts mid-explanation. With stateless HTTP POST turns, the server has no channel to push an interruption while the microphone is still open, and every turn pays repeated TLS, authentication, and connection-setup overhead.",
        "Switching the session transport to WebSockets (defined in RFC 6455) inside Django Channels solved both problems simultaneously. Because WebSockets upgrade an HTTP/1.1 handshake into a persistent, full-duplex TCP frame stream, both binary audio chunks and lightweight JSON control events can travel concurrently without polling.",
      ],
      table: {
        caption: "Transport trade-offs evaluated for TeachBack real-time voice dialogue",
        headers: ["Transport", "Directionality", "Interruption Support", "Django Fit", "Verdict for TeachBack"],
        rows: [
          [
            "HTTP POST + Polling",
            "Half-duplex per turn",
            "None during recording",
            "Native DRF",
            "Rejected — high latency and no mid-turn server push",
          ],
          [
            "Server-Sent Events (SSE)",
            "Server-to-client push only",
            "Requires separate POST upload channel",
            "StreamingHttpResponse",
            "Rejected — splits audio uplink and event downlink",
          ],
          [
            "WebSockets (RFC 6455)",
            "Full-duplex binary + text frames",
            "Native mid-stream server push",
            "Django Channels + ASGI (Daphne/Uvicorn)",
            "Selected — single authenticated socket per teaching session",
          ],
          [
            "WebRTC Data/Media",
            "Peer-to-peer UDP media",
            "Lowest possible transport jitter",
            "Requires TURN/SFU media infra",
            "Deferred — overkill when server already relays to STT/TTS APIs",
          ],
        ],
      },
      citations: [
        { label: "RFC 6455 — The WebSocket Protocol (IETF)", url: "https://datatracker.ietf.org/doc/html/rfc6455" },
        { label: "Django Channels Documentation — Consumers & ASGI", url: "https://channels.readthedocs.io/en/latest/topics/consumers.html" },
      ],
    },
    {
      id: "seven-service-topology",
      heading: "Separating Real-Time ASGI Traffic from Background Evaluation Workers",
      directAnswer:
        "Never run slow rubric scoring or email tasks inside a WebSocket consumer event loop. TeachBack isolates responsibilities across seven containerized services: Nginx routes REST and WebSocket upgrades, Django 5.2 plus Channels handles live sessions, PostgreSQL 16 stores session history, Redis 7 powers channel layers and broker queues, and Celery computes evaluations asynchronously.",
      paragraphs: [
        "One of the most common mistakes in Python async backends is treating an ASGI worker like a general-purpose compute pool. When an `AsyncWebsocketConsumer` blocks on heavy database aggregations, PDF/report formatting, or multi-prompt rubric grading, every other active WebSocket sharing that event loop experiences audio jitter and delayed heartbeats.",
        "To keep the live voice loop crisp, TeachBack inherits the containerized multi-service layout we originally hardened in our Full-Stack Template. Nginx sits at the edge, terminating TLS and routing `/api/` HTTP traffic to standard WSGI/ASGI handlers while forwarding `/ws/` upgrades with `Upgrade` and `Connection` headers straight to Django Channels. Inside the backend, PostgreSQL 16 persists users, topics, transcripts, and evaluation scores, while Redis 7 pulls double duty as both the Channels layer and the Celery message broker.",
        "Measured across our TeachBack bundle telemetry, this split keeps average REST API response time around ~150ms, initial frontend page load under 2 seconds (with a ~150 kB production bundle and desktop Lighthouse score of 95 / mobile 88), and prevents end-of-session evaluation bursts from starving active voice sockets.",
      ],
      numberedSteps: [
        "Browser authenticates via JWT httpOnly cookies (with automatic token refresh) and initiates a WebSocket upgrade to `/ws/session/<session_id>/` through Nginx.",
        "Django Channels validates session ownership inside `connect()`, binds the socket to a Redis-backed channel group, and opens the session state machine.",
        "As the student speaks, audio frames and speech-boundary markers stream over the socket to the backend consumer, which relays audio to Deepgram for speech-to-text.",
        "Finalized utterance chunks are appended to the session transcript buffer and evaluated by a fast Groq LLM prompt that decides whether to listen silently, ask a focused clarifying question, or challenge a gap in reasoning.",
        "When the AI student decides to speak, the backend sends the concise question to ElevenLabs TTS and streams the audio response + caption event back over the open WebSocket.",
        "When the learner ends the session, the consumer commits the complete transcript to PostgreSQL and enqueues a Celery task to compute multi-dimensional scores (clarity, structure, coverage, accuracy) without blocking the socket.",
      ],
      subsections: [
        {
          heading: "Nginx WebSocket Upgrade Configuration Without Dropped Idle Connections",
          paragraphs: [
            "By default, Nginx proxies HTTP/1.0 upstream and closes idle connections after 60 seconds. During a thoughtful pause where a student organizes a whiteboard explanation, a 60-second proxy timeout silently tears down the WebSocket and loses conversational rhythm. Explicitly forcing HTTP/1.1, passing `Upgrade` and `Connection` headers, and raising `proxy_read_timeout` alongside application-level ping/pong keepalives prevents mid-session disconnects.",
          ],
          codeBlock: {
            language: "nginx",
            caption: "Nginx reverse proxy block for Django Channels WebSocket upgrades",
            code: `location /ws/ {
    proxy_pass http://django_asgi;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}`,
          },
        },
      ],
      citations: [
        { label: "Nginx Official Docs — WebSocket Proxying", url: "https://nginx.org/en/docs/http/websocket.html" },
        { label: "ASGI Specification (Django Software Foundation)", url: "https://asgi.readthedocs.io/en/latest/" },
      ],
    },
    {
      id: "consumer-state-machine",
      heading: "Structuring the Django Channels Consumer as an Explicit State Machine",
      directAnswer:
        "Voice dialogue breaks when audio chunks arrive while the AI is still speaking or mid-generation. Modeling the consumer with explicit states (`LISTENING`, `THINKING`, `SPEAKING`, `EVALUATING`) and guarding transitions with an `asyncio.Lock` prevents overlapping TTS responses, duplicate LLM calls, and race conditions when a learner cuts off the AI.",
      paragraphs: [
        "Early voice demos often fire an LLM call on every transcription finalization event. In practice, natural speech produces fragmented utterances: a speaker says one clause, pauses for 600 milliseconds to think, and finishes the sentence. Without a state machine and turn-debouncing window, the backend dispatches two overlapping LLM calls and plays two synthesized voices on top of each other.",
        "Inside TeachBack's `AsyncWebsocketConsumer`, every session maintains an explicit state enum and a turn token counter. When an utterance lands while the session is in `LISTENING`, the consumer transitions to `THINKING`, increments the turn token, and launches the LLM + TTS pipeline as a cancellable `asyncio.Task`. If the user explicitly triggers barge-in (speaking again or tapping interrupt), we cancel the in-flight task, bump the turn token so stale chunks are ignored, and immediately return to `LISTENING`.",
      ],
      codeBlock: {
        language: "python",
        caption: "Simplified async state-machine consumer pattern for voice-first sessions",
        code: `import asyncio
import json
from enum import Enum
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async


class TurnState(str, Enum):
    LISTENING = "listening"
    THINKING = "thinking"
    SPEAKING = "speaking"
    EVALUATING = "evaluating"


class TeachSessionConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.session_id = self.scope["url_route"]["kwargs"]["session_id"]
        self.state = TurnState.LISTENING
        self.turn_token = 0
        self.active_task: asyncio.Task | None = None
        self.transcript_buffer: list[dict] = []

        if not await self._user_owns_session():
            await self.close(code=4403)
            return

        await self.accept()
        await self.send_state(TurnState.LISTENING)

    async def receive(self, text_data=None, bytes_data=None):
        if bytes_data:
            await self._forward_audio_chunk(bytes_data)
            return

        if not text_data:
            return
        payload = json.loads(text_data)
        event = payload.get("type")

        if event == "barge_in":
            await self._cancel_active_turn()
        elif event == "utterance_final":
            text = (payload.get("text") or "").strip()
            if text:
                await self._handle_learner_utterance(text)
        elif event == "end_session":
            await self._finalize_and_enqueue_evaluation()

    async def _cancel_active_turn(self):
        self.turn_token += 1
        if self.active_task and not self.active_task.done():
            self.active_task.cancel()
        self.state = TurnState.LISTENING
        await self.send_state(self.state)

    async def _handle_learner_utterance(self, text: str):
        self.transcript_buffer.append({"role": "student", "text": text})
        self.turn_token += 1
        token = self.turn_token
        self.state = TurnState.THINKING
        await self.send_state(self.state)
        self.active_task = asyncio.create_task(self._run_ai_turn(token))

    async def _run_ai_turn(self, token: int):
        try:
            decision = await self._query_groq_student(self.transcript_buffer)
            if token != self.turn_token or not decision.should_interrupt:
                self.state = TurnState.LISTENING
                await self.send_state(self.state)
                return

            self.state = TurnState.SPEAKING
            await self.send_state(self.state)
            await self.send(text_data=json.dumps({
                "type": "ai_question",
                "text": decision.question,
            }))

            async for audio_frame in self._stream_elevenlabs_tts(decision.question):
                if token != self.turn_token:
                    return
                await self.send(bytes_data=audio_frame)

            self.transcript_buffer.append({"role": "ai_student", "text": decision.question})
        except asyncio.CancelledError:
            return
        finally:
            if token == self.turn_token:
                self.state = TurnState.LISTENING
                await self.send_state(self.state)

    async def send_state(self, state: TurnState):
        await self.send(text_data=json.dumps({"type": "state", "state": state.value}))

    @database_sync_to_async
    def _user_owns_session(self) -> bool:
        # Verify authenticated user from Channels middleware against PostgreSQL
        user = self.scope.get("user")
        return bool(user and user.is_authenticated)`,
      },
      subsections: [
        {
          heading: "Keeping ORM Queries Out of the Event Loop",
          paragraphs: [
            "Django's ORM executes synchronous database I/O unless you use Django 5's native async QuerySet methods (`aget`, `acreate`, `asave`) or wrap legacy queries with `database_sync_to_async`. Calling a blocking `Session.objects.get(...)` directly inside `async def receive()` freezes the entire ASGI worker thread while PostgreSQL responds. In Django 5.2, preferring native `aget()`/`acreate()` for simple lookups and reserving `database_sync_to_async` for multi-table transactions keeps the loop non-blocking and avoids thread-pool exhaustion.",
          ],
        },
      ],
      citations: [
        { label: "Django 5.2 Official Docs — Asynchronous Support", url: "https://docs.djangoproject.com/en/5.2/topics/async/" },
      ],
    },
    {
      id: "tuning-stt-llm-tts-latency",
      heading: "Taming End-to-End Latency Across Deepgram, Groq, and ElevenLabs",
      directAnswer:
        "Voice-AI latency is the sum of endpointing delay, STT finalization, LLM time-to-first-token, and TTS time-to-first-byte. You cut perceived delay in half by keeping interruption prompts short and strictly structured, using fast inference on Groq for live turns, and reserving deeper multi-pass evaluation prompts for background Celery jobs after the call ends.",
      paragraphs: [
        "Every provider in a voice-first stack adds a distinct latency slice. If you treat all three stages sequentially without budgeting milliseconds, an awkward three-to-five-second silence appears after every sentence the learner speaks. That silence breaks the illusion of teaching an attentive student.",
        "In our architecture, we split LLM work into two completely separate budgets. The **live interruption model** (running on Groq for minimal time-to-first-token) receives only the topic goal, a rolling window of recent transcript turns, and a compact JSON contract: `{ should_interrupt: boolean, question: string }`. Its system prompt caps questions at one to two crisp spoken sentences — because long prose responses multiply both LLM generation time and ElevenLabs synthesis latency.",
        "Meanwhile, Deepgram's streaming speech-to-text handles noisy microphone audio and multilingual phrasing with `smart_format` enabled so downstream prompts receive punctuated clauses rather than raw token streams. On the synthesis side, requesting streamed audio chunks from ElevenLabs allows the React client to start playback as soon as the first frames arrive rather than buffering an entire MP3 file.",
        "For the end-of-session **evaluation rubric** — scoring clarity, conceptual coverage, logical structure, and identifying blind spots — latency tolerance is several seconds rather than 400 milliseconds. Moving that work into a Celery task means we can pass the full transcript and structured rubric without compromising live voice speed.",
      ],
      bullets: [
        "Keep live-turn LLM outputs under 35 spoken words so TTS synthesis and human listening stay snappy.",
        "Send a lightweight `{ type: 'state', state: 'thinking' }` WebSocket frame immediately on utterance boundary so the UI animates within 20ms instead of appearing frozen.",
        "Deduplicate and bound transcript context in memory so a 20-minute teaching session does not grow prompt token latency linearly.",
        "Handle external API timeouts explicitly: if ElevenLabs fails or throttles, still deliver the text caption over the WebSocket so the session degrades gracefully instead of stalling.",
      ],
      citations: [
        { label: "Deepgram API Documentation — Live Streaming Audio", url: "https://developers.deepgram.com/docs/getting-started-with-live-streaming-audio" },
        { label: "ElevenLabs API Documentation — Text-to-Speech Streaming", url: "https://elevenlabs.io/docs/api-reference/text-to-speech/stream" },
      ],
    },
    {
      id: "client-audio-capture-and-playback",
      heading: "Browser Audio Capture, Voice Activity Endpointing, and Echo-Safe Playback",
      directAnswer:
        "Server latency tuning means nothing if the browser feeds 2-second buffered blobs or triggers the microphone on its own speaker output. Using Web Audio / MediaRecorder with small 250ms timeslices, explicit echo cancellation constraints, and a client-side playback queue that mutes uplink during AI speech eliminates self-interruption loops.",
      paragraphs: [
        "Most backend engineers underestimate how much conversational reliability depends on the first 50 lines of browser audio capture code. When TeachBack runs in Chrome, Firefox, or Safari without headphones, the user's laptop speakers play ElevenLabs audio straight back into the built-in microphone. If the client keeps forwarding uplink PCM or Opus chunks while the AI is speaking, Deepgram faithfully transcribes the AI's own question and triggers an endless feedback loop.",
        "We prevent acoustic self-triggering with a two-layer defense. First, we request `getUserMedia` with explicit browser audio-processing constraints (`echoCancellation: true`, `noiseSuppression: true`, `autoGainControl: true`) and stream compact 250ms chunks rather than multi-second blobs. Second, the React session controller respects the server's `TurnState` transitions: while the state is `SPEAKING`, the client holds microphone uplink frames locally unless the user clicks the explicit interrupt button (or exceeds a calibrated barge-in RMS energy threshold on headset setups).",
        "On the downlink side, WebSocket binary frames from ElevenLabs arrive asynchronously and vary in byte length. Playing each chunk immediately with ad-hoc `Audio` elements creates audible clicks between buffers. Instead, decoding incoming chunks into a lightweight FIFO playback queue backed by the Web Audio API (`AudioContext`) ensures gapless speech playback and lets `barge_in` stop active `AudioBufferSourceNode` instances in under 10 milliseconds.",
      ],
      codeBlock: {
        language: "typescript",
        caption: "Client-side microphone constraints and turn-aware WebSocket uplink guard",
        code: `export async function openVoiceStream(
  socket: WebSocket,
  getTurnState: () => "listening" | "thinking" | "speaking" | "evaluating",
) {
  const media = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  })

  const recorder = new MediaRecorder(media, {
    mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm",
  })

  recorder.ondataavailable = async (event) => {
    if (event.data.size === 0 || socket.readyState !== WebSocket.OPEN) return
    // Gate uplink while AI is speaking to prevent acoustic feedback loops
    if (getTurnState() !== "listening") return
    const buffer = await event.data.arrayBuffer()
    socket.send(buffer)
  }

  // 250ms slices keep framing overhead low while preserving responsive endpointing
  recorder.start(250)

  return () => {
    if (recorder.state !== "inactive") recorder.stop()
    media.getTracks().forEach((track) => track.stop())
  }
}`,
      },
      subsections: [
        {
          heading: "Comparing Local Desktop Audio (VoiceMatter) vs. Browser WebSockets (TeachBack)",
          paragraphs: [
            "Building VoiceMatter — our Arch Linux press-to-record dictation daemon — highlighted how different native Linux audio pipelines are from browser WebSockets. On desktop Linux, `sounddevice` (PortAudio) captures raw 16-bit mono PCM straight from PipeWire / WirePlumber without codec re-encoding, and a local Unix domain socket (`AF_UNIX`) dispatches KDE Plasma global hotkeys (`F8`/`F9`/`Esc`) in sub-millisecond time. On the web, browser security boundaries force MediaRecorder + Opus framing over TLS WebSockets, making explicit chunk-size discipline and reconnect state recovery essential.",
          ],
        },
      ],
      citations: [
        { label: "MDN Web Docs — MediaDevices.getUserMedia() Constraints", url: "https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia" },
        { label: "W3C Web Audio API Specification", url: "https://www.w3.org/TR/webaudio/" },
      ],
    },
    {
      id: "lessons-and-next-steps",
      heading: "Production Hardening Lessons from Shipping Voice AI Under Hackathon & Real-World Load",
      directAnswer:
        "Voice demos rarely fail on the happy path; they fail on microphone permissions, stale JWT cookies on WebSocket reconnects, and abrupt tab closes. Shipping reliably requires explicit reconnect backoff, idempotent session finalization in PostgreSQL, and clean teardown of upstream STT sockets in `disconnect()`.",
      paragraphs: [
        "Building TeachBack for AI Preneur '26 (where it won Best Use of AI) and then applying the same Deepgram + LLM discipline to VoiceMatter on Arch Linux taught us that operational hygiene matters more than clever prompt tricks. Three production failure modes showed up immediately once real users tested the platform:",
        "First, **stale auth on WebSocket reconnects**. Because TeachBack uses short-lived JWT httpOnly cookies refreshed by the REST layer, a dropped Wi-Fi connection ten minutes into a session can trigger a WebSocket reconnect with an expired access cookie. Solving this requires refreshing the session token via HTTP before re-opening the socket, rather than spinning in an infinite 403 reconnect loop.",
        "Second, **leaked upstream STT connections**. If a user closes their browser tab mid-sentence without clicking End Session, `disconnect()` must reliably close any upstream Deepgram socket and cancel pending `asyncio.Task` handles inside a `try/finally` block, otherwise orphaned streams continue accruing API minutes.",
        "Third, **idempotent evaluation triggers**. Network retries can deliver duplicate `end_session` events. Guarding evaluation creation with a PostgreSQL status transition (`ACTIVE → EVALUATING`) ensures Celery only grades each session once.",
        "If your team is building a Django backend, real-time WebSocket service, or voice-first AI pipeline and wants hands-on engineering help, check out my hiring page or browse the full TeachBack case study.",
      ],
      bullets: [
        "Always close upstream STT/TTS clients and cancel `asyncio.Task` objects inside `AsyncWebsocketConsumer.disconnect()`.",
        "Guard Celery grading tasks with atomic database state transitions so retries never double-bill LLM API calls.",
        "Measure real end-to-end audio-to-audio latency with client timestamps rather than trusting vendor average claims.",
      ],
    },
  ],
  references: [
    { label: "IETF RFC 6455 — The WebSocket Protocol", url: "https://datatracker.ietf.org/doc/html/rfc6455" },
    { label: "Django 5.2 Documentation — Asynchronous Support", url: "https://docs.djangoproject.com/en/5.2/topics/async/" },
    { label: "Django Channels Documentation — Consumers", url: "https://channels.readthedocs.io/en/latest/topics/consumers.html" },
    { label: "Nginx Official Documentation — WebSocket Proxying", url: "https://nginx.org/en/docs/http/websocket.html" },
    { label: "Deepgram Developer Docs — Live Streaming STT", url: "https://developers.deepgram.com/docs/getting-started-with-live-streaming-audio" },
    { label: "ElevenLabs Developer Docs — Streaming TTS", url: "https://elevenlabs.io/docs/api-reference/text-to-speech/stream" },
  ],
}
