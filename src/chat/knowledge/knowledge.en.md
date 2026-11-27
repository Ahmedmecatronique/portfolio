---
nom: Ahmed Ghfiri
titre: Mechatronics engineering student — Embedded systems · Drones · Robotics
localisation: Tunis, Tunisia (open to relocating to France)
email: ahmedghfiri1@gmail.com
telephone: "+216 50 822 198"
github: https://github.com/Ahmedmecatronique
linkedin: "[TO COMPLETE]"
disponibilite: 6-month final-year internship (PFE), flexible start between December 2026 and April 2027
langues: [Arabic (native), French (C1), English (B2)]
mis_a_jour: 2026-11-27
---

# Ahmed Ghfiri — Portfolio database (English)

> English translation of knowledge.fr.md, used by the chatbot for questions asked in English.
> Keep the same sections, in the same order, as the French file. Rule: invent nothing.

---

## 1. Hero / Tagline

**Main title**
Mechatronics engineering student — Embedded systems, drones and robotics

**Subtitle**
From mechanical design to real-time firmware: I design complete systems, from the circuit board all the way to flight.

**English variant**
Mechatronics engineering student — Embedded systems, drones & robotics. I build complete systems end to end: mechanical design, custom PCBs, real-time firmware, embedded AI, testing and validation.

**Suggested action buttons**
- See my projects → `#projets`
- Download my CV → `/cv/Ahmed_Ghfiri_CV.pdf`
- GitHub → https://github.com/Ahmedmecatronique
- Contact me → `mailto:ahmedghfiri1@gmail.com`

---

## 2. About

Final-year engineering student in electromechanical engineering, mechatronics track, at ESPRIT Tunis (EUR-ACE / CTI accredited programme). My profile is hybrid: mechanics, electronics, embedded software and artificial intelligence. I can take a system from start to finish — mechanical design, board design, real-time firmware, embedded perception, supervision, testing and validation.

Starting from a bachelor's degree in mechanical engineering, I built my skills in electronics, embedded programming, board design, simulation and AI project after project. What I do best is learn fast and go all the way to a working prototype.

**I am looking for** a 6-month final-year internship in France (embedded systems, drones, robotics, automation), ideally in a research laboratory, with the long-term goal of a PhD in drones and autonomous navigation.

**Qualities**: autonomy, rigour, curiosity, fast learning, a taste for hands-on work, communication with multidisciplinary teams (mechanics, electronics, software).

**Key figures (for the stats banner)**
| Value | Label |
|---|---|
| 1st | in his class in embedded systems (1st and 2nd year of engineering) |
| 9th / 33 | overall ranking 2025-2026 |
| 3 | major open-source projects (VTOL drone, 6-axis arm, flight controller) |
| 5 | internships in companies (2022 – 2026) |
| 7 | certifications (Dassault Systèmes, NVIDIA, MathWorks…) |

---

## 3. Projects

### 3.1 AquaWing — Autonomous VTOL sea-rescue drone
- **Type**: One-year CDIO project, ESPRIT
- **Period**: 2025 – 2026
- **Role**: mechanical design, flight firmware, mechatronic integration, embedded AI, ground station
- **Repository**: https://github.com/Ahmedmecatronique/AquaWing
- **Tags**: `STM32` `C/C++` `Raspberry Pi` `YOLO` `OpenCV` `SolidWorks` `ANSYS` `Abaqus` `FastAPI` `GPS`
- **Summary (card)**: VTOL drone that patrols at sea, detects victims with AI (RGB + thermal) and automatically drops a rescue buoy.
- **Details**:
  - Design of the VTOL airframe in SolidWorks; aerodynamic simulation (ANSYS) and structural stress analysis (Abaqus); comparison of airfoil profiles
  - Real-time flight-control firmware on STM32 in C/C++: attitude control, PID gains tunable in flight, sensor and motor management
  - Custom UART protocol STM32 ↔ Raspberry Pi (frames, integrity check, error handling)
  - Autonomous GPS waypoint navigation and automatic release of a CO2 buoy, with no pilot
  - Real-time victim detection (Python, OpenCV, YOLO): fusion of RGB and thermal cameras, alert above 85% confidence, drowning-risk heatmaps
  - Mechatronic integration: motors, cameras, GPS, release mechanism; packaging for balance and cooling
  - Real-time ground station (FastAPI, WebSocket, HTML/CSS/JS, SQLite, JWT): telemetry, dual video stream, remote gain tuning
  - Comparison of simulation results with real behaviour during tests
