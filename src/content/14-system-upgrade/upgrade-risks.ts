import { TopicContent } from '@/types/content';

export default {
  "slug": "upgrade-risks",
  "title": "Planning and Risk Management",
  "durationMinutes": 9,
  "summary": "A live-line PLC migration is an operation with zero tolerance for failure.",
  "body": [
    {
      "heading": "Planning and Risk Management",
      "text": "A live-line PLC migration is an operation with zero tolerance for failure. If an automated production line cannot restart at the end of a scheduled weekend shutdown, production losses can exceed the total cost of the upgrade. Professional automation engineers mitigate this through a comprehensive Risk Management and Commissioning Plan. The plan centers on three critical pillars: (1) Hardware Wiring Adapters: Rather than manually unscrewing hundreds of field wires—which introduces wire landing errors—engineers utilize pre-fabricated front-connector wiring adapters. These adapters plug directly onto the existing S7-300 terminal front-connectors, routing signals through factory-tested cable harnesses into the new S7-1500 or ET 200MP modules in seconds without disturbing field cables. (2) Formal Risk Register: A living document identifying potential risks (e.g. hidden sensor faults, uncalibrated analog loops, operator unfamiliarity with new HMI screens), scoring their Likelihood and Severity, and defining explicit mitigations. (3) The 15-Minute Rollback Plan: A mandatory contingency protocol where the old PLC hardware is kept mounted on a spare bracket; if severe commissioning roadblocks occur, the team can swap field connectors back to the old CPU within 15 minutes, ensuring the factory restarts production on schedule.",
      "keyPoints": [
        "Pre-Fabricated Wiring Adapters: Dedicated migration front-connectors snap onto existing S7-300 terminal strips, eliminating manual field rewiring errors",
        "Formal Risk Register: Tabular risk matrix evaluating Technical, Operational, and Safety risks with explicit mitigation actions and assigned owners",
        "Dry-Run Virtual Commissioning: Complete simulation using PLCSIM Advanced and digital-twin emulation reduces on-site debugging time by up to 70%",
        "Point-to-Point I/O Verification: Mandatory pre-start protocol verifying 100% of field sensor contacts and actuator movements before running automatic cycles",
        "The 15-Minute Rollback Procedure: Defined step-by-step protocol to reinstall the legacy CPU and reconnect field plugs if go-live abort criteria are met",
        "Go-Live Acceptance Criteria: Explicit checklist (zero active safety faults, 100% I/O verified, 4-hour continuous defect-free test run) required for plant handover",
        "Operator and Maintenance Training: Conducting minimum 4 hours of hands-on HMI alarm navigation and diagnostic training before production launch"
      ],
      "note": "Never discard the old PLC CPU or dismantle the old control panel on Day 1 of commissioning! Keep the legacy CPU mounted on the panel door or on a temporary bracket with its original program intact until the new system has operated continuously and fault-free for at least two full production weeks."
    }
  ],
  "figures": [
    {
      "src": "/images/diagrams/upgrade-audit-fat-rollback.svg",
      "caption": "Shutdown cutover discipline combining block-by-block FAT/SAT testing with a pre-defined rollback trigger and preserved legacy PLC"
    }
  ],
  "quiz": [
    {
      "q": "Why do automation engineers mandate a pre-planned \"15-minute rollback protocol\" during plant upgrade shutdowns?",
      "options": [
        "To ensure the original working legacy system can be safely reconnected and restored before production start if unexpected commissioning hurdles occur",
        "To avoid paying overtime to electricians",
        "Because batteries expire after 15 minutes",
        "To reset the fire alarm"
      ],
      "answer": 0,
      "explain": "A rigorous rollback procedure guarantees that if a newly installed PLC encounters insurmountable commissioning bugs, the factory can resume production on time."
    }
  ],
  "narration": {
    "vi": "Quản lý rủi ro khi nâng cấp bắt đầu từ kế hoạch rollback rõ ràng. Trước khi cắt sang PLC mới, bạn phải backup toàn bộ chương trình cũ và giữ phần cứng cũ ở trạng thái sẵn sàng phục hồi. Acceptance criteria cần được thống nhất trước với khách hàng — chạy bao nhiêu giờ liên tục không lỗi thì mới nghiệm thu. Điều đó tránh tranh chấp và giúp cả hai bên có mục tiêu rõ ràng.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Record the Existing System First",
      "points": [
        "Record the hardware configuration and the settings of every module",
        "Example: the voltage level set for each analog input",
        "Identify the values that must be retained through a power failure",
        "Decide which CPU and HMI versions will be used",
        "Keep the original program and a verified backup"
      ],
      "explain": "The old system is the specification of the new one. Many of its properties are documented nowhere except in the hardware itself: a range switch on a module, a retentive range, a value an operator once entered. Everything that is not recorded before the old controller is removed has to be rediscovered later, under time pressure.",
      "figure": {
        "src": "/images/diagrams/legacy-system-audit-record.svg",
        "caption": "Baseline audit checklist capturing module analog range settings, retentive data, target versions, and a verified live PLC upload"
      }
    },
    {
      "kind": "concept",
      "title": "What the Tools Do Not Convert",
      "points": [
        "Code generated by wizards, and code from protected libraries",
        "Password-protected blocks",
        "Functions based on SM memory, and the settings of the system block",
        "Status charts: watch tables are created instead",
        "Modules other than the CPU in a migration to the S7-1500"
      ],
      "explain": "A conversion that ends without an error message is not a finished program. The list of what is left out is known in advance, so the effort can be estimated: every wizard, every library and every use of special memory in the old program is an item that must be replaced by hand. Counting these items is the realistic basis for the schedule.",
      "figure": {
        "src": "/images/diagrams/unconverted-items-gap-list.svg",
        "caption": "Legacy code and hardware skipped by the conversion tools, and the manual work that replaces each item"
      }
    },
    {
      "kind": "concept",
      "title": "Hardware Details That Change",
      "points": [
        "I/O addresses can shift when the device configuration is changed",
        "Some signals end up on different channels and must be rewired",
        "Startup: select Warm restart - RUN if the machine must restart on its own",
        "System and clock memory bits replace the special memory bits of the S7-200",
        "Use memory bytes above MB32 for them to avoid conflicts with converted code"
      ],
      "explain": "These details do not show up when the program is compiled, only when the machine is switched on. The startup setting is a typical example: with the wrong choice, a CPU that was in STOP before a power failure stays in STOP afterwards, and a machine that used to restart by itself now waits for somebody with a programming device.",
      "figure": {
        "src": "/images/diagrams/upgrade-hw-startup-clock-cfg.svg",
        "caption": "Addressing shifted expansion I/O channels, Warm Restart - RUN startup configuration, and placing System/Clock memory above %MB32"
      }
    },
    {
      "kind": "concept",
      "title": "Test Plan and a Way Back",
      "points": [
        "Compare the converted program with the original, block by block",
        "Test every function of the machine before production is released",
        "Schedule the changeover for a planned shutdown",
        "Keep the old controller and its wiring ready to be put back",
        "Define in advance when the changeover is abandoned and the old system restored"
      ],
      "explain": "Even a carefully prepared migration can fail on the day, because of a function nobody knew about or a device that behaves differently. The shutdown window is limited. A prepared way back makes sure that the plant produces again when the window ends, with the old system if necessary, and that the migration can be repeated later with the missing knowledge added.",
      "figure": {
        "src": "/images/diagrams/upgrade-audit-fat-rollback.svg",
        "caption": "Shutdown cutover discipline combining block-by-block FAT/SAT testing with a pre-defined rollback trigger and preserved legacy PLC"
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
