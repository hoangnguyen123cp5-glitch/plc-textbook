import { TopicContent } from '@/types/content';

export default {
  "slug": "s7-300-applications",
  "sourceRef": "8.3",
  "title": "S7-300 in Factory Applications",
  "durationMinutes": 10,
  "summary": "The S7-300 remains deeply entrenched in global manufacturing infrastructure: automotive stamping and body-in-white welding lines, chemical pharmaceutical batch reactors, municipal water treatment p...",
  "body": [
    {
      "heading": "8.3 S7-300 in Factory Applications",
      "text": "The S7-300 remains deeply entrenched in global manufacturing infrastructure: automotive stamping and body-in-white welding lines, chemical pharmaceutical batch reactors, municipal water treatment plants, and airport baggage handling networks commissioned between 1995 and 2018. The classic architecture typically comprises an S7-300 CPU (such as the workhorse CPU 315-2 PN/DP or CPU 317-2 DP) connected to multiple ET 200M distributed I/O stations over a redundant PROFIBUS-DP network. Automation engineers managing these legacy assets face critical lifecycle decisions: maintaining the system with refurbished spare parts, or migrating to modern S7-1500 controllers. Key technical triggers that dictate replacement include: scarcity of obsolete replacement cards, lack of cybersecurity features (the S7-300 has no built-in encryption or TLS security), lack of modern IIoT connectivity (OPC-UA, MQTT, cloud telemetry), and production capacity expansion limits. However, where processes are validated and spare parts remain in stock, maintaining the existing S7-300 line is frequently the most economically sound operational strategy.",
      "keyPoints": [
        "Ubiquitous Factory Deployments: Primary controller in millions of automotive assembly fixtures, packaging machines, and utility plants worldwide",
        "ET 200M Distributed I/O: High-density modular remote I/O utilizing standard S7-300 SM modules connected via IM 153 interface modules over PROFIBUS",
        "Fail-Safe Variants (S7-300F): Yellow-bezel fail-safe CPUs (e.g. CPU 315F) executing functional safety logic up to SIL 3 / PL e via PROFIsafe",
        "Cybersecurity and Connectivity Gaps: Legacy S7-300 CPUs lack modern TLS encryption, user management, and native OPC-UA server capabilities",
        "Maintenance Strategies: Procuring certified refurbished spare modules; maintaining battery replacements for older RAM CPUs; regular backup of MMC cards",
        "Engineering Software Requirements: Supported in classic SIMATIC STEP 7 V5.6/V5.7, and can be configured in TIA Portal V11 through V19",
        "Migration Evaluation Criteria: Upgrade when downtime costs exceed migration budget, or when required spare parts are discontinued by Siemens"
      ],
      "note": "Before modifying any code on a legacy factory S7-300, always perform an 'Upload Station to PG' in STEP 7 to pull the exact running binary blocks from the online CPU into a fresh backup archive! Legacy machines often have undocumented field patches that do not exist in the plant's old binder documentation."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/13-s7-300/PLC___Slide__015.png",
      "caption": "Three-dimensional view of an automated production line with conveyors and machine stations"
    }
  ],
  "quiz": [
    {
      "q": "What distinctive purple shielded cable is universally associated with S7-300 distributed I/O (ET 200M)?",
      "options": [
        "PROFIBUS-DP RS485 shielded twisted pair",
        "Flat ribbon telephone wire",
        "Yellow AS-Interface ribbon",
        "Coaxial television cable"
      ],
      "answer": 0,
      "explain": "Standard PROFIBUS-DP cables feature an unmistakable violet/purple outer jacket with special high-frequency shielding and 9-pin Sub-D connectors."
    }
  ],
  "narration": {
    "vi": "S7-300 vẫn đang chạy trong rất nhiều nhà máy sản xuất, xử lý nước, và điện lực ở Việt Nam. Nó mạnh mẽ, đáng tin cậy, và có hệ sinh thái module phong phú. Tuy nhiên Siemens đã ngừng nhận đơn đặt hàng mới cho dòng này từ năm 2023. Nếu nhà máy bạn đang dùng S7-300 và cần mở rộng hoặc bảo trì lâu dài, đây là lúc cân nhắc lộ trình chuyển sang S7-1500.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Process Plants: Monitoring and Control",
      "points": [
        "Temperature control of blast furnaces in iron and steel plants",
        "Temperature control in thermal power plants",
        "Control of water treatment plants",
        "Control of steel rolling mills",
        "Batch control in metallurgy; weighing and output control on conveyors"
      ],
      "explain": "These applications share three demands that a compact controller cannot meet: many signals, many control loops and long distances between the parts of the plant. The S7-300 meets them with its modular I/O, its function modules and its networks. The length of the list also shows why knowledge of the S7-300 remains useful to a maintenance engineer.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__011.jpg",
        "caption": "SIMATIC S7-300 CPU 315-2 DP coordinating heavy process drives, HMI panels, remote RTUs, and plant SCADA"
      }
    },
    {
      "kind": "concept",
      "title": "Production Lines",
      "points": [
        "Bottling lines",
        "Packaging lines for granular products",
        "Batching plants for cement concrete",
        "Robot manipulators and other handling equipment"
      ],
      "explain": "On a production line the controller coordinates many stations that must work in step: filling, closing, labelling, packing. Each station contributes sensors, drives and valves, and the line needs a common sequence, counting and fault handling. One modular controller with distributed I/O at the stations is the typical architecture for such a line.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__015.png",
        "caption": "Three-dimensional view of an automated production line with conveyors and machine stations"
      }
    },
    {
      "kind": "concept",
      "title": "Distributed I/O on PROFIBUS DP",
      "points": [
        "A CPU with a DP port, such as the CPU 315-2 DP, acts as the DP master",
        "ET 200M stations carry S7-300 modules close to the machine, as DP slaves",
        "Master and slaves are linked by the purple PROFIBUS cable",
        "The cable is a shielded twisted pair using the RS485 interface",
        "Only the bus cable runs back to the control cabinet"
      ],
      "explain": "Without distributed I/O, every sensor of a long machine needs its own cable back to the central cabinet. With ET 200M stations the modules are placed where the signals are, and a single bus cable replaces hundreds of wires. The CPU addresses the remote modules as if they were plugged in next to it, so the program is unaffected.",
      "figure": {
        "src": "/images/diagrams/profibus-dp-et200.svg",
        "caption": "CPU 315-2 DP master linked over RS485 purple PROFIBUS cable to remote ET 200M stations with end-node termination"
      }
    },
    {
      "kind": "concept",
      "title": "The Place of the S7-300 Today",
      "points": [
        "In the Siemens range it stands between the compact and the high-end controllers",
        "The S7-1500 is its successor for new projects",
        "S7-300 programs are written in STEP 7; the S7-1500 uses TIA Portal",
        "Existing S7-300 plants are maintained and migrated step by step"
      ],
      "explain": "A new machine would not be designed around the S7-300 today, yet the installed base is so large that most engineers meet it early in their career. The practical task is seldom to build with it, and far more often to understand a running program, to replace a failed module, or to plan the move to a current controller, which is the subject of the next lesson.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__016.png",
        "caption": "Siemens controllers in an automation hierarchy: S7-1200, S7-300, S7-400 and S7-1500"
      }
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
