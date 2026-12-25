import Link from 'next/link';
import ApplicationExplorer from './ApplicationExplorer';
import { CAR_SHOPS } from './carShops';
import { INDUSTRY_APPS } from './industryApps';
import MachineStates from './MachineStates';
import PlantLine from './PlantLine';
import { PLANT_PROBLEMS } from './plantProblems';
import { STANDARDS } from './standards';
import css from './industry.module.css';

/** Extra chapter after Lesson 15: standards, program structure, and PLCs in different industries. */
export default function IndustryChapter() {
  return (
    <article className={css.page}>
      <h1>PLCs in industry</h1>
      <p>
        You have finished the 15 lessons and can make a machine work. This chapter shows what changes when the program has to run for twenty years,
        when others must maintain it, and when a mistake can stop a factory or hurt someone.
      </p>
      <nav className={css.toc}>
        <a href="#standards">Standards for PLC programs</a>
        <a href="#organise">How a program is organised</a>
        <a href="#many-plcs">Many PLCs in one plant</a>
        <a href="#car-factory">Inside a car factory</a>
        <a href="#problems">Problems in real plants</a>
        <a href="#industries">PLCs in seven industries</a>
      </nav>

      <section id="standards">
        <h2>Standards for PLC programs</h2>
        <p>
          You do not have to learn these documents by heart. Know which question each one answers, so that you can open the right one when a project
          asks for it. Whether a standard is compulsory depends on the country, the customer and the contract.
        </p>
        <table className={`${css.stack} ${css.standards}`}>
          <thead>
            <tr>
              <th>Document</th>
              <th>What it answers</th>
              <th>Edition</th>
            </tr>
          </thead>
          {STANDARDS.map(({ group, items }) => (
            <tbody key={group}>
              <tr>
                <th colSpan={3} className={css.group}>
                  {group}
                </th>
              </tr>
              {items.map((s) => (
                <tr key={s.name}>
                  <td>
                    <a href={s.url}>{s.name}</a>
                  </td>
                  <td>
                    <b>{s.question}</b>. {s.text}
                  </td>
                  <td>{s.edition}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        <div className={css.two}>
          <div>
            <h3>The rule that matters most</h3>
            <p>
              An emergency stop must not depend on a normal PLC program. It is wired to a safety relay or to a fail-safe CPU with fail-safe modules.
              The normal PLC receives the signal as well, but only to show it and to stop the sequence in an orderly way.
            </p>
          </div>
          <div>
            <h3>Where to begin</h3>
            <p>
              Start with the Siemens Styleguide and the PLCopen rules. They are free and you can apply them to your next exercise. The IEC, ISO and
              ISA documents are sold; ask your library before you buy one.
            </p>
          </div>
        </div>
      </section>
      <section id="organise">
        <h2>How a program is organised</h2>
        <p>
          A student program often puts everything in OB1. An industrial program follows the machine: one block for each station, one reusable block
          for each type of device. When pump 2 fails at night, the technician can go straight to the block of pump 2.
        </p>
        <div className={css.two}>
          <div>
            <h3>Example: the mixing station</h3>
            <ul className={css.tree}>
              <li>
                <b>Main [OB1]</b>
                <span>Only calls the blocks below, in a fixed order</span>
                <ul>
                  <li>
                    <b>ModeControl [FB]</b>
                    <span>Automatic, manual, start, stop, reset</span>
                  </li>
                  <li>
                    <b>FillStation [FB]</b>
                    <span>Sequence of filling</span>
                    <ul>
                      <li>
                        <b>instPump1 : Motor [FB]</b>
                        <span>Same block for every motor</span>
                      </li>
                      <li>
                        <b>instPump2 : Motor [FB]</b>
                        <span>Second instance, own data</span>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <b>MixStation [FB]</b>
                    <span>Sequence of heating and mixing</span>
                    <ul>
                      <li>
                        <b>instMixer : Motor [FB]</b>
                        <span>Third instance</span>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <b>AlarmHandling [FB]</b>
                    <span>Collects faults, waits for acknowledgement</span>
                  </li>
                </ul>
              </li>
              <li>
                <b>TemperatureLoop [OB30]</b>
                <span>PID at a fixed interval</span>
              </li>
              <li>
                <b>Recipe [DB]</b>
                <span>Setpoints that the operator may change</span>
              </li>
              <li>
                <b>HmiInterface [DB]</b>
                <span>The only data that the panel reads and writes</span>
              </li>
            </ul>
          </div>
          <div>
            <h3>Five habits from the Siemens guides</h3>
            <ul>
              <li>Pass data through the inputs and outputs of a block. Do not write into the data of another block.</li>
              <li>Use data blocks in place of bit memory (M).</li>
              <li>Call the same FB several times as multi-instances, not as copies of its code.</li>
              <li>Give every fixed number a name.</li>
              <li>Name tags in English after their purpose, and let comments explain why, not what.</li>
            </ul>
            <h3 className={css.gap}>The same line, twice</h3>
            <pre>{`IF "M10.3" AND "MW20" > 8294 THEN
    "Q0.1" := FALSE;
END_IF;`}</pre>
            <pre>{`// Stop early: the pipe still empties into the tank
IF #statFilling AND #level >= #LEVEL_LIQUID_1 THEN
    #pumpOn := FALSE;
END_IF;`}</pre>
          </div>
        </div>
        <h3>One machine, one state at a time</h3>
        <p>
          PackML gives each state a name and allows only certain commands in it. Run the machine through a shift and watch which commands are
          possible. This is a shortened version; the full model also has states such as Suspended and Completing.
        </p>
        <MachineStates />
        <h3 className={css.gap}>From the order to the running machine</h3>
        <table className={css.stack}>
          <thead>
            <tr>
              <th>Step</th>
              <th>What you do</th>
              <th>What you hand over</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Specify</td>
              <td>Agree with the customer what the machine does, also when something fails</td>
              <td>Functional description, risk assessment</td>
            </tr>
            <tr>
              <td>Design</td>
              <td>Choose the CPU, assign the signals, plan states and blocks</td>
              <td>I/O list, circuit diagrams, block structure</td>
            </tr>
            <tr>
              <td>Program</td>
              <td>Write and test block by block, first in simulation</td>
              <td>Commented project, version history</td>
            </tr>
            <tr>
              <td>Test at the workshop (FAT)</td>
              <td>Go through every function and every fault with the customer</td>
              <td>Signed test record</td>
            </tr>
            <tr>
              <td>Commission on site (SAT)</td>
              <td>Check each signal to the terminal, then run with real product</td>
              <td>Second test record, final parameters</td>
            </tr>
            <tr>
              <td>Maintain</td>
              <td>Record each change: who, when, why</td>
              <td>Backup that matches the CPU, manual, training</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section id="many-plcs">
        <h2>Many PLCs in one plant</h2>
        <p>
          A factory is not run by one large PLC. Each machine or group of machines has its own, and a line PLC above them coordinates. The
          difficult part is what happens between the machines. Choose a situation and follow it along the line.
        </p>
        <PlantLine />
        <div className={css.two}>
          <div>
            <h3>Handing over a part</h3>
            <p>Neighbouring machines agree on each part with a handshake. It works with a few wires and also over a network.</p>
            <ol className={css.steps}>
              <li>
                The first machine sets <b>Part ready</b>.
              </li>
              <li>
                The second machine is empty and sets <b>Free to receive</b>.
              </li>
              <li>
                The part moves. The second machine sees it with its own sensor and sets <b>Part received</b>.
              </li>
              <li>The first machine resets its signal, then the second one does. Only now may the next part follow.</li>
            </ol>
            <p>Each step waits for a signal, never only for a time, and a timer raises an alarm if the answer does not come.</p>
          </div>
          <div>
            <h3>Is the other PLC still alive?</h3>
            <p>Each PLC counts up a number in the data that it sends. The receiver checks that the number keeps changing.</p>
            <pre>{`// TRUE as long as the counter of the capper changes
#lifeTimer(IN := #capper.lifeSign = #statLastSign,
           PT := T#1s);
#statLastSign := #capper.lifeSign;
#capperOk := NOT #lifeTimer.Q;`}</pre>
            <p>
              Use <code>#capperOk</code> in every condition that reads a signal of the capper.
            </p>
          </div>
        </div>
        <h3>How the PLCs talk to each other</h3>
        <table className={css.stack}>
          <thead>
            <tr>
              <th>Method</th>
              <th>Suitable for</th>
              <th>Take care</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>PROFINET, I-Device</td>
              <td>Fast exchange in every cycle, such as a handshake. To the line PLC, the other PLC looks like an I/O device.</td>
              <td>Works inside one subnet. Between two separate networks, a PN/PN coupler is needed.</td>
            </tr>
            <tr>
              <td>TSEND_C and TRCV_C</td>
              <td>Larger blocks of data, such as recipes, also to PLCs of other makes.</td>
              <td>Both sides need a program. A broken connection is reported only after some time.</td>
            </tr>
            <tr>
              <td>S7 communication, GET and PUT</td>
              <td>A few values between SIMATIC controllers, programmed on one side only.</td>
              <td>
                No protection, fewer than 160 bytes per job, and only data blocks without optimized access. The partner has to allow it in its
                settings.
              </td>
            </tr>
            <tr>
              <td>Modbus TCP</td>
              <td>Devices of many makes, such as energy meters.</td>
              <td>No encryption. Both makers must agree on the meaning of each register.</td>
            </tr>
            <tr>
              <td>OPC UA</td>
              <td>Data to HMI, production system and controllers of other makes, with names and types, and with encryption.</td>
              <td>Limit what others may read and write. By default much more is open than necessary.</td>
            </tr>
            <tr>
              <td>Fail-safe communication</td>
              <td>Emergency stop and guard signals between two fail-safe CPUs.</td>
              <td>If the connection fails, safe substitute values apply until someone acknowledges the fault.</td>
            </tr>
          </tbody>
        </table>
        <p className={css.small}>
          Sources: Siemens,{' '}
          <a href="https://assets.new.siemens.com/siemens/assets/api/uuid:85b62bc4-1e36-417f-8d40-314954f3aab3/siemens-plc-to-plc-comms-webinar-25june2020.pdf">
            PLC to PLC communication, 2020
          </a>
          , <a href="https://support.industry.siemens.com/cs/attachments/109478798/109478798_config_idevice_safety_DOC_V22_en.pdf">I-Device with safety data</a>{' '}
          and <a href="https://cache.industry.siemens.com/dl/files/964/109768964/att_995871/v1/109768964_Flexible_F-Link_DOC_V10_en.pdf">Flexible F-Link</a>.
        </p>
      </section>
      <section id="car-factory">
        <h2>Inside a car factory</h2>
        <p>
          A car passes through four shops, and each one is difficult for a different reason: force and speed in the press shop, many robots in the
          body shop, air in the paint shop, and variety in final assembly. Between the shops there are stores of bodies, so that a short stop in one
          shop does not stop the others.
        </p>
        <ApplicationExplorer apps={CAR_SHOPS} label="Shop of the car factory" />
      </section>
      <section id="problems">
        <h2>Problems in real plants</h2>
        <p>Many stops have nothing to do with a wrong contact in the ladder diagram. Problems with a link are documented cases or products. The others are typical situations.</p>
        <table className={`${css.stack} ${css.problems}`}>
          <thead>
            <tr>
              <th>Problem</th>
              <th>What happened or can happen</th>
              <th>What engineers do</th>
            </tr>
          </thead>
          <tbody>
            {PLANT_PROBLEMS.map((p) => (
              <tr key={p.name}>
                <td>{p.name}</td>
                <td>
                  {p.what}
                  {p.source && (
                    <>
                      {' '}
                      (<a href={p.source[1]}>{p.source[0]}</a>)
                    </>
                  )}
                </td>
                <td>{p.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="industries">
        <h2>PLCs in seven industries</h2>
        <p>Choose a system, then a situation, and see which inputs the controller reads and what it switches.</p>
        <ApplicationExplorer apps={INDUSTRY_APPS} label="Application" />
      </section>
      <section>
        <h2>The size of the plant decides the controller</h2>
        <p>
          The controllers named in these reports follow a pattern. One machine or a small station gets a compact CPU. A plant gets a larger CPU above
          many small ones. Where a stop would endanger people, there are two CPUs.
        </p>
        <div className={css.size}>
          <h3>One station or machine</h3>
          <p>S7-1200: booster pumps in Tega Cay, the JRH brew house, data from presses and packaging machines at Carioca.</p>
        </div>
        <div className={css.size}>
          <h3>A whole plant</h3>
          <p>S7-1500 as master, with several dozen S7-1500 and S7-1200 controllers below it: the Kortowo heating plant.</p>
        </div>
        <div className={css.size}>
          <h3>Must not stop</h3>
          <p>S7-1500H, a redundant pair in which the second CPU takes over if the first fails: 50 of them in the Karawanks Tunnel.</p>
        </div>
        <div className={css.size}>
          <h3>A research machine</h3>
          <p>
            About 70 PLCs run the 16 large refrigeration plants that cool the magnets of the Large Hadron Collider at CERN (
            <a href="https://link.springer.com/article/10.1140/epjti/s40485-021-00063-w">EPJ Techniques and Instrumentation, 2021</a>).
          </p>
        </div>
      </section>
      <section>
        <h2>Aerospace: on the ground and in the air</h2>
        <p>
          PLCs work around aircraft and rockets, but they do not fly them. The two sides follow different rules, and an engineer has to know which
          side a system is on.
        </p>
        <div className={css.two}>
          <div>
            <h3>On the ground: PLCs</h3>
            <ul>
              <li>
                <b>Assembly.</b> In the final assembly of the Boeing 787, the main fuselage sections are joined with 14 positioners. A safety PLC
                communicates over PROFINET (
                <a href="https://www.profibus.com/technology/case-studies/profinet-network-provides-safe-and-compliant-automation-of-boeings-dreamliner-assembly/">
                  PROFIBUS and PROFINET International
                </a>
                ).
              </li>
              <li>
                <b>Launch site.</b> At NASA’s Kennedy Space Center, systems with PLCs supply conditioned air and power to the launch pad and the
                vehicle (<a href="https://ntrs.nasa.gov/api/citations/20180002665/downloads/20180002665.pdf">NASA, 2018</a>).
              </li>
              <li>
                <b>Safety-critical code.</b> NASA engineers built a tool that turns a written specification into ladder logic, because translating it
                by hand invites errors (<a href="https://ntrs.nasa.gov/api/citations/20130010435/downloads/20130010435.pdf">NASA, 2008</a>).
              </li>
            </ul>
          </div>
          <div>
            <h3>In the air: certified avionics</h3>
            <ul>
              <li>Flight controls and engine controls use computers developed for the aircraft, not industrial PLCs.</li>
              <li>
                Their software is normally shown to be safe with <b>DO-178C</b>. The worse the effect of a failure, the higher the level and the more
                evidence is required (<a href="https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_20-115D.pdf">FAA AC 20-115D</a>).
              </li>
              <li>
                Their electronic hardware follows <b>DO-254</b> (
                <a href="https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_20-152A.pdf">FAA AC 20-152A</a>).
              </li>
            </ul>
            <p className={css.gap}>What you learned still helps: clear states, interlocks, and a test for every requirement.</p>
          </div>
        </div>
      </section>
      <section>
        <h2>Try it on a machine near you</h2>
        <p>
          Pick something automatic that you pass this week: a lift, a car park barrier, a car wash, a water pump in your building. Write down four
          things.
        </p>
        <ul>
          <li>What does it measure or detect? These are the inputs.</li>
          <li>What does it move, heat, light or switch? These are the outputs.</li>
          <li>What happens first, next and last? This is the sequence.</li>
          <li>What must never happen, and which signal prevents it? This is the interlock.</li>
        </ul>
        <p className={css.gap}>
          Then write the ladder program for one step of the sequence in the <Link href="/simulator">PLC Compiler</Link>.
        </p>
      </section>

      <p className={css.small}>
        The drawings, signals and situations are simplified teaching examples. They are not the programs or drawings of the installations named here.
        Facts about those installations come from the linked pages.
      </p>
    </article>
  );
}
