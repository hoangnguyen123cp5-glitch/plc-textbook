import { TopicContent } from '@/types/content';

export default {
  "slug": "closed-loop-design",
  "sourceRef": "5.3",
  "title": "Designing a Closed-Loop Control System",
  "durationMinutes": 13,
  "summary": "A closed-loop control system continuously measures the actual physical state of a technological process—the Process Variable (PV)—compares it against the desired target value—the Setpoint (SP)—and...",
  "body": [
    {
      "heading": "5.3 Designing a Closed-Loop Control System",
      "text": "A closed-loop control system continuously measures the actual physical state of a technological process—the Process Variable (PV)—compares it against the desired target value—the Setpoint (SP)—and computes a Control Error: e(t) = SP(t) - PV(t). The controller calculates a corrective Manipulated Variable (MV / Output) directed to a physical actuator (such as a modulating control valve, electric heating element, or variable-speed pump). The standard continuous PID equation is formulated as: u(t) = Kp * [ e(t) + (1 / Ti) * ∫ e(τ) dτ + Td * (de(t) / dt) ]. The Proportional term (Kp) produces an output directly proportional to the current error; higher Kp increases responsiveness but can induce closed-loop instability and cannot eliminate steady-state offset alone. The Integral term (Ti) continuously integrates historical error over time, steadily driving the control output until steady-state error is completely eliminated (e(t) = 0). The Derivative term (Td) acts on the rate of change of the error, predicting future error trends to provide damping against rapid overshoots. In discrete microprocessor implementations (PLCs), the continuous equation is discretized using a fixed sampling time (Ts), requiring execution inside a strictly deterministic cyclic interrupt.",
      "keyPoints": [
        "Closed-Loop Architecture: Setpoint (SP), Measurement Transmitter, Error Comparator, PID Controller, Final Control Element (Actuator), and Plant Dynamics",
        "Control Error Formulation: e(t) = SP(t) - PV(t); positive error indicates the process variable is below target; negative error indicates overshoot",
        "Proportional Gain (Kp): Accelerates loop response speed; proportional to current error; excessive gain causes high-frequency oscillations and instability",
        "Integral Time (Ti): Eliminates steady-state offset by accumulating error over time; smaller Ti produces more aggressive reset action; excessive integration causes slow hunting",
        "Derivative Time (Td): Provides anticipatory damping proportional to error slope; improves stability in sluggish thermal systems; highly sensitive to high-frequency sensor noise",
        "Discrete Sampling Period (Ts): The fixed time interval between consecutive algorithm executions; must be significantly faster than the process time constant (typically Ts <= 0.1 * Tau)",
        "Disturbance Rejection: The primary industrial purpose of closed loop control is maintaining PV at SP despite external load changes (e.g. cold fluid inrush into a heated vessel)"
      ],
      "note": "Never use the Derivative term (Td) on noisy, fast-responding process variables such as flow rate or liquid pressure! High-frequency measurement noise will be amplified by the derivative derivative term (de/dt), causing erratic, violent chattering of modulating control valves."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/10-closed-loop-pid/PLC___Slide__009.png",
      "caption": "Closed loop: SV minus PV gives the error E for the P, I and D terms; the sum CV acts on the process"
    }
  ],
  "quiz": [
    {
      "q": "What is the role of the Integral (I) term in a standard PID controller algorithm?",
      "options": [
        "To eliminate steady-state error by continuously accumulating error over time",
        "To predict future trends based on error rate of change",
        "To provide instantaneous reaction proportional to error",
        "To filter out measurement noise"
      ],
      "answer": 0,
      "explain": "The integral action integrates the error over time, forcing control effort to increase until steady-state error is driven precisely to zero.",
      "figure": {
        "src": "/images/diagrams/pid-block-diagram.jpg",
        "caption": "Standard closed-loop PID feedback block diagram comparing Setpoint and Process Variable"
      }
    }
  ],
  "narration": {
    "vi": "Vòng kín nghĩa là hệ thống tự đo kết quả của chính mình và điều chỉnh liên tục. Cảm biến đo giá trị thực, bộ điều khiển tính sai lệch so với giá trị đặt, rồi ra lệnh điều chỉnh thiết bị chấp hành. Để thiết kế tốt, bạn cần hiểu đặc tính hệ thống — độ trễ, thời gian đáp ứng, độ khuếch đại — vì những thông số đó quyết định bộ PID cần chỉnh như thế nào.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "The Closed Loop and Its Elements",
      "points": [
        "Setpoint: the value the process is required to hold",
        "PID controller: computes the correction from the control error",
        "Actuator: applies the correction to the process",
        "Sensor: feeds the process value back to the controller",
        "Control error: e = setpoint - process value"
      ],
      "explain": "PID is the most widely used closed-loop controller in industry because it needs no detailed model of the process: it only observes the error and reacts to it. The same structure regulates a temperature, a level, a pressure or a speed. What changes from one application to the next are the sensor, the actuator and three numbers.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__009.png",
        "caption": "Closed loop: SV minus PV gives the error E for the P, I and D terms; the sum CV acts on the process"
      }
    },
    {
      "kind": "concept",
      "title": "Three Terms, Three Jobs",
      "points": [
        "P reacts to the present error: a larger gain gives a faster response",
        "P alone usually leaves a remaining error, and too much gain causes oscillation",
        "I accumulates the error over time and removes the steady-state error",
        "D reacts to the rate of change of the error and reduces overshoot",
        "Well-chosen parameters give a fast response with little overshoot"
      ],
      "explain": "Each term looks at the error in a different way: its present size, its history and its trend. That is why the three together can be fast and accurate at once. In practice many loops run as PI controllers. The derivative term amplifies measurement noise, so it is added only where the process is slow and the signal is clean, as in temperature control.",
      "figure": {
        "src": "/images/diagrams/pid-three-terms-response.svg",
        "caption": "Step-response comparison illustrating Proportional speed, Integral steady-state error removal, and Derivative damping"
      }
    },
    {
      "kind": "concept",
      "title": "The PID Equation",
      "points": [
        "u(t) = Kp e(t) + Ki x integral of e(t) dt + Kd x de(t)/dt",
        "Transfer function: G(s) = Kp (1 + 1/(Ti s) + Td s)",
        "Ti = Kp / Ki is the integral time; Td = Kd / Kp is the derivative time",
        "Siemens controllers are set with the gain Kp and the times Ti and Td"
      ],
      "explain": "The two forms describe the same controller. The form with Kp, Ti and Td is the one found in PID_Compact, so it is worth getting used to it: a shorter integral time means a stronger integral action, which is the opposite of what the name suggests to many beginners. A derivative time of zero switches the D term off.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__007.png",
        "caption": "Temperature loop: PLC, power regulator, heated pipe and thermocouple feedback, with the PID terms"
      }
    },
    {
      "kind": "concept",
      "title": "Design Steps and Ziegler-Nichols Tuning",
      "points": [
        "Record the response of the process and decide what has to be improved",
        "Add P for speed, then I against the remaining error, then D against overshoot",
        "Ziegler-Nichols: with Ki = Kd = 0, raise Kp until the loop oscillates steadily",
        "Note that gain as Kc and the period of the oscillation as Pc",
        "PID: Kp = 0.6 Kc, Ki = 2 Kp / Pc, Kd = Kp Pc / 8"
      ],
      "explain": "Ziegler-Nichols gives usable starting values without any mathematics about the process, at the price of driving the loop to the edge of stability once. That is acceptable on a test rig and often not on a production plant. This is the reason why modern controllers offer automatic tuning, which obtains the same information with a much smaller disturbance.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__008.jpeg",
        "caption": "Level control loop of a tank with response curves for different controller settings"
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