- **Outcome**: project presented at the 12th ESPRIT "Bal des Projets" (June 2025); it earned him the TECHNOZOR internship.
- **Media**: `[TO COMPLETE — photos, flight video, ground-station screenshots]`

### 3.2 6-axis robotic arm — ROS 2 / STM32
- **Type**: Personal project
- **Period**: 2025 – 2026
- **Repository**: https://github.com/Ahmedmecatronique/robot-6-axe-ros
- **Tags**: `ROS 2 Humble` `STM32F446` `FreeRTOS` `micro-ROS` `Python` `PySide6` `OpenGL` `OpenCV` `ArUco`
- **Summary (card)**: Complete control stack for a 6-axis arm, from inverse kinematics to real-time firmware, with a 3D digital twin and vision.
- **Details**:
  - ROS 2 Humble architecture: 10 nodes on a Raspberry Pi 4 (Ubuntu 22.04) — kinematics, quintic trajectories at 100 Hz, safety, vision, grasping, rosbag2; services, actions, QoS per stream type
  - Kinematics: DH model, spherical wrist, analytical IK with 8 configurations and a Levenberg-Marquardt fallback, handling of singularities and joint limits
  - STM32 Nucleo-F446RE firmware (FreeRTOS + micro-ROS): 1 kHz PID on encoders, 20 kHz step generation for 6 axes (NEMA 17 + A4988), homing, watchdog
  - Layered safety: emergency stop with heartbeat, 300 ms link watchdog, tracking-error check, limits at every level
  - 3D digital-twin HMI (PySide6/Qt, pyqtgraph, OpenGL): measured robot + ghost robot for the setpoint, PID curves, camera tab, teach mode; three transports (native DDS, rosbridge WebSocket, demo)
  - Vision: ArUco and HSV, camera and hand-eye calibration (eye-to-hand)
  - Method: a single source of truth (`robot.yaml`) for URDF, kinematics, safety, HMI and firmware; 54 unit tests
- **Media**: `[TO COMPLETE — video of the arm moving, HMI screenshot]`

### 3.3 Fixed-point quadcopter flight controller
- **Type**: Personal project
- **Period**: 2025 – 2026
- **Repository**: https://github.com/Ahmedmecatronique/firmware_drone_manuel_stm32f103c8t6
- **Tags**: `STM32F103` `C` `Fixed point` `PID` `IMU` `ESP32` `nRF24`
- **Summary (card)**: Complete flight firmware on a microcontroller without an FPU, written entirely in fixed point.
- **Details**:
  - STM32F103 without a floating-point unit: the whole firmware is written in fixed point
  - PID loop at 3,000 Hz, attitude estimation from the IMU
  - nRF24 radio control from an ESP32
- **Status**: `[TO VERIFY — the README says "not yet tested on a board or in flight"]`

### 3.4 Automated cable irradiation machine (COFICAB)
- **Type**: Industrial internship project
- **Period**: Feb. – May 2024
- **Tags**: `SolidWorks` `Raspberry Pi 5` `Automation`
- **Summary (card)**: Complete design of a machine in SolidWorks and replacement of a manual procedure with automated control.

### 3.5 Custom STM32 flight controller + underwater drone (TECHNOZOR)
- **Type**: R&D internship project
- **Period**: Jul. – Aug. 2026
- **Tags**: `Altium Designer` `KiCad` `STM32` `PixHawk` `Bare metal` `AUV`
- **Summary (card)**: Flight-controller board designed from scratch, brought up in bare metal and validated in flight, then ported to an underwater drone.
- See the details in the Experience section.

---

## 4. Work experience (timeline)

