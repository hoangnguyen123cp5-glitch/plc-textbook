import { TopicContent } from '@/types/content';

export default {
  "slug": "automation-pyramid",
  "title": "The Automation Stack End to End",
  "durationMinutes": 10,
  "summary": "Modern automated manufacturing is structured according to the international standard ANSI/ISA-95 (Enterprise-Control System Integration), which conceptualizes industrial technology as a 5-tier Auto...",
  "body": [
    {
      "heading": "The Automation Stack End to End",
      "text": "Modern automated manufacturing is structured according to the international standard ANSI/ISA-95 (Enterprise-Control System Integration), which conceptualizes industrial technology as a 5-tier Automation Pyramid. Level 0 (Field Level) encompasses physical sensors (inductive proximity, 4–20mA pressure/temperature transmitters, quadrature encoders) and final control elements (solenoid valves, motor contactors, VFDs) operating with physical electrical signals. Level 1 (Control Level) consists of Programmable Logic Controllers (PLCs), PACs, and dedicated motion controllers that sample field I/O and execute deterministic logic within millisecond scan cycles. Level 2 (Supervisory Level) comprises Human-Machine Interfaces (HMI touchscreens) and Supervisory Control and Data Acquisition (SCADA) systems that provide plant-wide visualization, real-time trend archiving, recipe selection, and alarm logging for human operators. Level 3 (Manufacturing Operations Management / MES) tracks work orders, batch execution records, maintenance schedules, and Overall Equipment Effectiveness (OEE) metrics. Level 4 (Enterprise Level / ERP) integrates corporate business software (such as SAP or Oracle) managing global supply chains, customer procurement, and inventory. High-performance industrial Ethernet (PROFINET, OPC-UA) bridges these tiers seamlessly.",
      "keyPoints": [
        "Level 0 (Field Level): Physical instrumentation and electrical energy actuators; 24VDC discrete, 4–20mA analog, and IO-Link protocols",
        "Level 1 (Control Level): Industrial microprocessors (S7-1200/1500) executing deterministic real-time cyclic logic (< 10 ms cycle time)",
        "Level 2 (Supervisory Level): Local HMI touchscreens (SIMATIC Comfort/Unified panels) and centralized SCADA platforms (WinCC Professional) for process supervision",
        "Level 3 (MES Level): Manufacturing Execution Systems governing batch recipes, electronic batch records (EBR), and OEE production tracking",
        "Level 4 (ERP Level): Enterprise Resource Planning systems coordinating business financials, sales orders, raw material logistics, and inventory",
        "OPC Unified Architecture (OPC-UA): Secure, platform-independent, encrypted communication standard bridging Level 1 PLCs directly to Level 3 MES and cloud servers",
        "Temporal Hierarchy: Milliseconds at Levels 0–1; seconds at Level 2; minutes/shifts at Level 3; days/months at Level 4"
      ],
      "note": "Never allow direct corporate office network connections to Level 1 PLC controllers! Industrial cybersecurity standard IEC 62443 mandates separating corporate IT networks from operational technology (OT) plant networks using segmented subnets, managed industrial firewalls, and demilitarized zones (DMZ)."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/15-system-integration/PLC___Slide__023.png",
      "caption": "Figure 15.1: The ISA-95 Industrial Automation Pyramid: Field, Control, SCADA, MES, and ERP Layers"
    }
  ],
  "quiz": [
    {
      "q": "According to the ISA-95 Automation Pyramid, which layer sits directly between the Control Layer (PLCs) and the MES / Business Layer?",
      "options": [
        "SCADA / HMI Supervisory Level (Supervisory Control and Data Acquisition)",
        "The Field Sensor Layer",
        "The Hydraulic Power Unit",
        "The Raw Material Warehouse"
      ],
      "answer": 0,
      "explain": "SCADA (Supervisory Control and Data Acquisition) bridges factory floor real-time PLCs with high-level manufacturing execution and enterprise ERP systems.",
      "figure": {
        "src": "/images/diagrams/profinet-network-diagram.jpg",
        "caption": "Industrial Ethernet / PROFINET plant network linking field drives, S7-1200 PLC, HMI, and SCADA station"
      }
    }
  ],
  "narration": {
    "vi": "Tháp tự động hóa mô tả cách thông tin chảy từ tầng thấp nhất lên cao nhất trong nhà máy. Tầng Field là cảm biến và cơ cấu chấp hành. Tầng Control là PLC và DCS. Tầng Supervisory là SCADA và HMI. Tầng trên cùng là MES và ERP — nơi quản lý kế hoạch sản xuất và kinh doanh. Hiểu tháp này giúp bạn xác định đúng thiết bị và giao thức cho từng tầng.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "The Levels of an Automated Plant",
      "points": [
        "Field level: sensors and actuators on the machine",
        "Control level: PLCs that execute the sequences and control loops",
        "Supervisory level: HMI panels and SCADA systems for the operators",
        "Above it: production management (MES) and business planning (ERP)",
        "SCADA and HMI sit directly between the PLCs and the MES"
      ],
      "explain": "The pyramid is a map for everything covered in this course. Wiring belongs to the field level, programming to the control level, communication to the links between the levels. It also shows the direction of travel: measurements move upward and are condensed into information, while orders move downward and are broken down into commands.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__030.jpeg",
        "caption": "Plant-wide hierarchy spanning field sensors/actuators, PLC controllers, local HMI panels, and supervisory WinCC SCADA stations"
      }
    },
    {
      "kind": "concept",
      "title": "What Travels Between the Levels",
      "points": [
        "Field to control: signals, 24 V digital and 4-20 mA or 0-10 V analog",
        "Control to field: switching commands, analog setpoints and pulse trains",
        "Control to supervision: process values, states and alarms over the network",
        "Supervision to control: setpoints, recipes and operator commands",
        "Reaction times grow from milliseconds at the bottom to hours at the top"
      ],
      "explain": "Each boundary has its own technology, and each was the subject of earlier lessons: terminals and analog modules at the bottom, PROFINET above. The different time scales explain the division of work. Whatever must react within milliseconds stays in the PLC; whatever needs an overview of the whole plant is done one level higher.",
      "figure": {
        "src": "/images/diagrams/isa95-data-flow-levels.svg",
        "caption": "Signals, protocols, and response-time scales from millisecond 24 V / 4–20 mA field I/O up to PROFINET SCADA, MES, and ERP"
      }
    },
    {
      "kind": "concept",
      "title": "Four Technologies, One Plant",
      "points": [
        "Closed-loop control: PID, as in the temperature control of an extruder",
        "High-speed counting and pulse output, as in the control of a rolling system",
        "Analog signal processing, as in pressure control",
        "Communication with a SCADA system that supervises the plant"
      ],
      "explain": "A real installation never uses only one of the techniques of this course. A single line needs temperatures held by PID, lengths measured with high-speed counters, pressures read through analog inputs and a network that reports all of it to the control room. Integration is the skill of making these parts work together in one program and one project.",
      "figure": {
        "src": "/images/diagrams/profinet-network-diagram.jpg",
        "caption": "Unified PROFINET and Modbus TCP plant architecture combining PID loops, high-speed counting, analog drives, and SCADA supervision"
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
