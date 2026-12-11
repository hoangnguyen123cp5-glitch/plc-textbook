import { TopicContent } from '@/types/content';

export default {
  "slug": "pwm-output",
  "sourceRef": "4.3",
  "title": "Pulse Output with PWM",
  "durationMinutes": 11,
  "summary": "Pulse Width Modulation (PWM) is a solid-state control technique where a digital output is switched between ON and OFF at a constant carrier frequency, while dynamically modulating the ratio of ON t...",
  "body": [
    {
      "heading": "4.3 Pulse Output with PWM",
      "text": "Pulse Width Modulation (PWM) is a solid-state control technique where a digital output is switched between ON and OFF at a constant carrier frequency, while dynamically modulating the ratio of ON time to the total cycle period (known as the Duty Cycle: 0.0% to 100.0%). The S7-1200 controller with transistor outputs (DC/DC/DC variants) incorporates up to four dedicated hardware pulse generators (Pulse 1 through Pulse 4) capable of generating PWM signals on outputs %Q0.0, %Q0.1, %Q0.2, and %Q0.3 at frequencies up to 100 kHz. In TIA Portal, configuring a pulse generator as PWM allows the automation engineer to define the timebase (milliseconds or microseconds) and the period duration (e.g. 10 ms for a 100 Hz signal). Programmatic control is executed via the CTRL_PWM instruction block, where the user passes a numeric duty cycle (scaled from 0 to 100, or 0 to 10,000 for high resolution). By modulating duty cycle, the average electrical power delivered to a load is controlled with near-zero heat dissipation in the switching transistor. Industrial applications include modulating electric heating elements via solid-state relays (SSR), controlling proportional hydraulic solenoid valves, and modulating small DC motor velocities.",
      "keyPoints": [
        "PWM Fundamental Principle: Fixed carrier frequency (period T); modulated pulse width (ON time t_on); Average Voltage = V_supply * (t_on / T)",
        "Hardware Pulse Generators: Up to 4 on-board hardware pulse generators operating on fast transistor outputs %Q0.0–%Q0.3; up to 100 kHz switching speed",
        "Zero-Loss Solid-State Switching: Power MOSFET transistors operate purely saturated (ON) or cutoff (OFF), minimizing internal thermal dissipation",
        "CTRL_PWM System Block: System instruction block that activates/deactivates the pulse generator and writes new duty cycle values on the fly",
        "Timebase Options: Microseconds (µs) or milliseconds (ms); selectable period duration from 10 µs to 65,535 ms",
        "Duty Cycle Formatting: Scaled as Hundredths (0 to 10,000 where 5000 = 50.00% duty cycle) or integer percent (0 to 100)",
        "Industrial Applications: Proportional heating chamber control via SSRs, LED industrial lighting dimming, chemical metering pump pulse stroking"
      ],
      "note": "PWM pulse generation is ONLY supported on DC/DC/DC CPUs with solid-state transistor outputs! Never attempt to configure PWM on AC/DC/Relay CPUs; electromechanical relays have a maximum switching rate of 1 Hz, and attempting to switch them with PWM will destroy the mechanical relay contacts within minutes."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/09-high-speed-counting/PL___Slide_4_020.jpeg",
      "caption": "Figure 9.3: Pulse Width Modulation (PWM) Duty Cycle Control on Fast S7-1200 Transistor Outputs"
    }
  ],
  "quiz": [
    {
      "q": "What parameter of a Pulse Width Modulation (PWM) signal is modulated to control the power delivered to a DC heater or motor?",
      "options": [
        "Carrier frequency",
        "Duty cycle (ratio of ON time to total period)",
        "Output voltage amplitude",
        "Phase shift"
      ],
      "answer": 1,
      "explain": "PWM holds frequency constant while modulating the duty cycle percentage (0% to 100%) to vary the average power transferred."
    }
  ],
  "narration": {
    "vi": "PWM là tín hiệu xung vuông với tần số cố định nhưng độ rộng xung thay đổi được. Duty cycle càng cao thì thiết bị nhận càng nhiều năng lượng. S7-1200 hỗ trợ PWM trực tiếp trên ngõ ra transistor. Bạn kích hoạt trong Device Configuration, rồi dùng instruction CTRL_PWM để thay đổi duty cycle từ chương trình PLC mà không cần dừng xung.",
    "durationSec": 28,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "PWM: Controlling Power by Pulse Width",
      "points": [
        "A PWM signal is a pulse train with a fixed period T",
        "The pulse width T0 is the time for which the output is on in each period",
        "Duty cycle (%) = T0 / T x 100",
        "The frequency stays constant; only the pulse width is changed"
      ],
      "explain": "A digital output knows only on and off, yet many loads need something in between: a heater at 30 percent, a valve half open. PWM achieves this by switching fast and varying how long the output stays on. The load, being slow, responds to the average, so the duty cycle acts as a continuous setting for the power delivered.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_022.jpeg",
        "caption": "Pulse trains with 10, 30 and 50 percent duty cycle, with period and pulse width marked"
      }
    },
    {
      "kind": "concept",
      "title": "Typical Use: Heaters and Other Slow Loads",
      "points": [
        "The PWM output switches the load through a solid-state relay",
        "The heating power follows the duty cycle",
        "The period is chosen much shorter than the response time of the load",
        "Pulse outputs require the transistor outputs of a DC/DC/DC CPU",
        "A CPU with relay outputs needs a signal board for pulse outputs"
      ],
      "explain": "A heater reacts within seconds or minutes, so a period of 100 ms or even 1 s is fast enough for it and is gentle on the switching element. Mechanical relays are unsuitable for PWM because they wear out with every operation, which is why the output type of the CPU has to be considered when the controller is selected.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_010.png",
        "caption": "PLC with an RTD on a 4-20 mA transmitter driving a heater by PWM through a solid-state relay"
      }
    },
    {
      "kind": "concept",
      "title": "Configuring a Pulse Generator as PWM",
      "points": [
        "CPU properties > Pulse generators (PTO/PWM) > PTO1/PWM1",
        "Tick Enable this pulse generator and select PWM as its use",
        "Time base: milliseconds or microseconds",
        "Pulse duration format: hundredths, i.e. percent, or a finer division",
        "Cycle time, e.g. 100 ms, and initial pulse duration, e.g. 50 hundredths"
      ],
      "explain": "As with the high-speed counter, the pulse generator is hardware that is enabled in the device configuration. The cycle time is fixed there, while the pulse width can be changed by the program at any time. Choosing hundredths as the format makes the value in the program a percentage, which is the easiest form to work with.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_024.jpeg",
        "caption": "Pulse options of a pulse generator used as PWM: time base, pulse duration format, cycle time"
      }
    },
    {
      "kind": "concept",
      "title": "CTRL_PWM and the Pulse-Width Word",
      "points": [
        "CTRL_PWM switches the pulse output on and off",
        "PWM: the hardware identifier of the pulse generator",
        "ENABLE = 1: pulses are output; ENABLE = 0: no pulses",
        "The pulse width is written to the output word, by default %QW1000 for PWM1",
        "With the format hundredths, a value of 25 gives a duty cycle of 25 percent"
      ],
      "explain": "The instruction itself only starts and stops the generator. The duty cycle is set by moving a number to the output word of the pulse generator, so a closed-loop controller can adjust it in every scan. This separation is convenient: ENABLE acts as the release, and the output word acts as the manipulated variable.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_025.jpeg",
        "caption": "CTRL_PWM box with the hardware identifier at PWM, an enable bit at ENABLE and a status word"
      }
    },
    {
      "kind": "diagram",
      "title": "Reading the Duty Cycle from the Waveform",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_030.jpeg",
        "caption": "Pulse trains with 20, 40 and 90 percent duty cycle"
      },
      "explain": "The period is the same in all three traces; only the width of the pulse changes. At 20 percent the output is on for one fifth of each period, at 90 percent for almost all of it. The load receives an average power in the same proportion."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