### TECHNOZOR — Tunis
**R&D intern, drones and embedded systems** · Jul. – Aug. 2026 (2 months)
- Design of a UAV airframe and mechatronic integration: packaging, component placement, wiring, thermal and EMC constraints
- Two flight-controller variants on the same airframe: one based on PixHawk, one fully custom STM32 board in Altium Designer and KiCad (schematic, routing, fabrication, assembly, flight tests)
- Custom board: STM32, IMU/gyro, "blackbox" flash, 4 brushless ESC outputs, RC input, USB-C, SWD, Li-Po power supply with LDO regulation
- Bare-metal bring-up: clocks, I2C / SPI / UART drivers, ADC + DMA, RC decoding, PWM, sleep modes, flash logging
- Integration of the navigation and attitude chain (IMU, GPS, barometer, magnetometer) and closing of the real-time control loop
- Comparative validation of the two architectures on the same bench: test plan, measurements, analysis of the differences, up to validation in flight
- Modular waterproof chassis and porting of the control stack to an autonomous underwater drone (AUV)
- Contribution to a cloud fleet-management platform (telemetry, mission dispatch, multi-drone coordination)

### STEG — Tunisian Electricity and Gas Company, Tunis
**Engineering intern** · 2025 (1.5 months)
- Mapping of the national electricity distribution network: HV / MV / LV topology and transformer substations

### COFICAB — Tunis
**Intern, Maintenance department** · 5 Feb. – 25 May 2024 (4 months)
- Complete design and modelling in SolidWorks of a cable irradiation machine
- Replacement of a manual procedure with an automated control system on a Raspberry Pi 5, compliant with industrial radiation standards

### Société Nouvelle du Liège — Tabarka
**Automation intern** · 9 Jan. – 4 Feb. 2023 (1 month)
- Automated systems and PLC programming

### Entreprise de Mécanique Générale — Port of Tabarka
**Introductory internship** · 17 Jan. – 12 Feb. 2022 (1 month)
- Machining techniques and mechanical manufacturing in a workshop

---

## 5. Education

### ESPRIT — Tunis · 2024 – 2027
**Engineering degree in electromechanical engineering, mechatronics track** (EUR-ACE / CTI accreditation) — final year
- 1st in his class in embedded systems (1st and 2nd year); 9th out of 33 in the overall ranking 2025-2026
- Key subjects: advanced embedded systems, microcomputing and real time, FPGA and VHDL, embedded electronics, electronic CAD, control engineering

### ISET Béja · 2021 – 2024
**Bachelor's degree in mechanical engineering, mechatronics track** — with honours ("Assez bien")

### Tabarka High School · 2021
**Technical baccalaureate**

---

## 6. Skills

> Suggested format for the site: one card per category, with badges.

| Category | Skills |
|---|---|
| **Embedded software** | C, C++, bare metal, HAL, STM32CubeIDE, ARM Cortex-M, FreeRTOS, micro-ROS, real time, fixed point, low power, watchdog, state machines |
| **Microcontrollers & boards** | STM32 (F446, F103), Raspberry Pi 3/4/5, ESP32, Arduino, FPGA |
| **Peripherals** | GPIO, timers, PWM, ADC, DMA, interrupts, encoders, A4988, brushless ESC, servomotors |
| **Communication** | UART, SPI, I2C, CAN, nRF24, TCP/IP, HTTP(S), WebSocket, DDS, MQTT (basics), frame design |
| **Board design** | Altium Designer, KiCad, multilayer routing, fabrication, assembly, bring-up, Li-Po/LDO power supply, thermal & EMC |
| **Digital electronics** | VHDL (RTL, FSM), QuestaSim, Intel Quartus |
| **Robotics & control** | ROS 2 Humble, ROS, rosbag2, rosbridge, PID, closed loop, trajectories, waypoints, forward/inverse kinematics, DH, IMU/GPS/baro/magneto fusion, PixHawk |
| **AI & vision** | OpenCV, YOLO, thermal vision, RGB/thermal fusion, embedded AI, ArUco, camera and hand-eye calibration |
| **Industrial automation** | Siemens TIA Portal, PLCSIM, Siemens PLCs, SCADA |
| **Mechanical CAD** | SolidWorks (advanced level — CSWA & CSWP), CATIA V5, design for manufacturing, waterproof and modular design |
| **Simulation & analysis** | MATLAB / Simulink, Abaqus (FEA), ANSYS (CFD), HyperMesh, OptiStruct, FluidSIM, strength of materials |
| **Software & web** | Python, FastAPI, SQLite, JWT, HTML/CSS/JS, PySide6/Qt, pyqtgraph, OpenGL, Docker, Linux (Ubuntu), Git/GitHub |
| **Testing & method** | Test plans, test benches, on-target debugging (SWD), trace analysis, unit tests, technical reports, CDIO approach |

