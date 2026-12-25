/* The four shops of a car factory, shown with the same explorer as the seven industries. */
import { BAD, DK, INK, ON, ST, cross, fan, ground, lamp, sens, svg, t, type Flag, type IndustryApp } from './industryApps';

const ROBOT = '#e8762c';
/** Side view of a car body, 300 wide and 84 high, with its lower left corner at (x, y). */
const body = (x: number, y: number, fill: string, more = '') =>
  `<g transform="translate(${x} ${y - 84})" stroke="${INK}" stroke-width="2"><path d="M4 84L0 70Q2 48 30 44L80 38L116 8Q124 2 134 2H210Q220 2 228 8L262 40L290 46Q300 50 300 72V84H268A26 26 0 0 0 216 84H92A26 26 0 0 0 40 84Z" fill="${fill}"/><path d="M126 14L98 40H164V14ZM174 14V40H240L212 14Z" fill="#fff"/><path d="M169 14V84" fill="none" stroke-width="1.2"/>${more}</g>`;
/** Robot arm from its foot (x, y) over elbow and wrist to the tool. */
const robot = (x: number, y: number, ex: number, ey: number, tx: number, ty: number) => {
  const arm = `M${x} ${y - 34}L${ex} ${ey}L${tx} ${ty}`;
  return `<path d="M${x - 26} ${y}H${x + 26}L${x + 16} ${y - 34}H${x - 16}Z" fill="${DK}" stroke="${INK}" stroke-width="1.5"/><path d="${arm}" fill="none" stroke="${INK}" stroke-width="19" stroke-linejoin="round" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${ROBOT}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><g fill="#fff" stroke="${INK}" stroke-width="1.5"><circle cx="${x}" cy="${y - 34}" r="8"/><circle cx="${ex}" cy="${ey}" r="7"/></g>`;
};
/** Welding gun whose electrodes close at (x, y); dir is 1 when the robot stands on the right. */
const gun = (x: number, y: number, dir: 1 | -1, spark: Flag) =>
  `<path d="M${x + 34 * dir} ${y - 20}H${x}V${y - 5}M${x + 34 * dir} ${y + 20}H${x}V${y + 5}M${x + 34 * dir} ${y - 20}V${y + 20}" fill="none" stroke="${INK}" stroke-width="5"/>` +
  (spark ? `<path d="M${x} ${y - 13}V${y + 13}M${x - 13} ${y}H${x + 13}M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="#f0a500" stroke-width="3"/>` : '');
const clamp = (x: number, y: number, closed: Flag, bad?: Flag) =>
  `<g stroke="${bad ? BAD : INK}" stroke-width="2"><rect x="${x - 8}" y="${y}" width="16" height="34" fill="${DK}"/><path d="M${x} ${y}L${closed ? x + 18 : x - 12} ${closed ? y - 12 : y - 26}" stroke-width="7"/></g>`;

