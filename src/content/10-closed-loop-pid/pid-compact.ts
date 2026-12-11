import { TopicContent } from '@/types/content';

export default {
  "slug": "pid-compact",
  "title": "PID_Compact on the S7-1200",
  "durationMinutes": 12,
  "summary": "The Siemens S7-1200 provides the PID_Compact Technology Object: an industrial-grade, fully encapsulated closed-loop controller block implemented in firmware.",
  "body": [
    {
      "heading": "PID_Compact on the S7-1200",
      "text": "The Siemens S7-1200 provides the PID_Compact Technology Object: an industrial-grade, fully encapsulated closed-loop controller block implemented in firmware. PID_Compact executes inside a dedicated Cyclic Interrupt Organization Block (OB30), guaranteeing that algorithm iterations execute at exact, jitter-free temporal intervals (e.g. Ts = 100 ms). The block provides flexible signal interfacing: Setpoint can be supplied as a floating-point REAL value (e.g. 65.0°C from an HMI); Process Variable can be connected either as an already-scaled engineering REAL value via the 'Input' pin, or directly as a raw 16-bit analog integer via the 'Input_PER' pin (e.g. %IW64 directly from an RTD or 4–20mA transmitter). When using Input_PER, the Technology Object automatically handles analog quantization and scaling using parameters defined in its graphical configuration wizard. For manipulated outputs, PID_Compact supports three simultaneous formats: 'Output' (continuous 0.0% to 100.0% REAL for internal logic), 'Output_PER' (raw integer 0 to 27648 for analog output modules %QW64 driving control valves), and 'Output_PWM' (time-proportioned duty cycle for solid-state relays controlling industrial heaters).",
      "keyPoints": [
        "Technology Object Architecture: Instantiated as an integrated block backed by an internal system Data Block (e.g. 'PID_Compact_1')",
        "Execution in Cyclic Interrupt (OB30): Guarantees strict deterministic execution at fixed sampling intervals (Ts); never call PID_Compact in OB1",
        "Input vs Input_PER: 'Input' accepts floating-point engineering units (e.g. 50.0 bar); 'Input_PER' accepts raw analog integer counts (%IW64) with integrated scaling",
        "Output vs Output_PER vs Output_PWM: Output (0.0–100.0% REAL), Output_PER (0–27648 integer for AQ), Output_PWM (digital pulse train for heaters)",
        "Integral Anti-Windup Protection: Automatically clamps the integral accumulator when actuator limits (0% or 100%) are reached, eliminating saturation recovery delays",
        "Deadband Support: Configurable error deadband suppresses minor actuator adjustments when the error is within acceptable plant tolerances (e.g. ±0.5°C)",
        "Direct/Reverse Acting Direction: Direct-acting (cooling loop: output increases as PV rises above SP); Reverse-acting (heating loop: output increases as PV falls below SP)"
      ],
      "note": "Always verify the control direction (Direct vs Reverse) in PID_Compact properties! In heating processes, the loop is Reverse Acting (cooling requires less heat). If configured as Direct Acting, a drop in temperature will cause the PLC to turn OFF the heater, leading to thermal runaway in the wrong direction."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/10-closed-loop-pid/PLC___Slide__036.png",
      "caption": "Figure 10.2: Siemens PID_Compact Technology Object Architecture, Input_PER & Anti-Windup Clamping"
    }
  ],
  "quiz": [
    {
      "q": "Why must the PID_Compact Technology Object be called inside a Cyclic Interrupt (OB30) rather than OB1?",
      "options": [
        "Because OB1 cannot process floating-point REAL numbers",
        "To ensure a strictly deterministic, jitter-free sampling time (Ts) required for mathematical integration and derivation",
        "To prevent the CPU from running out of load memory",
        "Because OB30 executes with lower priority than communications"
      ],
      "answer": 1,
      "explain": "Discrete PID algorithms assume a constant sampling interval (Ts). Variations in OB1 cycle scan time would introduce calculation jitter and loop instability."
    }
  ],
  "narration": {
    "vi": "PID_Compact là Function Block tích hợp sẵn trong TIA Portal, hỗ trợ ba chế độ hoạt động. Chế độ Inactive là tắt hoàn toàn. Chế độ Manual cho phép người vận hành đặt trực tiếp giá trị đầu ra. Chế độ Auto là PLC tự tính toán theo thuật toán PID. Bạn chuyển chế độ qua biến Mode trong khi hệ thống đang chạy mà không cần dừng chương trình.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "PID_Compact: A Ready-Made Controller",
      "points": [
        "PID_Compact is a technology object with a PID algorithm and self-tuning",
        "Setpoint: the required value in engineering units",
        "Input (Real) or Input_PER (raw analog word) for the process value",
        "Output (Real), Output_PER (raw analog word) or Output_PWM",
        "Its data is kept in an instance data block, PID_Compact_DB"
      ],
      "explain": "Writing a PID controller from basic math instructions is possible but error-prone: sampling time, output limits and a smooth change between manual and automatic all have to be handled. PID_Compact contains this once, tested. The engineer connects the signals, enters the range of the process value and lets the tuning function find the parameters.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__022.png",
        "caption": "PID_Compact block with a setpoint tag, %IW64 at Input_PER and %QW80 at Output_PER"
      }
    },
    {
      "kind": "concept",
      "title": "Call It in a Cyclic Interrupt OB",
      "points": [
        "Add new block > Organization block > Cyclic interrupt",
        "Set the cycle time, for example 100 ms",
        "The number is assigned automatically: OB30, or OB200 on older firmware",
        "PID_Compact is inserted in this OB, not in OB1",
        "The integral and derivative terms assume a constant sampling time"
      ],
      "explain": "The scan time of OB1 varies with the program path and the communication load. A controller called there would integrate and differentiate over unequal time steps, and its behaviour would change with the scan time. A cyclic interrupt OB is called at fixed intervals, whatever the cyclic program is doing, which gives the algorithm the constant sampling time it assumes.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__018.png",
        "caption": "Add new block dialog: an organization block of the type Cyclic interrupt with its cycle time"
      }
    },
    {
      "kind": "concept",
      "title": "Basic Settings: Controller Type, Input and Output",
      "points": [
        "Controller type: the physical quantity and its unit, e.g. volume in litres",
        "Input_PER (analog) is selected when the input word is connected directly",
        "Output_PER delivers a raw value for an analog output word",
        "Output_PWM switches a digital output with a variable pulse width"
      ],
      "explain": "The configuration window is opened from the icon on the block. The choices made here must match the wiring at the block: if Input_PER is selected, the raw word such as %IW64 is connected and the object does the scaling; if Input is selected, the program must supply a value that is already in engineering units.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__025.png",
        "caption": "Basic settings of PID_Compact: controller type Volume, input Input_PER (analog), output Output_PER"
      }
    },
    {
      "kind": "concept",
      "title": "Scaling the Process Value",
      "points": [
        "With Input_PER, the raw value 0 ... 27648 is scaled inside the object",
        "Scaled low value: 0.0 l at a raw value of 0",
        "Scaled high value: 1000.0 l at a raw value of 27648",
        "Process value limits: low limit 0.0 l and high limit 1000.0 l",
        "No separate NORM_X and SCALE_X are needed for the controller input"
      ],
      "explain": "The two scaling points tell the controller what the sensor signal means, exactly as MIN and MAX do in SCALE_X. The limits have a second purpose: if the process value leaves them, the controller reports an error and stops regulating. They should therefore describe the range in which the process is allowed to operate, not merely the range of the sensor.",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__003.png",
        "caption": "Process value scaling page: raw 0.0 to 27648.0 corresponds to 0.0 to 1000.0, with matching limits"
      }
    },
    {
      "kind": "diagram",
      "title": "Hardware of the Example: An Analog Output on a Signal Board",
      "figure": {
        "src": "/images/slides/10-closed-loop-pid/PLC___Slide__014.png",
        "caption": "Device overview of a CPU 1214C with a signal board AO1 x 12 bit at output address 80...81"
      },
      "explain": "The level sensor is read at the integrated analog input %IW64. The CPU 1214C has no analog output of its own, so a signal board with one 12-bit output is plugged in. It receives the address %QW80 and carries the manipulated variable to the actuator."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
