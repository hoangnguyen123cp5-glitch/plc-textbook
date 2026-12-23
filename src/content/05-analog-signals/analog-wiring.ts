import { TopicContent } from '@/types/content';

export default {
  "slug": "analog-wiring",
  "sourceRef": "4.2",
  "title": "Wiring Analog Inputs and Outputs",
  "durationMinutes": 9,
  "summary": "Proper physical wiring and shielding are critical to prevent ground loops and electromagnetic interference from corrupting sensitive analog readings.",
  "body": [
    {
      "heading": "4.2 Wiring Analog Inputs and Outputs",
      "text": "Proper physical wiring and shielding are critical to prevent ground loops and electromagnetic interference from corrupting sensitive analog readings. Analog wiring must utilize individually shielded twisted-pair (STP) cables routed in grounded metallic conduits segregated from 400VAC motor power conductors by at least 200 mm. Grounding the cable shield requires strict discipline: the overall shield must be grounded at ONE end only—typically at the PLC control panel's dedicated analog grounding busbar using a 360-degree shield clamp. Grounding both ends of a cable shield creates circulating ground loop currents caused by earth potential differences between distant plant locations, introducing devastating 50Hz/60Hz AC ripple into the analog measurement. For 2-wire loop-powered transmitters, the +24VDC power supply connects to the transmitter positive terminal, the transmitter negative terminal connects to the PLC analog input channel (+), and the PLC analog common (-) connects back to 0VDC (M). For analog outputs driving proportional valves or VFD speed references, two-wire shielded cables connect the PLC AQ channel directly to the actuator input impedance load.",
      "keyPoints": [
        "Shielded Twisted-Pair (STP) Cabling: Twisting cancels magnetic noise induction; braided copper or foil shield repels electrostatic noise fields",
        "Single-Point Shield Grounding Rule: Terminate cable shields strictly at the control enclosure end using 360-degree conductive saddle clamps; leave the field end isolated",
        "Ground Loop Hazard: Connecting cable shields to ground at both ends induces large circulating ground currents, generating artificial measurement fluctuations",
        "2-Wire Transmitter Topology: 24VDC (+) -> Transmitter (+) -> Transmitter (-) -> PLC AI (+) -> PLC AI (-) -> Power Supply 0VDC (M)",
        "4-Wire Transmitter Topology: External Power connects to Line/Neutral or L+/M; isolated analog output terminals connect to PLC AI (+) and AI (-)",
        "Analog Output Wiring: PLC AQ channels (0–10V or 4–20mA) connect to field actuators; observe maximum load resistance limits (typically <= 500 ohms for current outputs)",
        "Cable Conduit Segregation: Maintain >= 200 mm physical spacing between analog signal conduits and 3-phase AC motor or inverter power cables"
      ],
      "note": "If an analog reading in TIA Portal fluctuates wildly when a nearby motor starts, the root cause is almost always an ungrounded cable shield, a shield grounded at both ends creating a ground loop, or routing signal cables inside the same wire duct as inverter output leads."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/05-analog-signals/05-ana_carved_018.png",
      "caption": "Sensor circuit with brown +V, white switching output, black linear output and blue 0 V wires"
    }
  ],
  "quiz": [
    {
      "q": "How must the shield of an analog signal cable be grounded to prevent ground loops?",
      "options": [
        "Ground both ends securely to separate machine frames",
        "Ground the shield at only ONE end (typically at the PLC cabinet side) to an equipotential PE busbar",
        "Leave the shield disconnected at both ends",
        "Connect the shield to 24VDC positive"
      ],
      "answer": 1,
      "explain": "Grounding analog shields at a single point prevents circulating noise currents caused by earth potential differences between distant plant locations."
    }
  ],
  "narration": {
    "vi": "Đấu dây analog cần cẩn thận hơn tín hiệu số vì nhiễu rất dễ ảnh hưởng đến giá trị đo. Dùng cáp xoắn đôi có vỏ bọc chống nhiễu và nối đất vỏ bọc tại một đầu duy nhất để tránh vòng đất. Với cảm biến hai dây loại dòng, nối nguồn qua cảm biến rồi về đầu vào analog của module. Với cảm biến ba hoặc bốn dây, nguồn cảm biến và tín hiệu được tách riêng. Kiểm tra cực tính cộng và trừ trước khi cấp nguồn.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Three Wiring Cases for Analog Signals",
      "points": [
        "Sensor with a voltage output connected to an analog input",
        "Sensor with a current output connected to an analog input",
        "Load connected to the output of an analog output module",
        "Every channel has a signal terminal and a reference terminal"
      ],
      "explain": "Almost every analog connection in a cabinet is one of these three cases. Before wiring, read two data sheets: that of the sensor or actuator, for the kind of signal and the supply it needs, and that of the module, for the terminals of the channel. A sensor may offer more than one output, and only the linear output belongs on an analog input.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_018.png",
        "caption": "Sensor circuit with brown +V, white switching output, black linear output and blue 0 V wires"
      }
    },
    {
      "kind": "concept",
      "title": "Current Sensors: Two-Wire and Four-Wire Transmitters",
      "points": [
        "Two-wire transmitter: supply and 4-20 mA signal share one pair of wires",
        "Four-wire transmitter: one pair for the supply, a second pair for the signal",
        "24 V DC supply, transmitter and analog input form one closed loop",
        "The module measures the loop current, not a voltage against ground"
      ],
      "explain": "The two-wire transmitter is the most common device in process plants because it needs the least cabling: it takes its operating power from the same loop that carries the measurement. The loop must be closed and correctly polarised, otherwise no current flows and the input reads a fault. Devices such as isolators can pass one signal on to two receivers.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_041.png",
        "caption": "Loop-powered sensor sending 4-20 mA through an isolator to a PLC input and a digital indicator"
      }
    },
    {
      "kind": "concept",
      "title": "Voltage Outputs: Connecting the Load",
      "points": [
        "The load is connected between the output terminal and the analog reference",
        "Typical loads: proportional valves and the setpoint inputs of drives",
        "Two-wire connection: simple; the voltage drop in the cable is not corrected",
        "Some modules add sense lines S+ and S- that measure the voltage at the load"
      ],
      "explain": "An analog output behaves like a small adjustable source, and its accuracy is only as good as the connection. With a short cable the simple two-wire connection is sufficient. Where a module offers sense lines, they report the voltage that actually arrives at the load, and the module raises its output until the load receives exactly the commanded value.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_023.png",
        "caption": "Wiring diagram of an analog voltage output: output QV, sense lines S+ and S-, reference and load RL"
      }
    },
    {
      "kind": "concept",
      "title": "Protecting the Signal from Interference",
      "points": [
        "Use shielded twisted-pair cable for analog signals",
        "Connect the cable shield to ground at one end only, normally in the cabinet",
        "Route analog cables apart from motor and power cables",
        "Keep the cables as short as the installation allows"
      ],
      "explain": "An analog input cannot tell signal from interference: every millivolt that is coupled into the cable appears as a false measurement. A shield grounded at both ends connects two points of the plant that are rarely at the same potential, and the resulting current in the shield disturbs the very signal it should protect. Grounding at one end avoids this loop.",
      "figure": {
        "src": "/images/diagrams/analog-shield-grounding.svg",
        "caption": "Single-end cabinet shield grounding and physical cable separation to prevent ground loops and VFD noise"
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