export const CAR_SHOPS: IndustryApp[] = [
  {
    name: 'Press shop',
    heading: 'A press turns flat sheet into doors and roofs',
    intro:
      'Large presses form steel or aluminium sheet between two halves of a die. The PLC follows the angle of the press and allows each movement of the loading device only in a certain range, because the ram and the gripper use the same space.',
    draw: (c) => {
      const y = c.down ? 176 : 112;
      return svg(
        'Press with moving ram, die, sheet metal and light curtain',
        ground(320) +
          `<g stroke="${INK}" stroke-width="2"><path d="M300 320V40H600V320H556V84H344V320Z" fill="${ST}"/><rect x="344" y="262" width="212" height="58" fill="${DK}"/><path d="M400 84V${y}M500 84V${y}" stroke-width="14"/><path d="M400 84V${y}M500 84V${y}" stroke="#eef1f3" stroke-width="10"/><rect x="352" y="${y}" width="196" height="32" fill="${c.down ? ON : '#eef1f3'}"/>` +
          (c.change
            ? `<g transform="translate(300 24)"><path d="M366 230H534V254H498Q450 232 402 254H366Z" fill="#8fa3b5"/><path d="M366 262V252H402Q450 230 498 252H534V262Z" fill="#8fa3b5"/><path d="M350 266H550" stroke-width="7"/><circle cx="380" cy="278" r="9" fill="${DK}"/><circle cx="520" cy="278" r="9" fill="${DK}"/></g>`
            : `<path d="M366 ${y + 32}H534V${y + 56}H498Q450 ${y + 28} 402 ${y + 56}H366Z" fill="#8fa3b5"/><path d="M366 262V240H402Q450 212 498 240H534V262Z" fill="#8fa3b5"/>`) +
          `</g>` +
          (c.down
            ? `<path d="M360 236H402Q450 208 498 236H540" fill="none" stroke="${INK}" stroke-width="4"/>`
            : c.blank
              ? `<path d="M${c.double ? 110 : 350} ${c.double ? 210 : 224}h200${c.double ? 'm-200 -7h200' : ''}" stroke="${c.double ? BAD : INK}" stroke-width="4"/>`
              : '') +
          (c.change ? '' : `<g stroke="${INK}" stroke-width="2"><path d="M40 320V226H190V320" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M50 ${222 - i * 5}H${c.double ? 105 : 180}" stroke-width="3"/>`).join('')}</g>`) +
          (c.change ? '' : t(115, 280, 'Sheets')) +
          `<g stroke="${INK}" stroke-width="1.5"><rect x="622" y="130" width="12" height="180" fill="#f2b632"/></g>` +
          (c.change ? '' : t(640, 124, 'Light curtain', 'start')) +
          t(450, 30, 'Press') +
          t(622, 70, 'Ram: ' + (c.down ? 'bottom, 180°' : 'top, 0°'), 'start', INK, 700) +
          (c.double ? t(210, 180, 'Two sheets', 'middle', BAD, 700) : '') +
          (c.change ? t(750, 230, 'Die on its carriage') : ''),
      );
    },
    situations: [
      {
        label: 'Sheet is loaded',
        reads: 'The ram is at the top. The gripper reports that the sheet lies in the die.',
        acts: 'The gripper moves out. The press stroke is released only when the gripper has left.',
        state: { blank: 1 },
      },
      {
        label: 'Press closes',
        reads: 'The encoder on the crankshaft shows 180 degrees.',
        acts: 'The gripper is locked outside. The PLC compares the force with its limit in every stroke.',
        state: { down: 1 },
      },
      {
        label: 'Two sheets at once',
        reads: 'The thickness sensor measures twice the normal value, because the sheets stick together.',
        acts: 'The stroke is not released and the sheets are put aside. Two sheets could break the die.',
        state: { blank: 1, double: 1 },
      },
      {
        label: 'Die change',
        reads: 'The code on the die says which part it makes.',
        acts: 'The PLC loads the recipe for this die, with stroke, force and gripper positions. A wrong code locks the press.',
        state: { change: 1 },
      },
    ],
    signals: [
      ['Angle of the crankshaft', 'Encoder'],
      ['Sheet thickness', 'Analog input'],
      ['Die code', 'Network, RFID'],
      ['Release of the stroke', 'Safety output'],
      ['Gripper and carriage', 'Drives on PROFINET'],
    ],
    never: [
      'The ram never closes while a gripper or a person is between the dies.',
      'The light curtain acts on the safety controller, not on the standard program.',
    ],
    real: 'In the VinFast plant in Hai Phong, SIMATIC controllers run robots and conveyors, and TIA Portal is used from the press shop to final assembly. The plant started in June 2019 with a design capacity of 250,000 cars per year.',
    sources: [
      ['Siemens, 2019', 'https://press.siemens.com/global/en/pressrelease/vinfast-deploys-siemens-full-portfolio-deliver-cars-ahead-schedule'],
    ],
    lessons: [
      ['4.1 Comparison', '04-numeric-operations/comparison'],
      ['5.4 Scaling analog values', '05-analog-signals/norm-scale'],
      ['9.2 High-speed counting', '09-high-speed-counting/high-speed-counter'],
    ],
  },
  {
    name: 'Body shop',
    heading: 'Robots weld the sheets into a car body',
    intro:
      'This shop has the most robots. A robot follows its own program for each path. The cell PLC decides when it may start, which program it runs and when it may enter a space that it shares with another robot.',
    draw: (c) =>
      svg(
        'Welding cell with a car body on a fixture between two robots',
        ground(320) +
          `<path d="M250 306H650V320H250Z" fill="${DK}" stroke="${INK}" stroke-width="1.5"/>` +
          body(300, 270, '#c3c9ce') +
          clamp(330, 272, c.closed) +
          clamp(560, 272, c.closed && !c.miss, c.miss) +
          (c.shared
            ? robot(150, 320, 210, 110, 376, 168) + gun(410, 186, -1, 1)
            : c.weldL
              ? robot(150, 320, 170, 130, 266, 196) + gun(300, 214, -1, c.weldL) : robot(150, 320, 110, 170, 176, 110) + gun(222, 100, -1, 0)) +
          (c.weldR ? robot(750, 320, 730, 130, 634, 196) + gun(600, 214, 1, c.weldR) : robot(750, 320, 790, 170, 724, 110) + gun(678, 100, 1, 0)) +
          t(150, 345, 'Robot 1') +
          t(750, 345, 'Robot 2') +
          t(450, 345, 'Fixture') +
          (c.shared
            ? `<path d="M352 60H548V190H352Z" fill="#f2b632" fill-opacity=".18" stroke="#8a5a00" stroke-width="2" stroke-dasharray="7 5"/>` + t(450, 50, 'Shared space: robot 1 has it', 'middle', '#8a5a00', 700)
            : '') +
          (c.miss ? t(450, 60, 'Clamp 2 is not closed', 'middle', BAD, 700) : ''),
      ),
    situations: [
      {
        label: 'Body arrives',
        reads: 'The conveyor is in position, and the RFID tag gives the model and the body number.',
        acts: 'The clamps close. The PLC sends each robot the program number for this model.',
        state: { closed: 1 },
      },
      {
        label: 'Robots weld',
        reads: 'All clamps are closed and both robots have returned the correct program number.',
        acts: 'Both robots start. The weld controller reports each spot, and the PLC stores the result with the body number.',
        state: { closed: 1, weldL: 1, weldR: 1 },
      },
      {
        label: 'Shared space',
        reads: 'Robot 1 has requested the space above the roof, and robot 2 is outside.',
        acts: 'Robot 1 gets the release. Robot 2 waits until robot 1 reports that it has left. Only one release may be TRUE.',
        state: { closed: 1, shared: 1 },
      },
      {
        label: 'Clamp is missing',
        reads: 'One second after the command, the position switch of clamp 2 is still off.',
        acts: 'The robots do not start. The panel names clamp 2, its valve and its switch, so that nobody has to search.',
        state: { closed: 1, miss: 1 },
      },
    ],
    signals: [
      ['Position switches of the clamps', 'Digital inputs, IO-Link'],
      ['Robot: ready, program number, outside', 'PROFINET'],
      ['Weld controller: spot good or bad', 'PROFINET'],
      ['Fence doors and light curtains', 'Safety inputs'],
      ['Clamp valves', 'Valve terminal on PROFINET'],
    ],
    never: [
      'Two robots never have the release for the same space.',
      'No robot moves automatically while the fence is open. The safety controller ensures this.',
    ],
    real: 'VinFast planned about 1,200 robots for its welding shop. In 2025, Audi reported a body shop at Böllinger Höfe in which virtual PLCs, software on servers in place of hardware controllers, control production, including a TÜV-certified safety function.',
    sources: [
      ['Vingroup, 2018', 'https://vingroup.net/en/news/detail/1931/vinfast-to-use-1200-remote-controlled-robots'],
      ['Audi, 2025', 'https://www.audi.com/en/media-releases/virtually-controlled-production-a-first-in-audi-body-shop-16589'],
    ],
    lessons: [
      ['3.2 Set and reset', '03-binary-operations/set-reset'],
      ['3.3 Timers', '03-binary-operations/timers'],
      ['11.2 PROFINET and PROFIBUS', '11-communication/profinet-profibus'],
    ],
  },
  {
    name: 'Paint shop',
    heading: 'A paint booth needs exactly the right air',
    intro:
      'Temperature, humidity and air flow decide whether the paint becomes smooth. Most of the work of this PLC is closed-loop control, as in Lesson 10. The robots start only when the air has been right for some time.',
    draw: (c) =>
      svg(
        'Paint booth with supply fan, air flowing down over a car body and a spraying robot',
        ground(320) +
          `<path d="M200 80H760V320H200Z" fill="#f7f9fa" stroke="${INK}" stroke-width="3"/><path d="M200 80V34H760V80Z" fill="${ST}" stroke="${INK}" stroke-width="2"/>` +
          fan(480, 57, 20, !c.stop) +
          t(520, 62, c.stop ? 'Supply fan has failed' : 'Supply fan', 'start', c.stop ? BAD : INK, c.stop ? 700 : 400) +
          (c.stop ? '' : [240, 300, 360, 560, 650, 720].map((x) => `<path class="flow" d="M${x} 90V300" stroke="#7fb8e0" stroke-width="3" fill="none"/>`).join('')) +
          `<path d="M330 306H670V320H330Z" fill="${DK}" stroke="${INK}"/>` +
          body(350, 304, c.color ? '#c0392b' : '#e9edf0') +
          robot(270, 320, 250, 190, c.spray ? 340 : 296, c.spray ? 190 : 140) +
          (c.spray ? `<path d="M352 190L396 168V216Z" fill="#c0392b" fill-opacity=".45"/>` : '') +
          sens(100, 120, 'TT', c.hot) +
          t(100, 158, c.hot ? '26.4 °C' : '23.0 °C', 'middle', c.hot ? BAD : INK, 700) +
          sens(100, 210, 'PT', c.stop) +
          t(100, 248, c.stop ? '0 Pa' : '+3 Pa', 'middle', c.stop ? BAD : INK, 700) +
          `<path d="M117 120H200M117 210H200" stroke="${INK}" stroke-width="2"/>` +
          (c.hot || c.stop ? cross(312, 118, 11) : '') +
          lamp(800, 110, c.hot || c.stop ? BAD : ON, 12) +
          t(822, 115, c.hot || c.stop ? 'Locked' : 'Released', 'start'),
      ),
    situations: [
      {
        label: 'Air is right',
        reads: '23.0 °C, slight overpressure, all fans running.',
        acts: 'Spraying is released. The PID controllers keep holding the values.',
        state: {},
      },
      {
        label: 'Spraying',
        reads: 'The RFID tag gives the model and the color. The flow meter measures the paint.',
        acts: 'The robot sprays with the program for this body. If the flow leaves its limits, spraying stops.',
        state: { spray: 1, color: 1 },
      },
      {
        label: 'Too warm',
        reads: '26.4 °C, above the limit of 25 °C.',
        acts: 'No new body is started. The controller opens the valve of the cooler. After that the value must stay inside the limits for some time.',
        state: { hot: 1 },
      },
      {
        label: 'Fan fails',
        reads: 'The pressure falls to zero and the frequency converter reports a fault.',
        acts: 'Spraying stops at once and the paint supply is closed. Without air flow, solvent vapour can collect, which can explode.',
        state: { stop: 1 },
      },
    ],
    signals: [
      ['Temperature, humidity, pressure', 'Analog inputs'],
      ['Paint flow', 'Flow meter'],
      ['Body number and color', 'RFID'],
      ['Fan speed', 'Frequency converters'],
      ['Heating and cooling valves', 'Analog outputs'],
    ],
    never: [
      'Spraying is never released without air flow.',
      'Ordinary electrical devices are not allowed where solvent vapour can occur. Explosion-protected ones are needed.',
    ],
    real: 'Engineers at the MAN plant in Ankara described such a booth in 2020. An S7-1500 controls the air with PID loops and reads the RFID tags, and a Simotion controller moves the robots. Spraying needs 21–25 °C and 1–5 Pa of overpressure. Their new control cut the energy use of a booth by about a third.',
    sources: [['Aksoy and Akbulut, 2020', 'https://dergipark.org.tr/en/download/article-file/1140119']],
    lessons: [
      ['5.4 Scaling analog values', '05-analog-signals/norm-scale'],
      ['10.2 PID_Compact', '10-closed-loop-pid/pid-compact'],
      ['10.3 PID tuning', '10-closed-loop-pid/pid-tuning'],
    ],
  },
  {
    name: 'Final assembly',
    heading: 'Every car is different, and every bolt is recorded',
    intro:
      'Here people and machines work together on a moving line. Cars with different engines, seats and colors follow each other. The PLC must know which car stands at which station, and must keep a record of the important bolts.',
    draw: (c) =>
      svg(
        'Car body on an overhead carrier above a lifting table with the axles, and an electric screwdriver',
        ground(320) +
          `<path d="M60 40H840" stroke="${INK}" stroke-width="12"/><path d="M60 40H840" stroke="${ST}" stroke-width="8"/>` +
          `<g stroke="${INK}" stroke-width="2" fill="none"><path d="M330 46V92Q330 210 316 210H350M570 46V92Q570 210 584 210H550" stroke-width="9"/><path d="M330 46V92Q330 210 316 210H350M570 46V92Q570 210 584 210H550" stroke="#f2b632" stroke-width="5"/><circle cx="330" cy="40" r="10" fill="${DK}"/><circle cx="570" cy="40" r="10" fill="${DK}"/></g>` +
          body(300, 206, '#3f6fa3') +
          `<g transform="translate(0 ${c.up ? -44 : 0})"><path d="M350 262H560V272H350Z" fill="${DK}" stroke="${INK}"/>${[366, 542].map((x) => `<circle cx="${x}" cy="252" r="25" fill="#33383d" stroke="${INK}"/><circle cx="${x}" cy="252" r="12" fill="${ST}" stroke="${INK}"/>`).join('')}</g>` +
          `<path d="M400 316L510 ${c.up ? 232 : 276}M510 316L400 ${c.up ? 232 : 276}" stroke="${DK}" stroke-width="8"/><path d="M380 312H530V320H380Z" fill="${DK}" stroke="${INK}"/>` +
          // person with a screwdriver
          `<g stroke="${INK}" stroke-width="2"><circle cx="700" cy="170" r="15" fill="#e8c39e"/><path d="M682 190H718V256H682Z" fill="#f2b632"/><path d="M688 256V320M712 256V320" stroke-width="13"/><path d="M688 200L${c.cord ? '668 120' : '640 222'}" stroke-width="10"/><path d="M688 200L${c.cord ? '668 120' : '640 222'}" stroke="#f2b632" stroke-width="6"/>${c.cord ? '' : `<path d="M640 222L572 222" stroke="${c.bad ? BAD : c.up ? ON : DK}" stroke-width="10"/>`}<path d="M668 46V${c.cord ? 132 : 120}" stroke="${BAD}" stroke-width="3"/></g>` +
          t(684, 108, 'Cord', 'start') +
          t(110, 100, 'Car 0417', 'middle', INK, 700) +
          t(110, 120, 'Blue, left-hand drive') +
          `<path d="M60 160H160V214H60Z" fill="#17191b"/>` +
          t(110, 193, c.cord ? 'HELP' : c.bad ? '31 Nm' : c.ok ? '90 Nm' : '– Nm', 'middle', c.bad || c.cord ? '#ff8a7a' : '#7fe39a', 700) +
          t(110, 234, 'Station display') +
          lamp(790, 90, c.bad || c.cord ? '#f2b632' : ON, 13) +
          t(790, 122, c.bad || c.cord ? 'Call' : 'Normal'),
      ),
    situations: [
      {
        label: 'Car arrives',
        reads: 'The tag on the carrier says: car 0417, blue, left-hand drive.',
        acts: 'The display shows the right parts. The lifting table brings the axles that belong to this car.',
        state: {},
      },
      {
        label: 'Bolts are tightened',
        reads: 'The screwdriver reports 90 Nm and the correct angle.',
        acts: 'The values are stored with the car number. The car is released when all bolts are good.',
        state: { up: 1, ok: 1 },
      },
      {
        label: 'Torque is too low',
        reads: '31 Nm instead of 90 Nm. The thread may be damaged.',
        acts: 'The station is not released, and the car is marked. It cannot leave the line until someone has repaired and confirmed the joint.',
        state: { up: 1, bad: 1 },
      },
      {
        label: 'Worker needs help',
        reads: 'The worker has pulled the cord.',
        acts: 'A lamp and a sound call the team leader. The line continues to the end of the station and stops there if the problem is not solved.',
        state: { up: 1, cord: 1 },
      },
    ],
    signals: [
      ['Car number on the carrier', 'RFID, barcode'],
      ['Torque and angle', 'Screwdriver controller, network'],
      ['Cord and buttons', 'Digital inputs'],
      ['Conveyor and lifting table', 'Drives on PROFINET'],
      ['Order and build data', 'Production system'],
    ],
    never: [
      'A car with a bad safety-critical bolt never leaves the station as good.',
      'The lifting table does not move while someone is inside its safety zone.',
    ],
    real: 'BWI makes suspension parts in Greenfield, Indiana. Its plant was planned for as many as 300 machines from up to 100 builders. With S7-1500 and S7-1200 controllers that have safety built in, the plant needs no safety relays, which according to the company saved about 10 percent of its automation cost.',
    sources: [
      [
        'Siemens, BWI case study',
        'https://assets.new.siemens.com/siemens/assets/api/uuid:7ed0e8ec-ee64-4ee2-984e-f12f4a0b2bce/bwi-case-study-final.pdf',
      ],
    ],
    lessons: [
      ['3.4 Counters', '03-binary-operations/counters'],
      ['7.5 Handling faults', '07-system-design/fault-handling'],
      ['15.1 Automation pyramid', '15-system-integration/automation-pyramid'],
    ],
  },
];