**Highlighted skills (top 8 for the home page)**
STM32 · C/C++ · FreeRTOS · ROS 2 · Altium / KiCad · SolidWorks · OpenCV / YOLO · Python

**Not to be displayed (not practised)**: LiDAR, SLAM, GNSS RTK, CANoe, AUTOSAR, radar, Simulink code generation.

---

## 7. Certifications

| Certification | Issuer | Date | ID / link |
|---|---|---|---|
| SOLIDWORKS Design Professional (CSWP) | Dassault Systèmes | 16 Nov. 2026 | C-YJFB3XWRMU |
| Generative AI with Diffusion Models | NVIDIA DLI | 13 Nov. 2026 | https://learn.nvidia.com/certificates?id=hydCuEsvQwCNjfWodMvBiQ |
| MATLAB Onramp | MathWorks | 9 Oct. 2026 | — |
| Applications of AI for Predictive Maintenance | NVIDIA DLI | 7 Oct. 2026 | https://learn.nvidia.com/certificates?id=FvnkGbXrSS6WbV9CjRXhzQ |
| Certified SOLIDWORKS Associate (CSWA) — 195/240 | Dassault Systèmes | 21 Apr. 2022 | — |
| Mechanical Design | Dassault Systèmes / SOLIDWORKS | 20 Apr. 2022 | — |
| Arduino Robotics | Elites Pro Academy, Béja | Apr. 2022 | — |

**Certificate of participation**: 12th "Bal des Projets", ESPRIT, June 2025.

---

## 8. Recommendation (testimonial section)

> “Ahmed demonstrated solid technical skills, great seriousness and a remarkable ability to adapt.” (translated from French)
> — **Wafa Gritli**, lecturer and trainer, ESPRIT (October 2026)

Context: university embedded-systems project on STM32F4 — integration of sensors and actuators, C/C++ programming, peripherals and the UART, SPI and I2C protocols. The letter also highlights his analytical mind, his curiosity and his team spirit.

---

## 9. Involvement & community life

- **ESPRIT Aero Club** — Vice-president (2025-2026), member since 2024: building RC aircraft and competition drones
- **IEEE** — Member since 2024
- **Arduino instructor** for children in an association: programming basics, sensors and actuators `[TO COMPLETE — name of the association, dates]`
- **F1 in Schools-type competition**: design and simulation of a car `[TO COMPLETE — name, year, role, result]`

---

## 10. Languages

| Language | Level |
|---|---|
| Arabic | Native |
| French | C1 (fluent) |
| English | B2 (professional) |

---

## 11. Contact

- **Email**: ahmedghfiri1@gmail.com
- **Phone**: +216 50 822 198
- **GitHub**: https://github.com/Ahmedmecatronique
- **LinkedIn**: `[TO COMPLETE]`
- **Location**: Tunis, Tunisia — open to relocating to France
- **Availability**: 6-month final-year internship, starting between December 2026 and April 2027

---

## 12. SEO / site metadata

- **Title**: Ahmed Ghfiri — Mechatronics engineer | Embedded systems, drones, robotics
- **Description**: Portfolio of Ahmed Ghfiri, mechatronics engineering student: AquaWing autonomous VTOL drone, ROS 2 6-axis robotic arm, STM32 flight-controller boards.
- **Keywords**: embedded systems, STM32, drones, UAV, robotics, ROS 2, FreeRTOS, mechatronics, PCB, SolidWorks, final-year internship France

---

## 13. To complete before going live

- [ ] LinkedIn link
- [ ] Photos and videos of the projects (AquaWing flight, arm moving, PCBs)
- [ ] Professional profile photo
- [ ] Name of the airfoil analysis tool (AquaWing)
- [ ] Association and dates (Arduino instructor)
- [ ] Details of the car competition
- [ ] Real status of the STM32F103 flight controller (flight-tested or not)
- [ ] Update the attached CV with the CSWP certification (Nov. 2026)
