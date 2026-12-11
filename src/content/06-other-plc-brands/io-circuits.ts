import { TopicContent } from '@/types/content';

export default {
  "slug": "io-circuits",
  "sourceRef": "5.2",
  "title": "Input and Output Circuits",
  "durationMinutes": 9,
  "summary": "The semiconductor physics of sinking and sourcing digital I/O applies identically across all PLC vendors; however, terminal labeling and common-bus topologies differ significantly between European...",
  "body": [
    {
      "heading": "5.2 Input and Output Circuits",
      "text": "The semiconductor physics of sinking and sourcing digital I/O applies identically across all PLC vendors; however, terminal labeling and common-bus topologies differ significantly between European and Japanese designs. In Europe (Siemens), 24VDC Sinking DI (PNP compatible) is standard. In Japan (Mitsubishi and Omron), NPN sinking transistor logic was historically dominant due to early bipolar semiconductor availability. On the Mitsubishi FX3U, digital input circuits feature a dedicated 'S/S' (Sink/Source) terminal: connecting S/S to +24VDC configures the inputs as NPN sinking (switched to 0VDC); connecting S/S to 0VDC configures the inputs as PNP sourcing (switched to +24VDC). Omron CP1H controllers feature grouped inputs with independent 'COM' terminals (e.g. COM0, COM1) allowing mixed sinking and sourcing configurations across different input banks. For digital outputs, both brands provide either 2.0A electromechanical relay contacts (capable of switching up to 250VAC or 30VDC) or 0.5A solid-state transistor outputs. Japanese transistor outputs are typically NPN open-collector (sinking outputs that switch the load to ground), requiring external loads to connect to +24VDC.",
      "keyPoints": [
        "Mitsubishi S/S Configuration Jumper: Connecting S/S to +24V sets NPN Sink input mode; connecting S/S to 0V sets PNP Source input mode",
        "Omron COM Grouping: Independent COM terminals allow isolation between distinct sensor banks, but internal bridge shorts occur if cross-wired",
        "NPN vs PNP Transistor DO: European S7-1200 DO is PNP sourcing (switches +24V to load); Japanese FX/CP DO is typically NPN sinking (switches load to 0V)",
        "Relay Output Equivalence: 2.0A resistive / inductive load rating across all brands; mechanical contact lifetime ~100,000 operations under full load",
        "Analog Module Terminals: Omron and Mitsubishi analog cards support selectable 0–10V or 4–20mA via DIP switches or software buffer memories",
        "Terminal Block Screw Formats: Japanese PLCs traditionally feature M3 phillips/slotted screw terminal barriers; modern variants offer push-in spring clamps"
      ],
      "note": "Never connect a 24VDC PNP sensor directly to an input configured for NPN mode! In NPN mode, the PLC terminal sits at +24V potential waiting to be pulled down to 0V; applying external +24V from a PNP sensor will fail to register or cause reverse current flow."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/06-other-plc-brands/06-oth_carved_020.jpg",
      "caption": "Supply terminals of two FX1S models: + and - on the DC version, L and N on the AC version"
    }
  ],
  "quiz": [
    {
      "q": "When wiring an NPN (sinking output) proximity sensor to a PLC input, how must the PLC common terminal be biased?",
      "options": [
        "Common terminal must be connected to +24VDC (sourcing input circuit)",
        "Common terminal must be connected to 0VDC",
        "Common terminal must be connected to Earth",
        "Common terminal is left floating"
      ],
      "answer": 0,
      "explain": "An NPN sensor pulls the signal pin to 0VDC; therefore, the PLC input circuit must source current from +24VDC through its common terminal."
    }
  ],
  "narration": {
    "vi": "Mạch DI và DO của Omron và Mitsubishi về nguyên lý giống Siemens nhưng có một số khác biệt về sơ đồ chân. Omron CP1H có các cổng đầu vào sinking mặc định, cần nguồn ngoài 24VDC. Đầu ra có hai loại: transistor NPN cho tải DC và relay cho tải AC. Mitsubishi FX3U tương tự nhưng cũng cung cấp loại đầu ra transistor PNP. Khi thay thế PLC của hãng này bằng hãng khác, phải kiểm tra lại toàn bộ sơ đồ đấu dây.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Check the Supply Before Applying Power",
      "points": [
        "Compact PLCs of both brands exist for 24 V DC and for 220 V AC supply",
        "Terminals marked L and N: AC supply; terminals marked + and -: 24 V DC",
        "A 24 V DC model must receive 24 V; a higher voltage can destroy the CPU board",
        "Fit a line filter where motors, welders and servos disturb the mains"
      ],
      "explain": "The most expensive wiring mistake is also the simplest: mains voltage on a DC model. Read the nameplate, or failing that the terminal markings, before the first power-up. A clean supply matters as much as the correct one, because interference on the supply shows up later as unstable analog readings and positioning errors.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_020.jpg",
        "caption": "Supply terminals of two FX1S models: + and - on the DC version, L and N on the AC version"
      }
    },
    {
      "kind": "concept",
      "title": "Inputs: Push Buttons, NPN Sensors and PNP Sensors",
      "points": [
        "Push button: one pole to the supply, the other to the input; COM closes the circuit",
        "NPN sensor: switches the input to 0 V, so the input common goes to +24 V",
        "PNP sensor: switches +24 V to the input, so the input common goes to 0 V",
        "Use all NPN or all PNP sensors on one PLC to keep the wiring consistent"
      ],
      "explain": "An input is on when current flows through it, and current needs a complete path: supply, switching device, input, common. The sensor type decides at which end of that path the switch sits, and the common terminal must be connected to the opposite potential. NPN sensors are widespread on Japanese machines, PNP sensors on European ones.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_035.png",
        "caption": "Mitsubishi sink input and source input wiring: the S/S terminal is linked to 24V or to 0V"
      }
    },
    {
      "kind": "concept",
      "title": "What Inputs Are Used For, and What Goes Wrong",
      "points": [
        "Push buttons: run, stop, forward, reverse, emergency stop",
        "Photoelectric and proximity sensors; fault contacts of drives and servos",
        "Encoder pulses must be wired to the high-speed inputs",
        "Wrong wiring can short the built-in 24 V supply; the PLC then fails to start",
        "Devices that draw a high current need an external 24 V supply"
      ],
      "explain": "The built-in 24 V supply of a compact PLC is meant for a handful of sensors, not for the whole machine. Overloading or shorting it is the usual reason why a newly wired PLC stays dark or buzzes at power-up. Wire the inputs exactly as shown in the diagram of the manufacturer, and look up the connection type of each sensor first.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_016.jpg",
        "caption": "Three input circuits of an Omron CP1E: a contact, and two sensors with a sensor power supply"
      }
    },
    {
      "kind": "concept",
      "title": "Outputs: Relay or Transistor",
      "points": [
        "Relay output (Mitsubishi code MR): COM and Y act as a normally open contact",
        "Relay outputs switch AC or DC loads, but only at about 1 to 5 Hz",
        "Transistor output (code MT): fast, from 1 kHz up to 100 kHz for pulse outputs",
        "Transistor outputs are for DC only; 220 V AC destroys them at once",
        "Always wire an output through a load, never directly across the supply"
      ],
      "explain": "The output type is part of the order code and cannot be changed afterwards, so it has to be decided when the PLC is selected. Relay outputs are universal but slow and wear out with every operation. Transistor outputs are needed wherever pulses are generated, for example to command a servo or a stepper drive.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_017.jpg",
        "caption": "Output wiring of an Omron CP1E: load L and its supply connected between OUT and COM"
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
