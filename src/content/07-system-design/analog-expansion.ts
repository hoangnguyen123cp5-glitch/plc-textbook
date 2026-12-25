import { TopicContent } from '@/types/content';

export default {
  "slug": "analog-expansion",
  "sourceRef": "6.4",
  "title": "Connecting Analog Expansion Modules",
  "durationMinutes": 8,
  "summary": "Analog expansion modules are installed when a process requires acquiring multi-channel continuous sensor data or generating analog commands.",
  "body": [
    {
      "heading": "6.4 Connecting Analog Expansion Modules",
      "text": "Analog expansion modules are installed when a process requires acquiring multi-channel continuous sensor data or generating analog commands. Available modules include the SM 1231 Analog Input module (4 AI or 8 AI with 13-bit or 16-bit resolution supporting 0–10V, ±10V, 0–20mA, or 4–20mA), the SM 1232 Analog Output module (2 AQ or 4 AQ with 14-bit resolution), the SM 1234 combo module (4 AI / 2 AQ), and specialized SM 1231 RTD and Thermocouple temperature modules. Analog modules attach to the right of the CPU via the sliding bus connector. In TIA Portal, each analog channel is configured individually in the module properties: selecting measurement type (Voltage, Current, or Thermal Sensor), measurement range, and digital interference frequency filtering (50 Hz, 60 Hz, or 400 Hz). The module firmware automatically executes analog-to-digital conversions, filtering out high-frequency electrical noise and updating process image input registers (%IW68, %IW70, etc.) on every scan. Analog output channels (%QW64, %QW66) are similarly configured for 0–10V or 4–20mA and parameterized with safe fallback states in the event of CPU STOP.",
      "keyPoints": [
        "Analog Module Catalog: SM 1231 (4AI / 8AI, 13-bit / 16-bit), SM 1232 (2AQ / 4AQ, 14-bit), SM 1234 (4AI / 2AQ), SM 1231 RTD (Pt100/Pt1000), SM 1231 TC",
        "Channel-by-Channel Configuration: In TIA Portal properties, each input channel is parameterized independently for Voltage (0–10V, ±10V) or Current (4–20mA, 0–20mA)",
        "Interference Frequency Suppression: Hardware ADC integration time configured for 50 Hz or 60 Hz to reject AC line hum with >60 dB attenuation",
        "Hardware Diagnostic Interrupts: Enable wire break and low-limit/high-limit alarms directly in hardware properties; triggers OB82 upon loop failure",
        "Analog Output Fallback Strategy: Configure output channels to either hold last value or force to safe zero (0V / 0mA) upon CPU transitioning to STOP",
        "RTD Temperature Measurement: Pt100/Pt1000 sensors wire directly using 2-wire, 3-wire, or 4-wire compensation; raw integer = temperature x 10 (e.g. 250 = 25.0°C)",
        "Shield Connection: Terminate analog cable shields directly to the grounded metal shield bracket supplied with every S7-1200 analog module"
      ],
      "note": "When configuring 4–20mA current inputs on an SM 1231 module, always enable the 'Wire Break' diagnostic alarm in TIA Portal. If a field sensor wire is severed, the input current drops below 3.6mA, immediately triggering a diagnostic event in the CPU without requiring complex custom ladder code."
    }
  ],
  "figures": [
    {
      "src": "/images/diagrams/transmitter-to-analog-module.svg",
      "caption": "A 4 to 20 mA pressure transmitter connected to an SM 1231 analog input module"
    }
  ],
  "quiz": [
    {
      "q": "What happens to the total 5VDC backplane current budget when adding multiple analog expansion cards?",
      "options": [
        "The CPU internal 5V supply provides up to ~1400–1600mA; if module draw exceeds this, an expansion power supply or decoupling must be used",
        "Analog modules produce their own 5V power",
        "Backplane power is unlimited",
        "Backplane voltage drops to 0V"
      ],
      "answer": 0,
      "explain": "The CPU internal backplane regulator has a strict maximum mA capacity; designers must sum the backplane current draw of all attached cards.",
      "figure": {
        "src": "/images/slides/03-binary-operations/03-bin_carved_001.jpg",
        "caption": "CPU 1214C expanded with multiple right-side signal modules drawing current from the 5 VDC internal bus"
      }
    }
  ],
  "narration": {
    "vi": "Mở rộng analog dùng SM 1231 cho đầu vào và SM 1232 cho đầu ra. Ngoài ra có module chuyên dụng cho cảm biến nhiệt điện trở RTD như SM 1231 AI 4xRTD và module cặp nhiệt ngẫu thermocouple. Các module này có độ phân giải cao và tích hợp sẵn bộ lọc nhiễu. Khi cấu hình trong TIA Portal, chọn đúng loại cảm biến và bù nhiệt đầu lạnh nếu dùng thermocouple. Địa chỉ vùng nhớ analog được hiển thị ngay sau khi kéo module vào rack.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Analog Modules for the S7-1200",
      "points": [
        "Signal modules: separate modules for every S7-1200 CPU except the CPU 1211C",
        "Signal boards: plug into the CPU where space is limited; they fit every CPU",
        "Sensors and actuators are connected without additional amplifiers",
        "Conversion times are very short"
      ],
      "explain": "The analog inputs built into the CPU measure voltage only, and there are just two of them. A process with several transmitters, or with any 4-20 mA signal, therefore needs an analog module. Thermocouples and resistance thermometers have modules of their own, which measure these sensors directly and make a separate transmitter unnecessary.",
      "figure": {
        "src": "/images/diagrams/transmitter-to-analog-module.svg",
        "caption": "A 4 to 20 mA pressure transmitter connected to an SM 1231 analog input module"
      }
    },
    {
      "kind": "concept",
      "title": "Step 1: Add the Module in the Device Configuration",
      "points": [
        "Double-click Device configuration in the project tree",
        "Open the Hardware catalog on the right and find the AI or AQ folder",
        "Select the module that matches the signal to be measured",
        "Drag it to its slot on the rail, as for the CPU and the other modules"
      ],
      "explain": "The project must know the module before the program can use its channels. Select the entry whose order number matches the label of the real module exactly; a similar module with a different number is treated by the CPU as a wrong module. When the module is placed, TIA Portal assigns one input or output word to each channel.",
      "figure": {
        "src": "/images/slides/tia-v18/v18-add-analog-module.webp",
        "caption": "Device configuration of an S7-1200: an analog module is dragged from the Hardware catalog to the slot next to the CPU"
      }
    },
    {
      "kind": "concept",
      "title": "Step 2: Set the Properties of Each Channel",
      "points": [
        "Right-click the module and choose Properties",
        "Measurement type: voltage, current, resistance, thermocouple or RTD",
        "Range of the connected device, for example 4-20 mA or +/-10 V",
        "Diagnostics such as wire break can be enabled for a channel",
        "Smoothing filters the signal and limits ripple"
      ],
      "explain": "An analog channel is general-purpose hardware until it is configured. Type and range must match the connected device, otherwise the raw value is wrong by a constant factor and every scaled value with it. Smoothing trades speed for calm: a strongly filtered level signal is pleasant to read but reacts late to a sudden change.",
      "figure": {
        "src": "/images/slides/tia-v18/v18-analog-channel-type.webp",
        "caption": "Properties of an S7-1200 analog module: the measurement type of channel 0, voltage or current"
      }
    },
    {
      "kind": "concept",
      "title": "Check the Power Budget Before Adding Modules",
      "points": [
        "Every signal module draws current from the 5 V bus supply of the CPU",
        "A CPU 1214C supplies up to 1600 mA to the modules connected to it",
        "Add up the bus current of all modules and compare the sum with this limit",
        "The 24 V sensor supply of the CPU is limited too: 400 mA on a CPU 1214C"
      ],
      "explain": "The number of free slots is not the only limit on expansion. Each module consumes bus current, and the CPU can deliver only a fixed amount. The figures are in the technical data of the CPU and of each module, and adding them up takes a minute. Two-wire transmitters fed from the sensor supply have to be counted in the same way.",
      "figure": {
        "src": "/images/diagrams/s7-1200-5v-power-budget.svg",
        "caption": "Verifying cumulative 5 VDC backplane bus current (1600 mA max) and 24 VDC sensor current (400 mA max) on CPU 1214C"
      }
    },
    {
      "kind": "diagram",
      "title": "Hardware Catalog: The Analog Input Folder",
      "figure": {
        "src": "/images/slides/tia-v18/v18-hardware-catalog-analog.webp",
        "caption": "S7-1200 Hardware catalog with the AI/AQ folder open and two modules listed by order number"
      },
      "explain": "Modules are grouped by function: DI, DQ, AI, AQ. Under AI each entry names the number of channels and the signal types, followed by the order number. The catalog shown is the one of the S7-1200: the AI/AQ folder holds the SM 1234, which has four inputs and two outputs. The AI folder contains the SM 1231 modules."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
