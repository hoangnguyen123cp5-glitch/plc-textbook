import { TopicContent } from '@/types/content';

export default {
  "slug": "motion-control",
  "sourceRef": "4.4",
  "title": "Position Control with Motion Control",
  "durationMinutes": 13,
  "summary": "For high-precision positioning applications—such as pick-and-place linear gantries, indexing rotary tables, and ball-screw packaging feeds—the S7-1200 incorporates Pulse Train Output (PTO) motion c...",
  "body": [
    {
      "heading": "4.4 Position Control with Motion Control",
      "text": "For high-precision positioning applications—such as pick-and-place linear gantries, indexing rotary tables, and ball-screw packaging feeds—the S7-1200 incorporates Pulse Train Output (PTO) motion control conforming to standardized PLCopen specifications. In PTO mode, the hardware pulse generator outputs a train of discrete square-wave pulses where each pulse commands the motor drive to step by an exact mechanical increment (e.g. 0.01 mm). The pulse frequency governs rotational speed, while the total pulse count commands absolute travel distance. In TIA Portal, motion control is engineered using Axis Technology Objects (TO_Axis). The engineer parameterizes the mechanical kinematics (screw lead, gear ratios), velocity limits, S-curve jerk-limiting acceleration/deceleration ramps, and software/hardware end-of-travel limit switches. Control logic is executed using standardized PLCopen function blocks: MC_Power (energizes the servo drive), MC_Reset (clears drive alarm faults), MC_Home (executes active or passive zero-datum calibration using the encoder Z pulse), MC_MoveJog (manual velocity jog for maintenance), MC_MoveAbsolute (travels to an exact coordinate coordinate), and MC_MoveRelative (advances by a relative distance delta).",
      "keyPoints": [
        "Pulse Train Output (PTO) Topology: Outputs pulse train on %Q0.0 (frequency represents velocity; pulse count represents displacement) and direction signal on %Q0.1",
        "Axis Technology Object (TO_Axis): Graphical configuration tool parameterizing mechanical pitch, acceleration ramps, jerk filtering, and limits",
        "PLCopen Motion Standard: Vendor-independent motion blocks ensuring portable, standardized programming across diverse drive platforms",
        "MC_Power: Authorizes and enables the drive power stage; must remain active throughout all axis positioning commands",
        "MC_Home: Synchronizes the logical software coordinate system with physical mechanical datum using limit switches and encoder zero markers",
        "MC_MoveAbsolute vs MC_MoveRelative: Absolute moves travel to an exact position relative to origin (X = 250.0 mm); Relative moves advance by a distance increment (+50.0 mm)",
        "S-Curve Jerk Limiting: Smooths acceleration transitions to eliminate mechanical vibration, belt slipping, and structural stress on mechanical carriages"
      ],
      "note": "Always wire physical, hardwired Normally Closed (NC) limit switches to positive and negative overtravel inputs! Do not rely solely on software positioning limits in your PLC code. If an encoder coupling slips, software limits are blinded, and physical limit switches are the only barrier preventing mechanical gantry crashes."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/09-high-speed-counting/PL___Slide_4_014.jpeg",
      "caption": "Figure 9.4: Pulse Train Output (PTO) & PLCopen Motion Technology Objects (MC_Power, MC_MoveAbsolute)"
    }
  ],
  "quiz": [
    {
      "q": "Which PLCopen standard motion control block is executed to power and enable a servo axis before motion commands can run?",
      "options": [
        "MC_Power",
        "MC_MoveAbsolute",
        "MC_Halt",
        "MC_Reset"
      ],
      "answer": 0,
      "explain": "MC_Power energizes the drive power stage, closes the internal position loop, and sets the axis status to Enabled."
    }
  ],
  "narration": {
    "vi": "Motion Control trong TIA Portal dùng đối tượng Axis để đại diện cho một trục chuyển động. Đầu tiên bạn tạo Axis object và liên kết với xung PTO hoặc drive. Lệnh MC_Power bật trục, MC_MoveAbsolute điều khiển vị trí tuyệt đối. Tất cả lệnh motion đều là Function Block, hoạt động bất đồng bộ — bạn theo dõi trạng thái qua các bit Done, Busy, Error.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Positioning with a Pulse Train Output",
      "points": [
        "The motion instructions control the position of one axis through a PTO",
        "Each pulse moves a stepper or servo drive by one increment",
        "The number of pulses sets the distance travelled",
        "The pulse frequency sets the speed",
        "The data of the axis is kept in a technology object"
      ],
      "explain": "With a pulse train output the PLC does not regulate the motor itself; it tells the drive how far and how fast to move, one pulse at a time, and the drive does the rest. This open-loop arrangement is simple and inexpensive. It works well as long as the motor can follow the pulses, which is the reason for limiting speed and acceleration.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__018.png",
        "caption": "DC servo motor principle: gear assembly, motor, position sensing device and control circuit"
      }
    },
    {
      "kind": "concept",
      "title": "Step 1: Enable the Pulse Generator as PTO",
      "points": [
        "Open the Device configuration of the CPU and its properties",
        "Under Pulse generators (PTO/PWM), select PTO1/PWM1",
        "Tick Enable this pulse generator",
        "Under Pulse generator used as, select PTO"
      ],
      "explain": "The same hardware generates either a PWM signal or a pulse train, and the choice is made here. Used as PTO, the generator occupies two outputs, one for the pulses and one for the direction. They must be fast transistor outputs, so a CPU with relay outputs needs a signal board for motion control.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__022.png",
        "caption": "CPU properties: Enable this pulse generator ticked and Pulse generator used as set to PTO"
      }
    },
    {
      "kind": "concept",
      "title": "Step 2: Create and Configure the Axis",
      "points": [
        "Technology objects > Add new object > Axis",
        "Basic parameters: select Pulse_1 as the PTO that controls the axis",
        "Choose the user unit, for example pulses",
        "Dynamics: maximum velocity, e.g. 100000 pulses per second",
        "Ramp-up and ramp-down time, e.g. 0.5 s"
      ],
      "explain": "The axis object is where the mechanical reality of the machine is described to the controller: which pulse output drives it, in which unit positions are given and how fast it may move and accelerate. All motion instructions refer to this object. A value that is wrong here, such as a velocity the motor cannot reach, affects every movement of the axis.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__020.png",
        "caption": "Axis basic parameters: PTO Pulse_1 selected for axis control, user unit set to pulses"
      }
    },
    {
      "kind": "concept",
      "title": "The Motion Instructions",
      "points": [
        "MC_Power enables and disables the axis; it must be active before any motion",
        "MC_Reset acknowledges the errors of the axis",
        "MC_MoveAbsolute moves to an absolute position",
        "MC_MoveRelative moves by a distance relative to the start position",
        "MC_MoveVelocity runs the axis at a set speed"
      ],
      "explain": "The instructions follow the PLCopen standard, so the names and their behaviour are the same on controllers of other brands. A program normally calls MC_Power in every scan and triggers the movement instructions with a rising edge at their Execute input. Each instruction reports through Done, Busy and Error what happened to its command.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__013.png",
        "caption": "MC_Power block with the axis Axis_1, Enable set to TRUE and the outputs Status and Error"
      }
    },
    {
      "kind": "diagram",
      "title": "Dynamics of the Axis: Velocity and Ramps",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__019.png",
        "caption": "Axis dynamics page: trapezoidal velocity profile with maximum velocity and ramp times"
      },
      "explain": "The axis accelerates to the commanded velocity, travels at constant speed and decelerates to a stop. The maximum velocity limits the pulse frequency; the ramp times limit how quickly it may change. Ramps that are too short make a stepper motor lose steps."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
