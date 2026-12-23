import { TopicContent } from '@/types/content';

export default {
  "slug": "why-upgrade",
  "title": "Why and When to Upgrade",
  "durationMinutes": 9,
  "summary": "Upgrading an industrial control system is a major capital investment that requires clear technical and business justifications.",
  "body": [
    {
      "heading": "Why and When to Upgrade",
      "text": "Upgrading an industrial control system is a major capital investment that requires clear technical and business justifications. A modernization project is rarely initiated merely because newer hardware exists; rather, it is driven by four primary operational risk factors: (1) Hardware Obsolescence: When manufacturers declare a PLC family 'Discontinued' (as Siemens did with S7-200 and S7-300), original spare parts become scarce, lead times lengthen to months, and emergency replacement modules on secondary markets surge to 500% of original price. (2) Production Reliability and Unplanned Downtime: Aging power supplies, failing memory capacitors, and oxidised backplane connectors cause intermittent, catastrophic line stoppages. (3) Regulatory and Functional Safety Standards: Modern machinery directives (ISO 13849-1, IEC 62061) mandate Performance Level d/e (PL d/e) and SIL 2/3 safety integration that legacy discrete relay panels or vintage PLCs cannot support. (4) Digital Transformation and IIoT: Modern manufacturing execution systems (MES) and enterprise resource planning (ERP) platforms require native OPC-UA, MQTT, and secure Industrial Ethernet connectivity to track Overall Equipment Effectiveness (OEE) and energy metrics.",
      "keyPoints": [
        "Obsolescence Lifecycle Stages: Active Phase -> Discontinuation Announcement -> Spare Parts Phase (10 years) -> Legacy / End-of-Life",
        "Total Cost of Ownership (TCO): When the annual cost of emergency spare parts and downtime exceeds the one-time modernization cost, migration is economically mandatory",
        "Functional Safety Mandates: Legacy systems require separate hardwired safety circuits; modern S7-1200F/1500F CPUs integrate safety over PROFINET via PROFIsafe",
        "Industry 4.0 Integration: Modern controllers feature native OPC-UA servers, web APIs, and encrypted TLS communication for cloud telemetry",
        "Production Capacity Limits: Aging CPUs with exhausted work memory and slow scan times restrict throughput and process optimization",
        "Scheduled Plant Shutdown Windows: Major migrations must be synchronized with scheduled annual maintenance turnarounds to minimize revenue loss"
      ],
      "note": "Always evaluate the complete system scope before proposing an upgrade! Upgrading a legacy PLC CPU frequently necessitates upgrading the connected HMI panel (e.g. migrating ProTool or WinCC Flexible to WinCC Comfort/Unified) and obsolete serial variable frequency drives."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/14-system-upgrade/PLC___Slide__009.jpeg",
      "caption": "SIMATIC S7-200 SMART CPU SR40 with its terminal rows and serial port"
    }
  ],
  "quiz": [
    {
      "q": "What is the primary business risk of maintaining obsolete legacy PLCs (e.g. S7-200 or S7-300) in 24/7 manufacturing plants?",
      "options": [
        "Spare modules are no longer manufactured, leading to exorbitant secondary-market prices and catastrophic prolonged downtime in the event of a failure",
        "Modern programming software will not run on Windows 11",
        "The CPUs run out of serial numbers",
        "Ethernet switches refuse to connect to them"
      ],
      "answer": 0,
      "explain": "When manufacturers declare hardware mature/discontinued, replacement modules become scarce, risking weeks of catastrophic production line stoppage."
    }
  ],
  "narration": {
    "vi": "Nâng cấp PLC không chỉ vì phần cứng hỏng. Có nhiều lý do chiến lược hơn: thiết bị cũ hết linh kiện thay thế, nhà cung cấp ngừng hỗ trợ phần mềm, hoặc dây chuyền cần tích hợp thêm công nghệ mới như IIoT hay cloud. Giữ PLC cũ quá lâu đồng nghĩa với rủi ro dừng máy đột ngột mà không có phụ tùng thay thế — chi phí đó thường lớn hơn nhiều so với đầu tư nâng cấp chủ động.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "What an Upgrade Involves",
      "points": [
        "The controller programs are upgraded: PLC, HMI and SCADA",
        "The electrical system is rewired where the new devices require it",
        "The control part is renewed while the mechanical part is kept",
        "The program is modified and optimised, for example to save energy",
        "Discontinued devices are replaced: PLCs, HMIs, servo drives"
      ],
      "explain": "A machine usually outlives its control system: the mechanics still work when the electronics are no longer made. An upgrade keeps the investment in the machine and renews what has aged. Since it is a project in its own right, it is also the opportunity to correct weaknesses of the old program that everyone had learned to live with.",
      "figure": {
        "src": "/images/diagrams/machine-retrofit-scope.svg",
        "caption": "Control retrofit scope: retaining mechanical frames and motors while renewing obsolete PLCs, HMIs, drives, and cabinet wiring"
      }
    },
    {
      "kind": "concept",
      "title": "Reasons for Migrating",
      "points": [
        "Modernisation of the plant",
        "Protection of the investment already made",
        "A move to modern engineering: more efficient work and more flexibility",
        "A basis for future modifications",
        "Lower operating costs; spare parts for discontinued devices become scarce"
      ],
      "explain": "The strongest argument is risk. As long as an old controller runs, it costs nothing; on the day it fails and no replacement can be bought, the whole plant stands still. A planned migration is carried out at a time chosen by the operator, and an emergency replacement is not. The other reasons turn the unavoidable expense into an improvement.",
      "figure": {
        "src": "/images/diagrams/legacy-lifecycle-risk-curve.svg",
        "caption": "Product lifecycle phases showing escalating spare-part scarcity and unscheduled downtime risk after controller discontinuation"
      }
    },
    {
      "kind": "concept",
      "title": "What the S7-1200 Adds to the S7-200",
      "points": [
        "The S7-1200 is the successor that gradually replaces the S7-200",
        "A PROFINET interface is integrated in every CPU",
        "An integrated web server gives access to system and process diagnostics",
        "The modular design can be expanded with further inputs and outputs",
        "I/O addresses can be changed by the user; on the S7-200 they are fixed"
      ],
      "explain": "The differences that matter in a migration are those that change how the program is written. Networking moves from serial interfaces to Ethernet, and the memory model changes from fixed V memory to data blocks. These points explain why a program cannot simply be copied and why the conversion tool leaves work for the engineer.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__009.jpeg",
        "caption": "SIMATIC S7-200 SMART CPU SR40 with its terminal rows and serial port"
      }
    },
    {
      "kind": "concept",
      "title": "What the S7-1500 Adds to the S7-300",
      "points": [
        "Much faster processing, a faster backplane bus and shorter reaction times",
        "PROFINET is a standard interface",
        "An integrated display allows settings such as the IP address without tools",
        "System error messages are not lost, even when the CPU is in STOP",
        "Both systems are modular and take up to 32 modules"
      ],
      "explain": "For the user the change from the S7-300 to the S7-1500 is smaller than it looks: shape, mounting and module concept are similar, and comparable models are similarly priced. The gain lies in speed, in built-in diagnostics and in the engineering with TIA Portal. The display alone saves many trips with a laptop during commissioning and service.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__006.png",
        "caption": "Two modular stations side by side, each expandable to a maximum of 32 modules"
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
