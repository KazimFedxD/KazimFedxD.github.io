import type { BlogPost } from "./types"

export const intrusionDetectionHardwarePost: BlogPost = {
  slug: "offline-ai-intrusion-detection-arduino-esp8266",
  title:
    "Building an Offline, AI-Verified Intrusion Detection System with Arduino, ESP8266, and CPU-Only Vision",
  shortTitle: "Offline AI Intrusion Detection Guide",
  description:
    "Hardware build by Kazim Abbas (FedxD): offline AI intrusion detection with Arduino Uno, ESP8266 raw AT commands, YOLOv8n, and DeepFace SFace on CPU.",
  leadAnswer:
    "Most DIY motion alarms either cry wolf on every shifting curtain or burn 24/7 CPU cycles staring at an empty room. Pairing a $2 HC-SR501 PIR sensor and an Arduino Uno + ESP-01S over raw AT commands with a 400 MB local YOLOv8n + DeepFace SFace pipeline delivers a fast, completely offline, zero-config intrusion detector on a CPU-only laptop.",
  category: "Hardware & Edge AI",
  datePublished: "2026-12-21",
  dateModified: "2026-12-21",
  readingTimeMinutes: 10,
  keywords: [
    "Embedded C++",
    "Arduino",
    "ESP8266",
    "Computer Vision",
    "YOLOv8",
    "DeepFace",
    "IoT",
    "Linux",
    "AT Commands",
    "Kazim Abbas",
  ],
  ogImage: "/og/blog/offline-ai-intrusion-detection-arduino-esp8266.png",
  relatedProjects: [
    {
      slug: "ai-verified-smart-intrusion-detection-system",
      label: "AI-Verified Smart Intrusion Detection System",
      context:
        "Full hardware BOM, pinouts, voltage divider math, AT state machine, and 3-stage Edge AI case study for this build.",
    },
    {
      slug: "voicematter",
      label: "VoiceMatter Linux Daemon",
      context:
        "Another low-latency, local-first Arch Linux Python daemon engineered for real-time edge responsiveness.",
    },
    {
      slug: "teachback",
      label: "TeachBack Voice-First AI Platform",
      context:
        "Real-time multi-stage AI orchestration and streaming latency engineering in Python.",
    },
  ],
  relatedPosts: [
    {
      slug: "dual-surface-nextjs-static-export-portfolio",
      label:
        "Engineering a Dual-Surface Portfolio: Interactive Retro-OS Canvas and Zero-JS Static HTML in Next.js 16",
    },
    {
      slug: "voice-first-ai-dialogue-django-channels",
      label:
        "Building a Real-Time Voice-First AI Dialogue Loop with Django Channels, Deepgram, Groq, and ElevenLabs",
    },
  ],
  sections: [
    {
      id: "architecture-hardware-first-ai-second",
      heading: "The Architecture: Hardware First, AI Second",
      directAnswer:
        "An Arduino Uno R3 has only 2 KB of SRAM and a 16 MHz clock, whereas a single compressed JPEG frame takes 15–50 KB. Splitting the build into an embedded PIR/Wi-Fi sensor node and a local Linux vision host lets low-power hardware do the waiting while Python runs a 3-second AI verification window only when motion occurs.",
      paragraphs: [
        "Most DIY motion alarms suffer from the same fatal flaw: they are too dumb to trust. A passive infrared (PIR) sensor will dutifully scream at a stray pet, a shifting curtain, or a change in sunlight until you unplug it out of annoyance. On the other end of the spectrum, running continuous 24/7 computer vision on a live camera stream burns CPU cycles, power, and memory just to stare at an empty room.",
        "I wanted the middle ground: an **event-driven, completely offline intrusion detector** that lets low-power hardware do the waiting and only wakes up an AI pipeline when physical motion actually occurs. Even better, I wanted it to run locally on a standard CPU-only laptop (Intel i5 8th Gen on Arch Linux, no dedicated GPU) and work automatically on any dynamic Wi-Fi network without hardcoded IP addresses.",
        "The embedded node stays quiet until thermal movement trips the PIR sensor on `D2`. When it fires, the Arduino pushes an HTTP `GET /motion` event through an ESP8266 ESP-01S Wi-Fi transceiver to a local Flask server. Python then runs a 3-second verification window against a continuously buffered 15 FPS webcam feed. If an unrecognized human lingers in frame, the host hits `GET /buzz` back on the ESP-01S to fire a 5V piezo buzzer on `D9`.",
      ],
      codeBlock: {
        language: "text",
        caption: "Decoupled two-node system architecture over local 2.4 GHz Wi-Fi",
        code: `┌─────────────────────────────────────┐         ┌─────────────────────────────────────────┐
│    Embedded Node (Arduino Uno R3)   │         │      Edge AI Host (Linux / Python)      │
│                                     │         │                                         │
│  HC-SR501 PIR (D2) ──► Edge Trigger │         │  15 FPS Webcam Thread (Thread-Locked)   │
│         │                           │         │                  │                      │
│         ▼                           │  Wi-Fi  │                  ▼                      │
│  ESP-01S (D3/D6, 9600 baud) ────────┼────────►│  Flask (:7060) ──► 3-Stage AI Pipeline  │
│         ▲                           │  HTTP   │   1. YOLOv8n (Human check, class 0)     │
│         │   GET /buzz (:80)         │◄────────┤   2. DeepFace SFace (Authorized face?)  │
│  5V Piezo Buzzer (D9)               │         │   3. Persistence (≥2/6 frames over 3s)  │
└─────────────────────────────────────┘         └─────────────────────────────────────────┘
                     ▲                                               │
                     └────────── UDP Discovery Beacon (:7061) ───────┘`,
      },
    },
    {
      id: "hardware-engineering-level-shifting",
      heading: "Hardware Engineering: Level Shifting with Whatever Is on Your Desk",
      directAnswer:
        "The Arduino Uno speaks 5V logic while the ESP8266 ESP-01S is strictly 3.3V, so driving ESP RX directly risks frying the radio. Chaining three identical 220 Ω resistors in a 1:2 series divider steps 5V down to ~3.33V while drawing only ~7.6 mA from pin D6—well within the Uno's 20 mA safe pin limit.",
      paragraphs: [
        "Wiring an Arduino Uno R3 to an ESP8266 ESP-01S comes with one non-negotiable electrical constraint: the Uno speaks **5V** logic, while the ESP-01S is strictly **3.3V**. Sending a 5V UART transmit signal directly into the ESP-01S `RX` pin is a quick way to fry the radio.",
        "Without a dedicated ESP-01 adapter board or the textbook `1 kΩ / 2 kΩ` resistor pair on hand, I had to improvise with a pack of **220 Ω** resistors. Since a voltage divider only cares about resistance ratios rather than exact values, chaining three identical 220 Ω resistors in series—one on the upper leg (`220 Ω`) and two on the lower leg (`440 Ω`)—gives the exact `1:2` split needed: `V_out = 5V × (220 Ω + 220 Ω) / (220 Ω + 220 Ω + 220 Ω) = 5V × (440 / 660) ≈ 3.33V`.",
        "At `660 Ω` total series resistance, pin `D6` only sources about **7.6 mA**, sitting comfortably below the Uno's 20 mA per-pin safe limit. The return path (`ESP TX` -> `Arduino D3`) wires straight through because the 5V ATmega328P reads 3.3V logic `HIGH` cleanly. Putting the ESP-01S on `SoftwareSerial(3, 6)` also kept the Arduino's hardware UART (`D0`/`D1`) untouched so I could flash firmware over USB without unplugging a single wire.",
      ],
      codeBlock: {
        language: "text",
        caption: "3× 220 Ω breadboard voltage divider stepping Arduino D6 (5V) to ESP-01S RX (~3.33V)",
        code: `Arduino D6 ──▶ [ Row 10 ] ──▶ [ 220Ω #1 ] ──▶ [ Row 15 ] ──┬──▶ ESP-01S RX (~3.33V)
                                                            │
                                                       [ 220Ω #2 ]
                                                            │
                                                       [ Row 20 ]
                                                            │
                                                       [ 220Ω #3 ]
                                                            │
                                                   Breadboard GND Rail`,
      },
      bullets: [
        "**HC-SR501 PIR Sensor:** `VCC` to Arduino `5V`, `OUT` to `D2`, `GND` to the common breadboard ground rail.",
        "**ESP8266 ESP-01S:** `3V3` and `CH_PD (EN)` tied to Arduino `3.3V`, `GND` to common ground, `TX` to `D3`, `RX` to the `3.33V` divider tap from `D6`.",
        "**5V Active Piezo Buzzer:** Positive leg to `D9`, negative leg to common ground.",
        "**Optional Alert LED:** Wired to `D8` in series with a `220 Ω` current-limiting resistor.",
      ],
      citations: [
        {
          label: "Arduino Reference — SoftwareSerial Library",
          url: "https://docs.arduino.cc/learn/built-in-libraries/software-serial/",
        },
      ],
    },
    {
      id: "zero-config-udp-auto-discovery",
      heading: "Killing Static IPs: Zero-Config UDP Auto-Discovery",
      directAnswer:
        "Hardcoded 192.168.x.x addresses break whenever a router or mobile hotspot reassigns DHCP leases. A two-step UDP broadcast beacon on port 7061 paired with an automatic HTTP /register callback on port 7060 lets both nodes discover each other in roughly three seconds on any Wi-Fi network.",
      paragraphs: [
        "Hardcoding `192.168.x.x` addresses works fine on a home desk until you switch routers or move to a mobile hotspot, where DHCP hands out fresh IPs on every boot. Both nodes needed to find each other automatically without reflashing firmware or editing config files.",
        "The solution was a two-step handshake that completes in roughly three seconds and self-heals on every motion event.",
      ],
      numberedSteps: [
        "**Host UDP Beacon (`Port 7061`):** A lightweight daemon thread in `main.py` broadcasts `ANTI_THEFT_PC:<laptop_ip>` to `255.255.255.255` every two seconds.",
        "**Embedded Listener & Instant Registration (`Port 7060`):** The Arduino keeps a persistent UDP listener open on the ESP-01S; the instant it parses the broadcast payload, it saves the host IP and fires an HTTP `GET /register` (and updates again on every `GET /motion`). Flask grabs `request.remote_addr` to record the Arduino's live IP automatically.",
      ],
    },
    {
      id: "raw-at-command-state-machine",
      heading: "Ditching Wrapper Libraries for a Raw AT Command State Machine",
      directAnswer:
        "High-level Wi-Fi wrapper libraries like WiFiEspAT suffer from baud-rate mismatches and opaque hangs inside 2 KB of AVR SRAM. Stripping the Arduino firmware down to only SoftwareSerial.h driving raw ESP8266 AT commands with explicit socket partitioning and a 64-byte rolling buffer made the Wi-Fi link deterministic.",
      paragraphs: [
        "On a board with 2 KB of RAM, high-level Wi-Fi wrapper libraries can quickly turn unpredictable. Early tests with `WiFiEspAT` ran into baud rate mismatches and opaque hangs, so I stripped the firmware down to **only `SoftwareSerial.h`** driving the ESP-01S via raw AT commands.",
        "Four small firmware decisions transformed a flaky prototype link into a deterministic, self-recovering transport:",
      ],
      bullets: [
        "**Permanent 9600 Baud Flash:** Factory ESP-01S modules default to `115200` baud, which overwhelms AVR `SoftwareSerial`. Sending a one-time `AT+UART_DEF=9600,8,1,0,0` permanently locked the module to `9600` baud.",
        "**Explicit Socket Partitioning (`AT+CIPMUX=1`):** Incoming `/buzz` HTTP requests arrive on port `80`, UDP discovery runs on its own channel, and outgoing `/motion` TCP requests alternate between channels `3` and `4` (`outConnId = (outConnId == 4) ? 3 : 4`) to prevent ESP8266 socket-reuse lockups.",
        "**Bounded Rolling Buffer Parsing:** Instead of blind `delay()` loops or unbounded `String` growth that fragments 2 KB of SRAM, a custom `waitFor()` helper reads incoming serial bytes into a string capped at 64 characters (`buf = buf.substring(32)`) and bails immediately on `OK`, `>`, `CLOSED`, or `ERROR`.",
        "**Clean Teardown:** Every outgoing TCP request waits for `<id>,CLOSED` and issues an explicit `AT+CIPCLOSE=<id>` fallback if the server does not drop the socket first.",
      ],
      citations: [
        {
          label: "Espressif ESP-AT Command Set Documentation",
          url: "https://docs.espressif.com/projects/esp-at/en/latest/esp32/AT_Command_Set/index.html",
        },
      ],
    },
    {
      id: "cpu-only-ai-verification-pipeline",
      heading: "Designing a 400 MB, CPU-Only AI Verification Pipeline",
      directAnswer:
        "Vision LLMs fail as real-time alarm triggers due to 0.8–10s latency, biometric hallucinations, and cloud dependency. Pinning CPU-only PyTorch wheels, headless OpenCV, and DeepFace's ONNX Runtime backend shrinks the entire local AI stack from ~3 GB to ~400 MB while verifying intrusions across 3 stages in milliseconds.",
      paragraphs: [
        "A natural question came up early in the design: *why not just send webcam frames to a Vision LLM?* For a real-time alarm trigger, Vision LLMs fail on three fronts: **latency** (0.8–2.5 seconds per cloud round-trip, or 2–10+ seconds locally on CPU), **biometric reliability** (VLMs routinely guess or hallucinate on facial identity across lighting changes), and **offline resilience** (cloud APIs die the moment a local network loses internet). Dedicated local computer vision models solve all three in tens of milliseconds.",
      ],
      table: {
        caption: "Why dedicated local CV beats Vision LLMs on the critical alarm path",
        headers: ["Criterion", "Cloud / Local Vision LLM", "Local YOLOv8n + DeepFace SFace (ONNX)"],
        rows: [
          ["Per-frame latency (CPU)", "0.8–2.5s cloud / 2–10s+ local CPU", "Tens of milliseconds at imgsz=320"],
          ["Facial identity reliability", "Prone to guessing across lighting shifts", "Deterministic SFace embedding distance"],
          ["Offline LAN resilience", "Fails without internet (cloud APIs)", "100% offline on local Wi-Fi"],
          ["Install footprint", "Multi-GB weights / CUDA runtime", "~350–450 MB CPU-only Python environment"],
        ],
      },
      subsections: [
        {
          heading: "Dodging the 3 GB Dependency Trap",
          paragraphs: [
            "Installing `ultralytics` and `deepface` naively on Linux pulls ~2.5–3 GB of NVIDIA CUDA wheels and TensorFlow—completely wasted on an Intel i5 8th Gen laptop. By pinning PyTorch's CPU wheel index first, using headless OpenCV, and leaning on DeepFace's native **ONNX Runtime** backend (which skips TensorFlow, `tf-keras`, and Pandas entirely), the entire environment shrank to roughly **350–450 MB**.",
            "One subtle catch without Pandas installed: `DeepFace.find()` returns a standard Python list of dictionaries instead of a DataFrame, so checking `len(match) > 0` replaces `not df.empty`.",
          ],
          codeBlock: {
            language: "bash",
            caption: "Installing the ~400 MB CPU-only vision stack without CUDA or TensorFlow",
            code: `# 1. Pull CPU-only PyTorch first to skip ~2.5 GB of unused CUDA wheels
pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu

# 2. Headless YOLO + ONNX-backed DeepFace + Flask
pip install --no-cache-dir ultralytics-opencv-headless deepface flask requests`,
          },
        },
        {
          heading: "The 3-Stage Gatekeeper",
          paragraphs: [
            "To avoid camera wake-up lag and stale OpenCV buffer queues, a background daemon thread continuously reads `cv2.VideoCapture(0)` (`640×480` at 15 FPS) into a thread-locked `latest_frame` buffer. When `/motion` hits Flask, a worker thread evaluates 6 frames over `3.0` seconds (2 checks/second):",
          ],
          bullets: [
            "**Stage 1 — Human Filtering (YOLOv8 Nano):** Runs `yolov8n.pt` filtered strictly to `classes=[0]` (`person`) at `conf=0.55` (passing `imgsz=320` roughly doubles CPU throughput with minimal indoor accuracy loss). Pets, curtains, and shadows die right here.",
            "**Stage 2 — Authorized Identity Check (DeepFace SFace):** If a human appears, the frame is matched against reference photos in `authorized_faces/` using the lightweight `SFace` embedding model. A match immediately aborts the pipeline and stands the system down.",
            "**Stage 3 — Persistence Confirmation:** If an unrecognized person appears in at least **2 of the 6 checks** across the 3-second window, intrusion is confirmed and Python fires `GET http://<arduino_ip>/buzz`.",
          ],
        },
      ],
      citations: [
        { label: "Ultralytics YOLOv8 Documentation", url: "https://docs.ultralytics.com/" },
        { label: "DeepFace GitHub Repository (SFace & ONNX)", url: "https://github.com/serengil/deepface" },
      ],
    },
    {
      id: "hardware-debugging-war-stories",
      heading: "Hardware Debugging War Stories (What Actually Broke)",
      directAnswer:
        "Software bugs throw stack traces; hardware bugs sit silently and mislead you. Four real-world failures shaped the final design: mistaking an nRF24L01 radio for Wi-Fi, hitting a split breadboard ground rail and an AC PIR switch, decoding the HC-SR501 H/L jumper timing, and pivoting away from a flaky ESP32-CAM.",
      paragraphs: [
        "Building across physical circuits and Linux ML code means every assumption gets tested by reality. Four concrete hardware snags consumed the bulk of debugging time on this prototype—and each one left a lasting lesson:",
      ],
      bullets: [
        "**The Wrong 2.4 GHz Radio:** I initially grabbed an **nRF24L01** thinking 2.4 GHz wireless meant Wi-Fi. It does not—it is a raw proprietary radio transceiver that cannot talk to a laptop without a separate USB dongle. Swapping to the **ESP8266 ESP-01S** immediately bridged the Arduino onto local Wi-Fi.",
        "**A Split Breadboard Rail & an AC Light Switch:** While debugging why pin `D2` was stuck permanently `HIGH` even when jumpered to ground, bypassing the breadboard revealed a split middle power/ground bus rail. Even worse, a spare 4-wire white PIR module I almost wired in turned out to be a **110V–240V AC** ceiling-light switch—completely useless (and unsafe) for a 5V microcontroller.",
        "**The PIR Sensor's Secret Timing Rhythm:** Setting a `1000 ms` software cooldown in C++ did not stop the HC-SR501 from hanging `HIGH` for 15–20 seconds at a time. The culprit was physical: the yellow trigger-mode jumper defaults to `H` (repeatable), which resets the onboard timer on every tiny movement. Moving the jumper to `L` (non-repeatable) and dialing the Time Delay potentiometer fully counter-clockwise settled it into a predictable ~6–8 second cycle (~3–5 s hold time plus a mandatory ~2.5–3 s hardware stabilization lockout).",
        "**Knowing When to Pivot (ESP32-CAM -> Local Webcam):** The original build planned to stream MJPEG video over Wi-Fi from an **ESP32-CAM (OV2640)**. Attempting to flash it using the Arduino Uno as a USB-to-Serial bridge (`RESET` -> `GND`, `IO0` -> `GND`) ran into a wall of `Failed to connect to ESP32: No serial data received` errors caused by manual `RST` bootloader timing, oxidized breadboard spring clips, 5V-to-3.3V divider attenuation, and aggressive `460800`/`921600` default upload speeds. On top of that, powering an ESP32-CAM's 300–600 mA Wi-Fi spikes through an Uno's 500 mA USB fuse invites brownout boot loops. Because the sensing, networking, and vision layers were already decoupled, pivoting the video source to the host's built-in 15 FPS webcam took ten minutes and eliminated the flakiness completely.",
      ],
    },
    {
      id: "what-comes-next",
      heading: "What Comes Next",
      directAnswer:
        "Because sensing, networking, and AI verification communicate over clean local HTTP and UDP boundaries, extending the system requires zero core rewrites. Priority upgrades include a dedicated 5V 2A power rail for standalone IP cameras, asynchronous Vision-LLM incident summaries after alarm actuation, and bounding-box posture analytics.",
      paragraphs: [
        "Because every stage communicates over clean local HTTP and UDP boundaries, extending the system does not require touching the core architecture:",
      ],
      bullets: [
        "**Dedicated 5V 2A Power Rail:** Moving the embedded node off USB onto a parallel 5V 2A buck converter (or dual-port power bank) makes it trivial to bring back standalone wireless IP cameras without brownouts.",
        "**Async Vision-LLM Incident Summaries:** While VLMs do not belong on the critical alarm path, running one *asynchronously* after YOLOv8n + SFace fires `/buzz` can turn a raw snapshot into a rich alert log (e.g., *\"Unrecognized person near the desk\"*), giving the best of both worlds.",
        "**Posture & Zone Analytics:** Tracking bounding-box aspect ratio drops over time can extend Stage 3 beyond simple loitering to detect crouching or restricted-zone entry.",
      ],
      subsections: [
        {
          heading: "Closing Takeaway",
          paragraphs: [
            "Building across embedded electronics and local machine learning is a humbling reminder that clean software abstractions still live at the mercy of a loose jumper wire, a 500 mA fuse, or a tiny yellow plastic jumper cap—and debugging both halves together is what makes hardware projects genuinely rewarding.",
          ],
        },
      ],
    },
  ],
  references: [
    {
      label: "Arduino Docs — SoftwareSerial Library Reference",
      url: "https://docs.arduino.cc/learn/built-in-libraries/software-serial/",
    },
    {
      label: "Espressif ESP-AT Command Set Specification",
      url: "https://docs.espressif.com/projects/esp-at/en/latest/esp32/AT_Command_Set/index.html",
    },
    {
      label: "Ultralytics YOLOv8 Model & Inference Docs",
      url: "https://docs.ultralytics.com/",
    },
    {
      label: "DeepFace — Lightweight Face Recognition (SFace / ONNX)",
      url: "https://github.com/serengil/deepface",
    },
    {
      label: "PyTorch Official CPU-Only Wheel Index",
      url: "https://download.pytorch.org/whl/cpu",
    },
  ],
}
