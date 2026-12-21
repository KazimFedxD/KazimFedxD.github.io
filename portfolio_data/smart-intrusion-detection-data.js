// ============================================================
// AI-VERIFIED SMART INTRUSION DETECTION SYSTEM — HARDWARE CASE STUDY
// ============================================================

export const smartIntrusionDetectionData = {
  title: 'AI-Verified Smart Intrusion Detection System',
  shortDescription:
    'Built an end-to-end IoT and computer vision intrusion detection system that pairs an Arduino-driven PIR sensor node with a fully offline Python AI verification server. Designed a custom 3-resistor voltage divider for 5V-to-3.3V UART level shifting, implemented a zero-config UDP/HTTP discovery handshake over raw ESP8266 AT commands, and engineered a CPU-only YOLOv8n + DeepFace pipeline that filters out pets, shadows, and authorized individuals before triggering physical deterrence in seconds.',
  github: 'https://github.com/KazimFedxD',
  liveDemo: null,

  badges: [
    { text: 'Zero-Config UDP' },
    { text: 'CPU-Only Vision' },
    { text: 'ATmega328P + ESP-01S' },
  ],

  techStack: [
    { name: 'C++ (Arduino)', version: 'AVR / SoftwareSerial', category: 'Embedded Firmware' },
    { name: 'Arduino Uno R3', version: 'ATmega328P · 16 MHz', category: 'Microcontroller' },
    { name: 'ESP8266 (ESP-01S)', version: '2.4 GHz · 9600 baud', category: 'Wireless Transceiver' },
    { name: 'AT Command State Machine', version: 'AT+CIPMUX=1', category: 'Network Protocol' },
    { name: 'HC-SR501 PIR', version: 'Non-repeatable (L)', category: 'Motion Sensor' },
    { name: 'Python', version: '3.12 · uv', category: 'Edge-AI Host' },
    { name: 'Flask', version: 'HTTP :7060', category: 'Local API Server' },
    { name: 'OpenCV', version: '640×480 @ 15 FPS', category: 'Camera Buffering' },
    { name: 'YOLOv8 Nano', version: 'yolov8n.pt · CPU', category: 'Human Detection' },
    { name: 'DeepFace (SFace / ONNX)', version: 'ONNX Runtime', category: 'Biometric Verification' },
    { name: 'UDP Auto-Discovery', version: 'Port 7061', category: 'Zero-Config Networking' },
    { name: 'uv', version: 'PyTorch CPU wheel', category: 'Packaging' },
    { name: 'Linux', version: 'Intel i5 8th Gen CPU', category: 'Host OS' },
  ],

  overview: {
    description:
      'An event-driven, multi-stage offline IoT security system combining a low-power Arduino Uno R3 + HC-SR501 PIR + ESP8266 ESP-01S hardware node with a CPU-only Python YOLOv8 Nano + DeepFace SFace verification server to eliminate false alarms without cloud dependencies.',
    problemIntro:
      'Conventional motion-activated alarms rely on single-stage physical sensors that trip constantly on non-threats—pets, shifting shadows, or moving curtains—leading to alert fatigue. Conversely, running continuous 24/7 video analytics wastes compute, bandwidth, and power.',
    problemStatement: [
      'Single-stage PIR sensors trip constantly on pets, shifting shadows, and moving curtains, creating chronic alert fatigue.',
      'Running 24/7 continuous video analytics wastes compute, bandwidth, and power when the room is idle.',
      'Dynamic DHCP networks break hardcoded embedded IP endpoints across routers and hotspots, while 5V Arduino logic cannot drive 3.3V ESP8266 RX pins directly.',
    ],
    targetAudience: [
      'Embedded systems & edge-IoT engineers evaluating hardware-first AI wakeup architectures',
      'Makers & students building offline smart security with Arduino Uno, ESP-01S, and CPU-only Linux hosts',
      'Engineers looking for practical AT-command socket multiplexing and breadboard signal-integrity debugging patterns',
    ],
  },

  performance: {
    keyMetrics: {
      yolov8nCpuInference: '~15–20 ms / frame (Intel i5 8th Gen CPU)',
      discoveryHandshake: '~3 s (UDP :7061 -> TCP :7060 /register)',
      arduinoFlashUsage: '~22% (~7.4 KB of 32 KB Flash)',
      arduinoSramUsage: '~43% (~887 B of 2 KB SRAM)',
      pythonEnvFootprint: '~350–450 MB (vs. 3+ GB with CUDA/TensorFlow)',
      voltageDividerOutput: '3.33 V @ ~7.6 mA (3x 220 ohm on 5V pin D6)',
    },
  },

  // Dedicated reusable schema consumed by HardwareProjectDetail (web) & renderHardwareProjectDetail (FX-01 OS)
  hardwareDetail: {
    tagline:
      'A low-power, offline edge-IoT security system combining passive infrared hardware interrupts, zero-config Wi-Fi auto-discovery, and CPU-optimized computer vision to eliminate false alarms.',

    telemetry: [
      {
        label: 'YOLOv8n CPU Inference',
        value: '~15–20 ms',
        detail: 'Per frame on Intel i5 8th Gen CPU-only Linux host',
      },
      {
        label: 'Discovery Handshake',
        value: '~3 s',
        detail: 'UDP :7061 beacon → TCP :7060 /register auto-sync',
      },
      {
        label: 'Arduino Flash Footprint',
        value: '~22% (~7.4 KB)',
        detail: 'Compiled arduino_hub.ino on 32 KB ATmega328P Flash',
      },
      {
        label: 'Arduino SRAM Footprint',
        value: '~43% (~887 B)',
        detail: 'Deterministic AT state machine on 2 KB SRAM',
      },
      {
        label: 'Python Env Footprint',
        value: '~350–450 MB',
        detail: 'uv + CPU PyTorch wheel + ONNX (vs. 3+ GB CUDA/TF)',
      },
      {
        label: 'UART Level Shifter',
        value: '3.33 V · ~7.6 mA',
        detail: '3× 220 Ω divider on pin D6 (<20 mA safe pin limit)',
      },
    ],

    overview: {
      problem:
        'Conventional motion-activated alarms rely on single-stage physical sensors that trip constantly on non-threats—pets, shifting shadows, or moving curtains—leading to alert fatigue. Conversely, running continuous 24/7 video analytics wastes compute, bandwidth, and power.',
      bridgeIntro: 'This project bridges both approaches using an event-driven, multi-stage architecture:',
      pillars: [
        {
          title: 'Hardware-First Wakeup',
          description:
            'A low-power passive infrared (PIR) sensor continuously monitors the environment while the AI verification pipeline stays dormant.',
        },
        {
          title: 'Bi-Directional Wireless Control',
          description:
            'An Arduino Uno R3 communicates bidirectionally over local Wi-Fi via an ESP8266 ESP-01S transceiver, requiring no cloud dependencies or internet access.',
        },
        {
          title: 'Offline Multi-Stage AI Verification',
          description:
            'When triggered, a local Python server validates human presence, checks biometric facial identity against an authorized database, and confirms dwell/persistence before firing an audible alarm back on the hardware node.',
        },
      ],
    },

    systemArchitecture: {
      intro:
        'The system is decoupled into two cooperating nodes—an Embedded Sensing & Actuation Node and a Local Edge-AI Host—linked over a local 2.4 GHz Wi-Fi network.',
      nodes: [
        {
          name: 'Embedded Sensing & Actuation Node',
          detail: 'Arduino Uno R3 · HC-SR501 PIR (D2) · ESP8266 ESP-01S (D3/D6) · 5V Piezo Buzzer (D9)',
        },
        {
          name: 'Local Edge-AI Host',
          detail: 'Linux CPU Host · Flask (:7060) · UDP Beacon (:7061) · OpenCV 15 FPS Buffer · YOLOv8n + DeepFace SFace',
        },
      ],
      stages: [
        {
          step: 1,
          title: 'Zero-Config Discovery Handshake',
          description:
            'On startup, the host server broadcasts its live IP address over UDP port 7061 every 2 seconds. The Arduino node listens on an active UDP socket, parses the host IP dynamically, and immediately sends an HTTP GET /register call to TCP port 7060 so both devices learn each other\'s DHCP-assigned IPs within ~3 seconds—eliminating hardcoded addresses across networks.',
        },
        {
          step: 2,
          title: 'Physical Motion Interrupt',
          description:
            'An HC-SR501 PIR sensor monitors thermal infrared shifts on Arduino pin D2. On a LOW → HIGH edge (debounced with a 1000 ms software cooldown), the Arduino opens a TCP socket via the ESP-01S and dispatches GET /motion to the host.',
        },
        {
          step: 3,
          title: 'Zero-Latency Camera Buffering',
          description:
            'A background daemon thread continuously pulls 640×480 frames at 15 FPS via OpenCV into a thread-locked memory buffer so inference begins immediately without camera warm-up lag or stale frame queues.',
        },
        {
          step: 4,
          title: '3-Stage AI Verification Gatekeeper',
          description:
            'Triggered by /motion, a worker thread samples 2 frames per second over a 3.0-second observation window (6 checks total):',
          subStages: [
            {
              stage: 'Stage 1',
              title: 'Human Filtering (YOLOv8 Nano)',
              description:
                'Runs yolov8n.pt filtered strictly to class 0 (person, conf=0.55) to discard non-human motion like pets or moving objects.',
            },
            {
              stage: 'Stage 2',
              title: 'Authorized Identity Check (DeepFace SFace)',
              description:
                'Compares detected humans against local reference embeddings in authorized_faces/. A valid match immediately aborts the alert and stands the system down.',
            },
            {
              stage: 'Stage 3',
              title: 'Persistence Confirmation',
              description:
                'Requires an unrecognized human to remain present across at least 2 of the 6 sampled frames to filter out brief pass-throughs before declaring an intrusion.',
            },
          ],
        },
        {
          step: 5,
          title: 'Wireless Physical Deterrence',
          description:
            'On confirmed intrusion, the host sends GET /buzz to the ESP-01S HTTP server listening on port 80. The Arduino parses the incoming +IPD packet, drives pin D9 HIGH for 1000 ms to sound the 5V active piezo buzzer, returns HTTP/1.1 200 OK, and cleanly closes the socket.',
        },
      ],
    },

    hardwareEngineering: {
      bom: [
        {
          component: 'Arduino Uno R3',
          role: 'Central microcontroller hub',
          pinMapping: 'USB / 5V regulated power',
          specs: 'ATmega328P, 16 MHz, 2 KB SRAM, 32 KB Flash',
        },
        {
          component: 'HC-SR501 PIR Sensor',
          role: 'Thermal infrared motion trigger',
          pinMapping: 'VCC → 5V, OUT → D2, GND → Common GND',
          specs: 'Tuned to minimum hardware delay (~3–5 s) and non-repeatable (L) trigger mode',
        },
        {
          component: 'ESP8266 ESP-01S',
          role: 'Bidirectional 2.4 GHz Wi-Fi transceiver',
          pinMapping: '3V3 & CH_PD → 3.3V, GND → GND, TX → D3, RX → Divider from D6',
          specs: 'SoftwareSerial at 9600 baud; keeps hardware UART (D0/D1) free for USB flashing',
        },
        {
          component: '3× 220 Ω Resistors',
          role: 'Custom 5V-to-3.3V logic level shifter',
          pinMapping: 'Series chain: D6 → 220 Ω → (ESP RX) → 220 Ω → 220 Ω → GND',
          specs: 'Steps Arduino\'s 5V TX logic down to a safe 3.33V for the ESP-01S RX pin',
        },
        {
          component: '5V Active Piezo Buzzer',
          role: 'Audible intrusion deterrent',
          pinMapping: '+ → D9, – → Common GND',
          specs: 'Driven HIGH for 1000 ms on verified intrusion',
        },
        {
          component: 'Alert LED (Optional)',
          role: 'Visual intrusion indicator',
          pinMapping: 'Anode → 220 Ω → D8, Cathode → GND',
          specs: 'Isolated on its own digital pin to prevent loading sensor lines',
        },
      ],
      circuitSpotlight: {
        title: 'Custom 5V-to-3.3V UART Voltage Divider',
        summary:
          'Because the Arduino Uno outputs 5V digital logic while the ESP8266 ESP-01S is strictly 3.3V tolerant, interfacing them without an off-the-shelf level shifter required building a discrete 1:2 resistor divider on the breadboard using three identical 220 Ω resistors (220 Ω upper leg, 440 Ω lower leg):',
        formula:
          'V_out = 5 V × (220 Ω + 220 Ω) / (220 Ω + 220 Ω + 220 Ω) = 5 V × (440 / 660) ≈ 3.33 V',
        wiringDiagram: [
          'Arduino D6 (5V TX) ──[ 220 Ω ]──┬──[ 220 Ω ]──[ 220 Ω ]── GND',
          '                                └──→ ESP-01S RX (3.33 V safe)',
          '',
          'ESP-01S TX (3.3V) ──────────────────→ Arduino D3 (direct HIGH)',
        ].join('\n'),
        electricalNotes:
          'At 660 Ω total series resistance, the divider draws only ~7.6 mA from pin D6—well within the Arduino Uno\'s 20 mA per-pin safe operating limit. The return line (ESP TX → Arduino D3) wires directly because the 5V ATmega328P reliably registers 3.3V as logic HIGH.',
      },
    },

    softwareFirmware: [
      {
        title: 'Embedded C++ Firmware',
        file: 'arduino_hub.ino',
        badge: 'ATmega328P · 2 KB SRAM',
        intro:
          'Rather than relying on heavy third-party Wi-Fi wrapper libraries that consume scarce SRAM on the Uno\'s 2 KB memory budget, the firmware uses only SoftwareSerial.h to run a lightweight, deterministic raw AT command state machine:',
        points: [
          {
            label: 'Multi-Channel Socket Multiplexing (AT+CIPMUX=1)',
            detail:
              'Partitions the ESP8266\'s 5 hardware socket slots cleanly—channels 0–1 handle incoming /buzz HTTP requests on port 80, channel 2 maintains a persistent UDP listener on port 7061 for host discovery, and channels 3–4 alternate on outgoing /register and /motion TCP requests.',
          },
          {
            label: 'Non-Blocking Response Parsing',
            detail:
              'Replaced brittle fixed delay() calls with a bounded rolling-buffer waitFor() parser (OK, >, CLOSED, ERROR) to prevent RAM fragmentation and serial timeouts.',
          },
          {
            label: 'Deterministic Boot Recovery',
            detail:
              'Issues AT+RST on microcontroller reset so firmware flashes or watchdog restarts always return the Wi-Fi radio to a clean state without busy p... lockups.',
          },
          {
            label: 'Lean Footprint',
            detail:
              'Compiled firmware occupies ~22% of flash storage (~7.4 KB) and ~43% of dynamic SRAM (~887 bytes).',
          },
        ],
      },
      {
        title: 'CPU-Optimized Local AI Backend',
        file: 'laptop_ai/main.py',
        badge: 'Intel i5 8th Gen · Offline CPU',
        intro:
          'Engineered specifically to run completely offline on a CPU-only Intel i5 (8th Gen) Linux host with no discrete GPU:',
        points: [
          {
            label: 'Minimal Dependency Footprint (~350–450 MB vs. 3+ GB)',
            detail:
              'Managed via uv and pyproject.toml, pinning torch and torchvision explicitly to PyTorch\'s CPU wheel index to avoid pulling ~2.5 GB of unused NVIDIA CUDA libraries.',
          },
          {
            label: 'TensorFlow-Free Biometrics',
            detail:
              'Configured DeepFace\'s lightweight SFace model to execute over ONNX Runtime by default, eliminating TensorFlow, Keras, and Pandas overhead while handling raw dictionary match outputs natively.',
          },
          {
            label: 'Low-Latency CPU Inference',
            detail:
              'YOLOv8 Nano runs in ~15–20 ms per frame on CPU (with optional imgsz=320 downscaling for ~2× faster throughput at indoor webcam ranges).',
          },
          {
            label: 'Thread-Safe Concurrency',
            detail:
              'Separates camera ingestion (camera_reader), UDP network broadcasting (udp_beacon), Flask HTTP routing, and AI inference (analyze_intrusion) across dedicated threads with lock-protected frame access and an is_analyzing re-entrancy guard.',
          },
        ],
      },
    ],

    engineeringChallenges: [
      {
        title: 'Why Local Computer Vision Over Vision LLMs',
        description:
          'Evaluated cloud and local Vision LLMs (e.g., Gemini, GPT, LLaVA) and deliberately rejected them for the primary detection loop. VLMs introduce 0.8–10+ seconds of per-frame latency, lack deterministic biometric accuracy for facial matching under varying lighting, and require cloud APIs or heavy GPUs—whereas local YOLOv8n + SFace embeddings execute in ~50 ms completely offline.',
      },
      {
        title: 'Eliminating Hardcoded IPs Across Dynamic Networks',
        description:
          'DHCP networks reassign device IPs between sessions, breaking static embedded endpoints. Implementing a dual-broadcast UDP beacon (targeting both the subnet broadcast address and 255.255.255.255) paired with an instant /register HTTP callback made the hardware plug-and-play on any router or mobile hotspot with zero code edits.',
      },
      {
        title: 'Fixing ESP8266 Socket Lockups & Serial Baud Mismatches',
        description:
          'Factory ESP-01S modules default to 115200 baud—too fast for reliable AVR SoftwareSerial reception—and locked up after 6 consecutive triggers when server responses leaked into the incoming HTTP handler. Permanently flashing the module\'s UART to 9600 baud (AT+UART_DEF=9600,8,1,0,0), enforcing explicit AT+CIPCLOSE teardown, and alternating outgoing TCP sockets across channels 3 and 4 resolved all connection freezes.',
      },
      {
        title: 'Diagnosing Analog/Digital Signal Integrity Bugs',
        description:
          'Hardware bring-up surfaced multiple subtle electrical and RF interference edge cases that required oscilloscope-style pin isolation and jumper tuning:',
        subPoints: [
          {
            label: 'Logic-Level Clamping',
            detail:
              'Discovered that sharing an indicator LED directly on the PIR OUT line pulled its 3.3V logic signal down to ~2.0V—bright enough to light the LED, but below the Uno\'s 3.0V HIGH threshold. Isolating the LED on its own pin restored clean digital reads.',
          },
          {
            label: 'Breadboard & Sensor Tuning',
            detail:
              'Isolated a split breadboard ground bus during hardware bring-up, rejected a spare mains-rated AC motion switch unsafe for 5V logic, switched the HC-SR501 jumper from repeatable (H) to non-repeatable (L) mode to eliminate 15–20 s hang cycles, and physically separated the PIR from the ESP-01S antenna to prevent 2.4 GHz RF false triggers.',
          },
        ],
      },
      {
        title: 'Pragmatic Camera Architecture Pivot',
        description:
          'Initially prototyped with an ESP32-CAM (OV2640) for wireless MJPEG streaming, but serial flashing through an Arduino Uno bridge proved sensitive to bootloader timing, 500 mA USB brownout spikes, and breadboard contact resistance. Pivoting the optical pipeline to a continuously buffered 15 FPS local webcam stream delivered zero-latency reliability while keeping the sensing, wireless transport, and AI verification layers fully decoupled.',
      },
    ],

    roadmap: {
      intro:
        'Because sensing, networking, AI inference, and actuation are modularized over standard HTTP/UDP endpoints, the platform extends cleanly without rewriting core logic:',
      items: [
        {
          title: 'Multi-Node Mesh',
          description:
            'Add additional PIR/ESP sensor nodes or wireless IP cameras (e.g., ESP32-CAM powered via an independent 5V 2A buck converter rail to prevent brownouts) feeding the same central Flask verification server.',
        },
        {
          title: 'Async Vision-LLM Incident Logs',
          description:
            'Keep YOLOv8n + DeepFace on the critical alarm path for sub-second deterrence, while dispatching confirmed intrusion snapshots asynchronously to a Vision LLM to generate human-readable incident descriptions and mobile push alerts.',
        },
        {
          title: 'Behavioral Expansion',
          description:
            'Extend Stage 3 persistence logic with bounding-box aspect-ratio tracking to flag crouching, erratic motion, or restricted-zone entry.',
        },
      ],
    },
  },

  relatedProjects: ['VoiceMatter', 'Jarvis OpenClaw', 'FedxD AI'],
};
