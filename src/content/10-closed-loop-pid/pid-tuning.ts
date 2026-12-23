import { TopicContent } from '@/types/content';

export default {
  "slug": "pid-tuning",
  "title": "Pre-tuning, Fine-tuning and Commissioning",
  "durationMinutes": 13,
  "summary": "Tuning PID parameters (Kp, Ti, Td) manually using trial-and-error in a live plant is tedious and risks destabilizing expensive machinery.",
  "body": [
    {
      "heading": "Pre-tuning, Fine-tuning and Commissioning",
      "text": "Tuning PID parameters (Kp, Ti, Td) manually using trial-and-error in a live plant is tedious and risks destabilizing expensive machinery. TIA Portal integrates a comprehensive graphical PID Commissioning dashboard featuring real-time trend recording and built-in auto-tuning algorithms. PID_Compact supports five distinct operating modes: Inactive (Mode 0), Pre-Tuning (Mode 1), Fine-Tuning (Mode 2), Automatic Mode (Mode 3), and Manual Mode (Mode 4). Pre-Tuning executes an open-loop step response test: the controller applies an output step, measures process dead time (delay) and maximum rate of temperature/pressure rise (inflection point), and calculates baseline Kp, Ti, and Td parameters using an adapted Ziegler-Nichols algorithm. Fine-Tuning executes a closed-loop oscillation test around the current operating point: the controller introduces controlled limit-cycle oscillations, analyzes the natural oscillation period and amplitude, and optimizes the parameters for minimal overshoot and rapid disturbance rejection. In production, operators switch between Manual Mode (directly entering output percentage from the HMI) and Automatic Mode using Bumpless Transfer, which automatically pre-loads internal registers so the control valve does not jump when mode transitions occur.",
      "keyPoints": [
        "TIA Portal Commissioning Dashboard: Interactive graphical panel displaying live trends of Setpoint (black), Process Variable (green), and Output (red)",
        "Pre-Tuning (Mode 1): Open-loop step excitation; analyzes plant dead time and inflection tangent; derives baseline Kp, Ti, Td parameters rapidly",
        "Fine-Tuning (Mode 2): Closed-loop oscillation method; induces small controlled limit-cycle oscillations; optimizes damping and eliminates overshoot",
        "Automatic Mode (Mode 3): Normal closed-loop execution continuously regulating PV to SP using active PID parameters",
        "Manual Mode (Mode 4): Overrides automatic calculation; operator manually enters fixed output percentage (0.0% to 100.0%) for maintenance",
        "Bumpless Transfer: When switching from Manual to Auto (or vice versa), the controller seamlessly matches internal states to prevent sudden valve movements",
        "Parameter Retention: Calculated auto-tuning parameters are permanently saved to non-volatile Load Memory upon operator confirmation"
      ],
      "note": "Before initiating Pre-Tuning, ensure the process variable is in a steady state and far enough below the target setpoint to permit a step output! If Pre-Tuning is started when the process is already fluctuating or near setpoint, the tuning algorithm will abort with an error."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/10-closed-loop-pid/PLC___Slide__026.png",
      "caption": "PID parameters page with manual setting enabled: proportional gain, integration and derivative time"
    }
  ],
  "quiz": [
    {
      "q": "In TIA Portal PID Commissioning, what is the difference between Pre-Tuning and Fine-Tuning?",
      "options": [
        "Pre-Tuning applies an open-loop step change to identify plant parameters; Fine-Tuning tunes closed-loop oscillation response near the setpoint",
        "Pre-Tuning is for AC motors; Fine-Tuning is for DC motors",
        "Pre-Tuning requires a licensed USB dongle",
        "There is no difference"
      ],
      "answer": 0,
      "explain": "Pre-tuning calculates baseline PID parameters via step inflection; Fine-tuning optimizes overshoot, damping, and settling time under active closed-loop feedback."
    }
  ],
  "narration": {
    "vi": "TIA Portal có công cụ tự động chỉnh định PID gồm hai bước. Pre-tuning chạy trước — PLC tự kích thích hệ thống rồi ước lượng tham số thô. Fine-tuning chạy sau khi hệ thống đang ở trạng thái ổn định, tinh chỉnh lại để giảm vọt lố và dao động. Sau khi tuning xong, bạn vào tab Commissioning để xem đồ thị đáp ứng và xác nhận kết quả trước khi lưu tham số.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "PID Parameters: Manual or Automatic",
      "points": [
        "Advanced settings > PID parameters shows the active values",
        "Tick Use manual PID parameter setting to enter values by hand",
        "Parameters: proportional gain, integration time, derivative time",
        "Without manual entry, the parameters come from self-tuning"
      ],
      "explain": "Manual entry is used when proven values exist, for example from an identical machine, or when the result of the tuning has to be adjusted slightly. For a new loop it is normally quicker and safer to let the controller tune itself first, and then to change one parameter at a time while watching the trend.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__026.png",
        "caption": "PID parameters page with manual setting enabled: proportional gain, integration and derivative time"
      }
    },
    {
      "kind": "concept",
      "title": "Commissioning: Activating the Controller",
      "points": [
        "After the first start of the CPU, PID_Compact is not yet active",
        "Open the commissioning window from the icon on the block",
        "Start the measurement to record setpoint, process value and output",
        "Select the tuning mode and click Start"
      ],
      "explain": "The controller stays inactive until it has parameters, so a newly loaded loop does nothing on its own. The commissioning window is the tool for the whole procedure: it shows the three signals as a trend, starts the tuning and reports the progress. Keep the trend running during tuning, because it shows at once if the process reacts in an unexpected way.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__034.png",
        "caption": "Commissioning window of PID_Compact with the trend of setpoint, process value and output"
      }
    },
    {
      "kind": "concept",
      "title": "Pretuning and Fine Tuning",
      "points": [
        "Pretuning applies a step to the output and evaluates the process response",
        "It needs a clear distance between setpoint and process value before it starts",
        "Fine tuning lets the process value oscillate with a small constant amplitude",
        "From amplitude and frequency it calculates parameters for the operating point",
        "Fine tuning takes longer and usually gives the better result"
      ],
      "explain": "The two modes obtain their information in different ways. Pretuning observes how the process answers a single step, which is quick and gives parameters that are good enough to start with. Fine tuning observes the closed loop at the working point. A common procedure is to run pretuning first and fine tuning afterwards, once the process is near its setpoint.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__030.png",
        "caption": "Online PID_Compact block in Cyclic Interrupt OB200 providing direct access to Pretuning and Fine Tuning commissioning"
      }
    },
    {
      "kind": "concept",
      "title": "After Tuning: Automatic Mode and Saving the Result",
      "points": [
        "If tuning ends without error, the optimised PID parameters are adopted",
        "The controller changes to automatic mode and uses them",
        "The parameters are retained at power-on and at a restart of the CPU",
        "Upload PID parameters to project saves them in the offline project"
      ],
      "explain": "The tuned parameters exist at first only in the CPU. If the project is later downloaded again without uploading them, the values in the project overwrite the tuned ones and the work is lost. Saving them in the project, and noting them in the commissioning record, makes sure that the loop behaves the same after any future download.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__036.png",
        "caption": "Commissioning trend during tuning: the process value swings around the setpoint"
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
