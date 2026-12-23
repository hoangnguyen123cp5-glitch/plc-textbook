import { TopicContent } from '@/types/content';

export default {
  "slug": "point-to-point",
  "sourceRef": "6.1",
  "title": "Point-to-Point Communication",
  "durationMinutes": 14,
  "summary": "Point-to-Point (PtP) serial communication remains a vital industrial networking standard for connecting micro-PLCs to peripheral field instrumentation: digital power meters, weigh-scale indicators,...",
  "body": [
    {
      "heading": "6.1 Point-to-Point Communication",
      "text": "Point-to-Point (PtP) serial communication remains a vital industrial networking standard for connecting micro-PLCs to peripheral field instrumentation: digital power meters, weigh-scale indicators, barcode readers, temperature controllers, and variable frequency drives. The S7-1200 supports serial communication via Communication Modules (CM 1241) mounted to the left of the CPU, or compact Communication Boards (CB 1241) inserted into the CPU front bezel. Two physical electrical standards are supported: RS232 (unbalanced single-ended signaling, point-to-point only, maximum distance 15 meters, sensitive to ground noise) and RS485 (balanced differential signaling across a twisted wire pair (terminals TA/TB or A/B), multi-drop bus supporting up to 32 transceivers, cable lengths up to 1200 meters at 187.5 kbps). The dominant protocol on serial lines is Modbus RTU: an open master-slave protocol where a single Master polls multiple Slaves (addressed 1 to 247). In TIA Portal, serial networks are programmed using standardized function blocks: MB_COMM_LOAD initializes the serial port hardware (baud rate, parity, stop bits), while MB_MASTER executes cyclic read/write requests (Function Code 03 for Read Holding Registers, Function Code 06/16 for Write Holding Registers) mapped to Data Block arrays.",
      "keyPoints": [
        "RS232 Physical Standard: Single-ended voltage signals (±12V); maximum 15m distance; restricted strictly to 1-to-1 device connections",
        "RS485 Differential Standard: Differential voltage signaling across twisted pair (A/B); high common-mode noise rejection; up to 1200m distance; multi-drop bus for 32 nodes",
        "120-Ohm Termination Resistors: High-speed RS485 lines require 120-ohm termination resistors switched ON at both physical ends of the cable to prevent signal reflections",
        "Modbus RTU Protocol Architecture: Strict Master/Slave polling; Master initiates all queries; Slaves never transmit spontaneously; binary frame format with 16-bit CRC error checking",
        "Modbus Register Addressing: Discrete Inputs (10001+), Coils (00001+), Input Registers (30001+), and Holding Registers (40001+)",
        "MB_COMM_LOAD Instruction: Configures hardware baud rate (9600, 19200, 38400, 115200 bps), parity (Even/Odd/None), and assigns communication buffers",
        "MB_MASTER Function Block: Executes read/write commands: MODE (0=Read, 1=Write), DATA_ADDR (40001), DATA_LEN (register count), and DATA_PTR (pointer to DB array)"
      ],
      "note": "On an RS485 Modbus RTU network, ensure that the two bus-end devices have their 120-ohm termination resistors switched ON, and all intermediate devices have termination switched OFF! Missing or extra termination resistors cause severe signal reflections, leading to intermittent CRC communication timeout faults."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/11-communication/PLC___Slide__005.jpg",
      "caption": "Nine-pin serial connector with the RS232 signals DCD, RxD, TxD, DTR, GND, DSR, RTS, CTS and RI"
    }
  ],
  "quiz": [
    {
      "q": "What value of terminating resistor must be installed at both physical ends of an RS485 Modbus RTU daisy-chain cable?",
      "options": [
        "10 ohms",
        "120 ohms",
        "10,000 ohms",
        "No resistor is required"
      ],
      "answer": 1,
      "explain": "A 120-ohm terminating resistor matches the characteristic impedance of standard shielded twisted-pair cables to eliminate signal reflections."
    }
  ],
  "narration": {
    "vi": "Truyền thông điểm-điểm là kết nối trực tiếp giữa hai thiết bị qua cáp serial. RS232 dùng trong khoảng cách ngắn, RS485 đi được vài trăm mét và hỗ trợ nhiều thiết bị trên cùng một đường dây. Modbus RTU và giao thức USS của Siemens đều chạy trên nền RS485. Trong TIA Portal, bạn dùng instruction Send_P2P và Receive_P2P để trao đổi dữ liệu với biến tần hoặc thiết bị đo lường.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Point-to-Point: Serial Communication Defined by the Program",
      "points": [
        "PtP is character-based serial communication over a standard UART",
        "The user program defines and implements the protocol itself",
        "The CM 1241 RS232 and CM 1241 RS485 modules provide the electrical interface",
        "Up to three communication modules are mounted to the left of the CPU",
        "The modules are supplied by the CPU and show send and receive activity by LEDs"
      ],
      "explain": "Many devices in a plant are not controllers and do not speak an automation network: barcode readers, scales, printers, older instruments. They send and expect plain characters over a serial line. Point-to-point communication gives the PLC a serial port and leaves the meaning of the characters entirely to the program.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__005.jpg",
        "caption": "Nine-pin serial connector with the RS232 signals DCD, RxD, TxD, DTR, GND, DSR, RTS, CTS and RI"
      }
    },
    {
      "kind": "concept",
      "title": "Ready-Made Protocols: USS and Modbus RTU",
      "points": [
        "Instruction libraries are provided for the USS drive protocol",
        "Further libraries: Modbus RTU master and Modbus RTU slave",
        "RS232 connects exactly two devices over a short distance",
        "RS485 is a bus: several devices share one twisted-pair cable",
        "An RS485 line is terminated with 120 ohm at both ends"
      ],
      "explain": "Not every serial protocol has to be programmed character by character. For the two that matter most in practice, drives on USS and instruments on Modbus RTU, the libraries hide the telegram handling behind a few blocks. The termination resistors are a frequent source of trouble: without them, signals are reflected at the cable ends and corrupt the data.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__007.jpeg",
        "caption": "S7-1200 connected to several SINAMICS V20 drives and their motors over a USS bus"
      }
    },
    {
      "kind": "concept",
      "title": "Port Configuration",
      "points": [
        "Baud rate: default 9.6 kbit/s; options from 300 baud to 115.2 kbit/s",
        "Parity: none by default; alternatively even, odd, mark or space",
        "Stop bits: one by default, or two",
        "Flow control exists for RS232 only: hardware (RTS/CTS) or software (XON/XOFF)",
        "Both partners must use identical settings"
      ],
      "explain": "A serial link has no negotiation: if the two sides disagree in a single parameter, every character is received wrongly, and the only symptom is meaningless data or none at all. The settings of the other device are fixed by its manual, so the port of the PLC is set to match them, not the other way round.",
      "figure": {
        "src": "/images/diagrams/rs232-rs485-uart-frame-config.svg",
        "caption": "Matching UART baud rate, data bits, parity, stop bits, and RS232 RTS/CTS or XON/XOFF flow control across serial partners"
      }
    },
    {
      "kind": "concept",
      "title": "Two Ways to Configure, and Which One Wins",
      "points": [
        "Device configuration: stored in the CPU and applied at every start",
        "Instructions PORT_CFG, SEND_CFG and RCV_CFG change the settings in RUN",
        "Values set by the instructions override the device configuration",
        "They are not retained: after STOP or a power cycle the configuration applies again"
      ],
      "explain": "For a fixed partner the device configuration is sufficient, and it has the advantage that the settings are visible in the project. The configuration instructions are for cases where the program must adapt at run time, for example to switch the baud rate when a different device is connected. After a restart the program must then set its values again.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__018.jpeg",
        "caption": "SEND_CFG box with the inputs REQ, PORT, RTSONDLY, RTSOFFDLY, BREAK and IDLELINE"
      }
    },
    {
      "kind": "concept",
      "title": "Sending and Receiving Messages",
      "points": [
        "SEND_PTP hands a buffer to the module; the program continues while it is sent",
        "RCV_PTP checks for a received message and copies it to the CPU",
        "The receive configuration defines how a message starts and ends",
        "RCV_RST clears the receive buffer of the module",
        "SGN_GET and SGN_SET read and set the RS232 control signals"
      ],
      "explain": "Sending is simple; receiving is where the design work lies, because the module must be told what a complete message is: a start character, an end character, a fixed length or a length field inside the message. If these conditions do not match what the device really sends, messages are cut in two or merged, although the wiring is perfectly in order.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__016.jpeg",
        "caption": "RCV_RST box with the inputs REQ and PORT and the outputs DONE, ERROR and STATUS"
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
