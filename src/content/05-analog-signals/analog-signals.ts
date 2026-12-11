import { TopicContent } from '@/types/content';

export default {
  "slug": "analog-signals",
  "sourceRef": "4.1",
  "title": "Analog Signals (4–20 mA, 0–10 V)",
  "durationMinutes": 9,
  "summary": "Unlike discrete binary signals which exist strictly as ON or OFF, analog signals represent continuous physical phenomena such as temperature, pressure, flow rate, and mechanical displacement.",
  "body": [
    {
      "heading": "4.1 Analog Signals (4–20 mA, 0–10 V)",
      "text": "Unlike discrete binary signals which exist strictly as ON or OFF, analog signals represent continuous physical phenomena such as temperature, pressure, flow rate, and mechanical displacement. In industrial instrumentation, two standardized electrical signal formats dominate: 0–10V (or ±10V) voltage signals and 4–20mA (or 0–20mA) current loops complying with ANSI/ISA-50.00.01. Voltage loops are inexpensive and simple to troubleshoot with a standard voltmeter; however, they suffer from significant signal degradation over long wire runs because lead wire resistance causes voltage drops (V = I * R), and high-impedance voltage inputs are highly susceptible to electromagnetic interference (EMI) from adjacent motor cables. Conversely, 4–20mA current loops provide superior industrial noise immunity: the transmitter dynamically modulates the current in the loop, meaning the signal remains constant regardless of wire length and resistance. Furthermore, 4–20mA incorporates a 'Live Zero': 4mA represents 0% of the process range, whereas a complete wire break or power failure drops loop current to 0mA, allowing the PLC to instantly distinguish between a true zero measurement and a broken field cable.",
      "keyPoints": [
        "Voltage Signals (0–10V, ±10V): Inexpensive; straightforward testing; high susceptibility to capacitive noise coupling and IR lead resistance drop over runs >15m",
        "Current Signals (4–20mA): High noise immunity; loop current is unaffected by cable resistance up to the transmitter voltage compliance limit",
        "Live Zero Principle (4mA): 4mA represents 0% measurement; 0mA indicates a broken cable, open circuit, or transmitter power loss",
        "Current Loop Shunt Resistor: S7-1200 voltage inputs can measure 4–20mA by wiring an external precision 500-ohm (0.1%) shunt resistor across input terminals (producing 2–10V)",
        "2-Wire Loop-Powered Transmitters: The sensor derives its operating power directly from the 4–20mA loop conductors, requiring only two wires",
        "4-Wire Self-Powered Transmitters: The sensor receives external AC/DC mains power via two dedicated wires and outputs an active 4–20mA loop on two signal wires",
        "Digital Communication on 4–20mA: HART (Highway Addressable Remote Transducer) protocol superimposes digital FSK frequency data onto the 4–20mA analog carrier"
      ],
      "note": "Never use 0–10V voltage signals for long-distance field runs or near variable frequency drives (VFDs). Always specify 4–20mA current loops for industrial field sensors to guarantee measurement integrity and automated cable break diagnostics."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/05-analog-signals/05-ana_carved_034.png",
      "caption": "Devices with analog output: thermocouple, pressure sensor, humidity sensor, analog proximity sensor"
    }
  ],
  "quiz": [
    {
      "q": "Why is a 4–20mA current loop preferred over 0–10V signals in noisy factory environments?",
      "options": [
        "Current loops are immune to lead-wire resistance voltage drop and permit \"live zero\" wire-break detection at 0mA",
        "0–10V cannot be sampled by PLCs",
        "4–20mA requires no power supply",
        "Current loops have higher bandwidth than Ethernet"
      ],
      "answer": 0,
      "explain": "In 4–20mA loops, current is identical everywhere regardless of cable length, and any signal below 4mA (0mA) immediately flags a broken cable."
    }
  ],
  "narration": {
    "vi": "Tín hiệu analog biểu diễn đại lượng vật lý liên tục như nhiệt độ, áp suất hay lưu lượng. Hai chuẩn phổ biến nhất là bốn đến hai mươi mili-ampe và không đến mười vôn. Chuẩn dòng bốn đến hai mươi mili-ampe được ưa dùng hơn vì dòng điện không bị suy giảm theo chiều dài dây. Ngoài ra, dòng bốn mili-ampe ở trạng thái tối thiểu giúp phát hiện đứt dây — vì khi đứt dây tín hiệu về không chứ không phải bốn.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Analog Signals Carry a Value, Not Just a State",
      "points": [
        "Also called continuous signals; transmitted as a current or as a voltage",
        "A digital signal has only two states: ON or OFF",
        "An analog signal can take any value in its range",
        "Typical sources: temperature and pressure sensors",
        "Typical receivers: proportional valves and drives"
      ],
      "explain": "A limit switch can say that a tank is full; only an analog sensor can say that it is 63 percent full. Whenever a process must be held at a value, and not merely switched on and off, analog signals are involved. The programming changes accordingly: the program no longer asks whether a signal is present, but how large it is.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_034.png",
        "caption": "Devices with analog output: thermocouple, pressure sensor, humidity sensor, analog proximity sensor"
      }
    },
    {
      "kind": "concept",
      "title": "Standard Ranges: 0-10 V and 4-20 mA",
      "points": [
        "Voltage signals: commonly 0 to 10 V",
        "Current signals: 4 to 20 mA is the most common range in industry",
        "4 mA stands for the start of the measuring range, 20 mA for its end",
        "A transmitter converts the sensor signal into one of these standard ranges"
      ],
      "explain": "Sensors work on many physical principles and produce very different electrical signals. Standard ranges hide this variety: whatever is measured, the PLC input sees 0-10 V or 4-20 mA. A transmitter set for 0 to 200 degrees C delivers 4 mA at 0 degrees and 20 mA at 200 degrees, and any analog input module can read it.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_042.png",
        "caption": "Temperature sensors for 0-200 degrees C feed transmitters that send 4-20 mA to the PLC"
      }
    },
    {
      "kind": "concept",
      "title": "Why 4-20 mA Is Preferred in a Plant",
      "points": [
        "A current is the same at every point of the loop, whatever the cable resistance",
        "A voltage signal loses part of its value along a long cable",
        "Live zero: 4 mA is the lowest measured value; 0 mA can only mean a fault",
        "A reading below 4 mA therefore reveals a broken wire or a failed transmitter"
      ],
      "explain": "Over a few metres inside a cabinet, 0-10 V is simple and works well. Over a hundred metres through a plant, cable resistance and induced noise distort a voltage, while a current signal arrives unchanged. The live zero adds a diagnostic for free, because with 0-10 V a broken wire and a true reading of zero look exactly the same.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_012.png",
        "caption": "Raw value 0 to 27648 plotted against an input of 4 to 20 mA; below 4 mA is marked as wire break"
      }
    },
    {
      "kind": "concept",
      "title": "The PLC Needs a Converter to Read an Analog Signal",
      "points": [
        "The processor works with binary values, 0 and 1",
        "Combining many bits allows a number to be stored",
        "An analog input module converts the signal into a number for the program",
        "An analog output module converts a number back into a voltage or current"
      ],
      "explain": "Inside the PLC there are no volts or milliamperes, only numbers. The analog module is the translator at the boundary, and its quality determines how finely the process can be measured. Once the signal has become a number, everything from the lesson on numeric operations applies: it can be compared, calculated with and stored.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_016.png",
        "caption": "A converter changes the 0-10 V output of a sensor into a 4-20 mA input signal for the PLC"
      }
    },
    {
      "kind": "diagram",
      "title": "Point Level or Continuous Level: Digital or Analog?",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_033.png",
        "caption": "Level sensors grouped into point level measurement and continuous level measurement"
      },
      "explain": "A point-level sensor only reports whether the liquid has reached its position, so it delivers a digital signal. A continuous sensor reports how high the level is, so it delivers an analog signal. The same question can be asked of every device in a plant."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
