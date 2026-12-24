/* ============================================================================
   ELECTROTECH — Centralized Sanitized Data Store
   Sources: Group 5 Thesis Proposal (Chapters 1–3, Nov 2026) & Team Resumes
   Privacy note: No street addresses, phone numbers, birthdates, emails,
   civil status, religion, or character references are stored here.
   ============================================================================ */

window.SITE_DATA = {
  project: {
    brand: "ELECTROTECH",
    shortTitle: "Automated Smart Power Extension",
    fullTitle:
      "Development of an Automated Multi-Outlet Smart Power Extension Using ESP32 with Scheduling and Energy Usage Monitoring",
    institution: "Marikina Polytechnic College",
    college: "Faculty of the Institute of Technical Teacher Education",
    degree: "Bachelor of Industrial Technology, Major in Electronics",
    groupLabel: "Group 5 · Academic Year 2026–2027",
    proposalDate: "November 2026",
    repoUrl: "https://github.com/paul-dev-tech/smart-extension-with-updated-version-",
    liveUrl: "https://paul-dev-tech.github.io/smart-extension-with-updated-version-/",
    meralcoRateSept2026: 14.7424, // PHP per kWh (Esmael, 2026)
    demoMaxAmps: 10.0,            // Simulation threshold only; confirm final rating in Ch. 4
    nominalVoltage: 220.0
  },

  hardwareComponents: [
    {
      id: "esp32",
      name: "ESP32 DevKit V1",
      domain: "DC 5V / 3.3V Logic",
      tier: "Core Thesis Component",
      summary:
        "Main dual-core microcontroller with integrated Wi-Fi and Bluetooth. Reads combined PZEM-004T V3.0 data, checks DS3231 RTC schedules, drives the four relays and OLED display, and syncs with ESP RainMaker.",
      notes: "Powered by regulated 5V DC supply (HLK-PM01) with onboard 3.3V regulation."
    },
    {
      id: "relay",
      name: "4-Channel Relay Module (HW-316)",
      domain: "Control Bridge (5V → 220V AC)",
      tier: "Core Thesis Component",
      summary:
        "Provides isolated electromagnetic switching for Outlets 1 through 4 so each appliance socket can be toggled independently via ESP RainMaker, automated schedules, or manual push buttons.",
      notes: "Optocoupled inputs separate low-voltage ESP32 GPIO signals from live AC load lines."
    },
    {
      id: "pzem",
      name: "PZEM-004T V3.0 Energy Module",
      domain: "AC Sensing → UART Logic",
      tier: "Core Thesis Component",
      summary:
        "Measures combined AC voltage (V), current (A), active power (W), and cumulative energy consumption (kWh) across all four outlets together and sends serial telemetry to the ESP32.",
      notes: "Delimitation: Single module measures combined load total, not individual per-outlet kWh."
    },
    {
      id: "rtc",
      name: "DS3231 RTC Module",
      domain: "DC 3.3V / 5V Logic (I²C)",
      tier: "Core Thesis Component",
      summary:
        "Precision real-time clock module with backup coin cell to retain accurate date and time, supporting scheduled ON/OFF operations across Outlets 1–4 and the entire extension.",
      notes: "Shares I²C bus with the OLED display."
    },
    {
      id: "oled",
      name: "OLED Display",
      domain: "DC 3.3V / 5V Logic (I²C)",
      tier: "Core Thesis Component",
      summary:
        "Compact onboard display presenting live selected system information such as date, time, voltage, current, and outlet status directly on the power extension enclosure.",
      notes: "Gives immediate at-a-glance load awareness without opening a smartphone."
    },
    {
      id: "hlk",
      name: "HLK-PM01 Power Supply Module",
      domain: "220V AC → 5V DC",
      tier: "Core Thesis Component",
      summary:
        "Compact isolated AC-to-DC converter module that steps down household AC input voltage into a regulated 5V DC rail to power the ESP32, relays, sensors, and display.",
      notes: "Housed inside the protected supply bay away from exposed AC outlet terminals."
    },
    {
      id: "buttons",
      name: "Physical Push Buttons & Master Cutoff",
      domain: "Manual Override & Safety",
      tier: "Core Thesis Component",
      summary:
        "Dedicated manual tactile switches for per-outlet local control plus a master cutoff switch to disconnect power immediately when required during operation or emergencies.",
      notes: "Supports offline manual use even when Wi-Fi or ESP RainMaker is unavailable."
    },
    {
      id: "protection",
      name: "10A Fuse & 14 AWG AC Wiring",
      domain: "220V 60Hz AC Path",
      tier: "Prototype Safety Upgrade",
      summary:
        "Overcurrent protection fuse holder and heavier-gauge insulated AC distribution wiring designed to limit hazardous fault currents and reduce conductor heating.",
      notes: "Final rated current and wattage to be validated during Chapter 4 technical testing."
    },
    {
      id: "ups",
      name: "Single Li-Ion UPS + Type-C Backup",
      domain: "5V DC Backup Rail",
      tier: "Prototype Continuity Upgrade",
      summary:
        "Backup DC power stage using a single lithium-ion cell and Type-C charging input to keep the ESP32 logic controller, RTC, and OLED alive cleanly through brief brownouts.",
      notes: "Supports microcontroller continuity only — does not power 220V AC appliances."
    }
  ],

  researchers: [
    {
      slug: "arevalo",
      order: 1,
      surname: "Arevalo",
      fullName: "Lloyd Alen A. Arevalo",
      shortName: "Lloyd Alen",
      avatar: "assets/avatars/arevalo.jpg",
      role: "Hardware Assembly & Enclosure Integration",
      roleShort: "Hardware Assembly",
      program: "BIT Electronics Technology · MPC",
      shsTrack: "Humanities and Social Science · Saint Mathew College",
      bio: "Focused on hands-on assembly, physical integration, and bench maintenance. Brings practical field experience from technical support OJT at the MPC ICT Office and PC/printer/mobile repair workshops to keep the smart extension enclosure sturdy, serviceable, and safe to demonstrate.",
      highlights: [
        "Technical Support OJT — MPC ICT Office (Feb–Jul 2026)",
        "PC Builder — Gilmore PC Factory (Apr–Jun 2025)",
        "Equipment Maintenance Staff — A.P Printing (Sep 2025)",
        "Cellphone Repair Technician — B&R Cellphone Repair (Sep 2025)"
      ],
      capabilities: [
        {
          title: "PC & Hardware Assembly",
          desc: "Component mounting, cable routing, internal layout fitting, and functional post-assembly verification."
        },
        {
          title: "Printer & Equipment Maintenance",
          desc: "Diagnosing mechanical faults, cleaning internal assemblies, and maintaining shared office devices."
        },
        {
          title: "Wi-Fi & Basic Network Setup",
          desc: "Configuring local wireless routers and access points for offices and demonstration events."
        },
        {
          title: "Laptop & Mobile Repair",
          desc: "Hardware fault checks, part replacement, and basic software troubleshooting for end-user devices."
        }
      ],
      tools: [
        "Hand Assembly Tools",
        "4-Outlet Enclosure",
        "Wi-Fi Routers",
        "ESD Care",
        "Microsoft Word",
        "Office Applications"
      ],
      contributions: [
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "Hardware Scope & Physical Requirements",
          detail: "Helped list core physical hardware components, tool definitions, and outlet layout needs for Chapters 1–3."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "Enclosure Layout & Component Mounting",
          detail: "Plans physical spacing for the four AC outlets, OLED display cutout, push buttons, master cutoff switch, and AC/DC bays."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "Internal Device Assembly & Fit Checks",
          detail: "Assembles hardware modules securely on standoffs to prevent loose boards or accidental contact during demonstrations."
        },
        {
          phase: "testing",
          phaseLabel: "Testing & Eval",
          title: "Demo Setup & Network Readiness",
          detail: "Sets up stable Wi-Fi connectivity and assists with physical load connections during MPC respondent demonstrations."
        }
      ]
    },
    {
      slug: "arquilos",
      order: 2,
      surname: "Arquilos",
      fullName: "Jhon Paul Arquilos",
      shortName: "Jhon Paul",
      avatar: "assets/avatars/arquilos.jpg",
      role: "Lead Systems, ESP32 Firmware & Website",
      roleShort: "Systems & Web Lead",
      program: "BIT Electronics Technology · MPC (Expected 2027)",
      shsTrack: "Bachelor of Industrial Technology · Electronics",
      githubUrl: "https://github.com/paul-dev-tech",
      bio: "Serves as systems lead combining embedded ESP32 prototyping, Cisco-certified networking fundamentals, and frontend web development. Completed 900 total hours of IT Support OJT at the MPC ICT Command Center handling structured cabling, switches, routers, and hardware troubleshooting.",
      highlights: [
        "IT Support Intern — MPC ICT Command Center (300 + 600 hrs, 2025–2026)",
        "Certified in Cisco Routing & Switching (OSI Layers 1–3)",
        "Printing Hub Assistant — Silangan National High School (2022–2023)",
        "Swimming Coach — Freelance Private Classes (Summer 2022–2024)"
      ],
      capabilities: [
        {
          title: "Networking (OSI Layers 1–3)",
          desc: "Cisco-certified routing, switching, LAN cable crimping, and structured network troubleshooting."
        },
        {
          title: "ESP32 & Embedded Prototyping",
          desc: "Integrating microcontrollers, relays, RTC, OLED displays, PZEM-004T V3.0 serial readings, and RainMaker."
        },
        {
          title: "Web Development & GitHub Pages",
          desc: "Building responsive HTML, CSS, and JavaScript showcase dashboards and interactive simulators."
        },
        {
          title: "Soldering & Hardware Support",
          desc: "Circuit wiring, desktop/laptop/printer servicing, and technical documentation under time pressure."
        }
      ],
      tools: [
        "ESP32 DevKit V1",
        "Arduino IDE",
        "ESP RainMaker",
        "PZEM-004T V3.0",
        "VS Code",
        "GitHub Pages",
        "Canva",
        "Microsoft Excel"
      ],
      contributions: [
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "IPO Framework & Technical Specification Lead",
          detail: "Coordinated the system architecture, component functions, and technical performance metrics in SOP 1–3."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "System Wiring Architecture & Power Rail Plan",
          detail: "Defined the separation between the 220V AC load path and the regulated 5V DC logic rail with HLK-PM01 and UPS backup."
        },
        {
          phase: "software",
          phaseLabel: "Software & Web",
          title: "ESP32 Firmware & ESP RainMaker Integration",
          detail: "Programs relay control, DS3231 RTC schedule checks, PZEM-004T telemetry parsing, and remote cloud app sync."
        },
        {
          phase: "software",
          phaseLabel: "Software & Web",
          title: "Thesis Website & Interactive Simulator",
          detail: "Builds and deploys the Option B GitHub Pages showcase featuring the playable 4-outlet virtual extension."
        },
        {
          phase: "testing",
          phaseLabel: "Testing & Eval",
          title: "Switching Response & Telemetry Validation",
          detail: "Coordinates percentage-error logging against the reference power meter and reliability trial tracking."
        }
      ]
    },
    {
      slug: "barcela",
      order: 3,
      surname: "Barcela",
      fullName: "Bryant N. Barcela",
      shortName: "Bryant",
      avatar: "assets/avatars/barcela.jpg",
      role: "Wiring, Soldering & Safety/Load Testing",
      roleShort: "Wiring & Testing",
      program: "BIT Electronics Technology · MPC (2023–Present)",
      shsTrack: "Computer Systems Servicing (CSS) · Bagolatao NHS (2021–2023)",
      bio: "Specializes in neat soldering, diagnostics, and hands-on electronics repair. Grounded in Computer Systems Servicing and practical shop experience at Pronce Company covering computer servicing, electronics repair, printer repair, and CCTV installation.",
      highlights: [
        "Technician — Pronce Company (Apr–May 2023)",
        "Computer Services, Electronics & Printer Repair Experience",
        "CCTV Power & Signal Cabling Installation",
        "CSS Strand Graduate — Bagolatao National High School (2021–2023)"
      ],
      capabilities: [
        {
          title: "Soldering & Circuit Termination",
          desc: "Clean solder joints, wire tinning, crimp terminals, and secure screw-block connections for reliable current flow."
        },
        {
          title: "Electronics Repair & Diagnostics",
          desc: "Tracing continuity faults, isolating power issues, and checking board-level behavior safely."
        },
        {
          title: "System Testing & Load Checks",
          desc: "Verifying outlet operation across light bulbs, electric fans, chargers, and laptops without overheating."
        },
        {
          title: "Structured Power Cabling",
          desc: "Disciplined cable dressing and insulation checks derived from CCTV and electrical service work."
        }
      ],
      tools: [
        "Soldering Iron",
        "Multi-tester (VOM)",
        "14 AWG Wire",
        "10A Fuse Holder",
        "HW-316 Relay",
        "Pliers & Strippers"
      ],
      contributions: [
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "Safety Guidelines & Electrical Hazard Basis",
          detail: "Contributed practical wiring safety checks aligned with BFP extension-cord guidance and RA 9514."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "AC Distribution & Relay Bus Soldering",
          detail: "Executes clean 220V AC wiring between the fuse, master cutoff switch, PZEM-004T sensing path, and four outlets."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "Insulation & Continuity Verification",
          detail: "Checks every solder joint, wire bend, and terminal block with a multi-tester prior to energized testing."
        },
        {
          phase: "testing",
          phaseLabel: "Testing & Eval",
          title: "Repeated Relay Switching & Load Safety Trials",
          detail: "Runs repeated ON/OFF reliability checks and inspects enclosure temperature across selected household loads."
        }
      ]
    },
    {
      slug: "bolito",
      order: 4,
      surname: "Bolito",
      fullName: "Trixie P. Bolito",
      shortName: "Trixie",
      avatar: "assets/avatars/bolito.jpg",
      role: "Documentation, Survey Encoding & Statistical Analysis",
      roleShort: "Docs & Data Lead",
      program: "BIT Electronics Technology · MPC (Present)",
      shsTrack: "Accountancy, Business & Management (ABM) · Gardner College / PhilTech GMA",
      bio: "Leads research manuscript formatting, respondent data encoding, and ISO/IEC 25010:2023 statistical tabulation. Combines ABM analytical training with Technical Support and Data Analyst OJT experience at MPC (2026) and prior PC Factory and PhilTech GMA roles.",
      highlights: [
        "Technical Support & Data Analyst OJT — MPC (2026)",
        "PC Assembly & Troubleshooting OJT — PC Factory (2025)",
        "Student Assistant OJT — PhilTech GMA (2021)",
        "Strong foundation in Google Workspace, Excel encoding & communication"
      ],
      capabilities: [
        {
          title: "Data Encoding & Statistical Prep",
          desc: "Organizing spreadsheet datasets accurately for weighted means, percentage error, and Mann–Whitney U tests."
        },
        {
          title: "Google Workspace & Office Docs",
          desc: "Managing collaborative thesis drafts, APA citations, evaluation tables, and survey tracking sheets."
        },
        {
          title: "PC Hardware & Software Maintenance",
          desc: "Reformatting, software installation, laptop diagnostics, and connection verification from OJT."
        },
        {
          title: "Respondent Communication & Coordination",
          desc: "Guiding student and professor participants clearly during briefings, informed consent, and evaluations."
        }
      ],
      tools: [
        "Google Workspace",
        "Microsoft Excel",
        "ISO/IEC 25010:2023",
        "4-Point Likert Matrix",
        "Mann–Whitney U Prep",
        "APA 7th Formatting"
      ],
      contributions: [
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "Manuscript Editing & Literature Synthesis",
          detail: "Organizes Chapters 1–3 structure, Philippine policy citations, RRL alignment, and APA reference lists."
        },
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "Ethical Considerations & Survey Instrument",
          detail: "Prepares informed-consent documentation, respondent confidentiality codes, and the 4-point Likert evaluation sheet."
        },
        {
          phase: "software",
          phaseLabel: "Software & Web",
          title: "Research Content Copy for Thesis Site",
          detail: "Reviews website statistics, citations, and plain-language descriptions so the web demo matches the paper."
        },
        {
          phase: "testing",
          phaseLabel: "Testing & Eval",
          title: "60-Respondent Tabulation & Statistical Analysis",
          detail: "Encodes ratings from 50 students and 10 professors and computes Weighted Mean, Mann–Whitney U, and theme counts."
        }
      ]
    },
    {
      slug: "borbon",
      order: 5,
      surname: "Borbon",
      fullName: "Gabriel Borbon",
      shortName: "Gabriel",
      avatar: "assets/avatars/borbon.jpg",
      role: "Sensor/Module Diagnostics & Mobile App Testing",
      roleShort: "Diagnostics & App QA",
      program: "BIT Electronics Technology · MPC (2023–Present)",
      shsTrack: "Information Communication Technology (ICT) · San Jose Litex SHS (2021–2023)",
      bio: "Focuses on mobile-side ESP RainMaker testing, component identification, and module diagnostics using multimeters and repair tools. Brings ICT background and practical experience in mobile device diagnosis, OS/software troubleshooting, and academic technical documentation.",
      highlights: [
        "Hands-on Mobile Device Repair & Troubleshooting Practice",
        "IT Academic Projects — Hardware, OS, Basic Networking & Documentation",
        "ICT Strand Graduate — San Jose Litex Senior High School (2021–2023)",
        "Skilled in multimeter use, component ID & careful post-repair checks"
      ],
      capabilities: [
        {
          title: "Mobile App & Device Diagnostics",
          desc: "Systematic testing of smartphone interfaces, permissions, Wi-Fi pairing, and ESP RainMaker switching behavior."
        },
        {
          title: "Component Identification & Verification",
          desc: "Inspecting sensors, relays, polarity, and pin headers before powering modules together."
        },
        {
          title: "Multimeter & Repair Tool Handling",
          desc: "Checking rail voltages, continuity, and safe output ranges after assembly and troubleshooting."
        },
        {
          title: "Software Setup & QA Checks",
          desc: "Installing, resetting, updating, and verifying software workflows across desktop and mobile test units."
        }
      ],
      tools: [
        "ESP RainMaker App",
        "Digital Multimeter",
        "PZEM-004T V3.0",
        "DS3231 RTC",
        "OLED Display",
        "Test Appliances"
      ],
      contributions: [
        {
          phase: "proposal",
          phaseLabel: "Chapters 1–3",
          title: "Related Studies & App Usability Criteria",
          detail: "Helped compare related ESP32/RainMaker smart plug studies and identify Interaction Capability test checks."
        },
        {
          phase: "hardware",
          phaseLabel: "Hardware",
          title: "Pre-Assembly Sensor & Rail Diagnostics",
          detail: "Verifies 5V/3.3V outputs, I²C OLED/RTC response, and UART sensor pinouts with a digital multimeter."
        },
        {
          phase: "software",
          phaseLabel: "Software & Web",
          title: "ESP RainMaker Mobile QA & Schedule Checks",
          detail: "Tests remote switching, app responsiveness, and user-configured ON/OFF schedule triggers on Android devices."
        },
        {
          phase: "testing",
          phaseLabel: "Testing & Eval",
          title: "Reference Meter Comparison & Demo Video Support",
          detail: "Logs side-by-side readings against the reference power meter and assists with the recorded video walkthrough."
        }
      ]
    }
  ],

  references: [
    "Arowolo, M. O., Owolabi, A. O., Bankole-Ajayi, H. O., & Akinyele, O. P. (2023). Exploring the development of a user-friendly home management system with ESP Rainmaker firmware. ABUAD Journal of Engineering Research and Development, 6(2), 122–135.",
    "Bureau of Fire Protection. (2024). Volume 4: Fire safety for the general public. Republic of the Philippines.",
    "Cabe, E. G. A., Florendo, M. A., Gonzales, J., Agustin, V., & Fernandez, R. (2026). WattWise: Mobile-based energy monitoring and forecasting system for home appliances. International Journal of Research and Scientific Innovation, 13(6), 538–562.",
    "Cabato, L. (2025, December 31). Avoid improper use of electrical gadgets to prevent fire – BFP. Inquirer.net.",
    "Del Rosario, J. C., & Santos, C. S. (2024, December 22). Keep holidays bright, safe with these electric decor tips. Philippine Information Agency.",
    "Department of Energy. (2025). 2024 key energy statistics. Republic of the Philippines.",
    "El-Khozondar, H. J., et al. (2024). A smart energy monitoring system using ESP32 microcontroller. e-Prime - Advances in Electrical Engineering, Electronics and Energy, 9, Article 100666.",
    "Esmael, L. K. (2026, September 11). Meralco rates dip for 2nd straight month. Inquirer.net.",
    "Espressif Systems. (n.d.). ESP RainMaker programming guide.",
    "Gheorghe, A. C., Andrei, H., Diaconu, E., & Andrei, P. C. (2025). Advances in reducing household electrical and electronic equipment energy consumption in standby mode. Energies, 18(4), 965.",
    "Hernandez et al. (2025). Smart Homes: A Meta-Study on Sense of Security and Home Automation. Technologies, 13(8), 320.",
    "Kulor, F., Apprey, M. W., Selase, G. S., & Novieto, D. T. (2024). Appraisal of household safety practices of extension cord usage in Ho Municipality, Ghana. Cogent Engineering, 11(1), Article 2347758.",
    "Macababbad, E. J. (2026, April 21). DOE launches ORAS to conserve energy. The Philippine Star.",
    "Nebrida, A. P., Amador, C. D., Madiam, C. M., & Ranche, G. J. S. (2023). Development of smart meters to monitor real time energy consumption for sustainability. International Journal of Sustainable Construction Engineering and Technology, 14(4).",
    "Orfanos et al. (2023). A Comprehensive Review of IoT Networking Technologies for Smart Home Automation Applications. Journal of Sensor and Actuator Networks, 12(2), 30.",
    "Philippine Statistics Authority. (2025, May 27). Percentage of households using electricity increased (2023 Household Energy Consumption Survey).",
    "Rahman, M. H., Shihab, M., Rahman, M. A., & Naderuzzaman, M. (2026). ESP32 microcontroller: A review of architecture, communication protocols, applications and research challenges. Open Access Journal on Engineering Applications.",
    "Ranasinghe, R. A. M. H., Madusanka, M. G. T., & Wadanambi, D. W. (2021). Development of Web-Based Smart Power Extension Device for Domestic Application.",
    "Republic Act No. 9514. (2008). Revised Fire Code of the Philippines of 2008.",
    "Republic Act No. 11285. (2019). Energy Efficiency and Conservation Act.",
    "Santoso, D. Y. S., Parwati, M. G., Arlya, Z. K. F., & Zakaria, D. (2024). A Literature Review: Smart Home Security System Based on Internet of Things.",
    "Sharda, S., Sharma, K., & Singh, M. (2021). A real-time automated scheduling algorithm with PV integration for smart home prosumers. Journal of Building Engineering, 44, Article 102828.",
    "Sinet, J. P., Apuaca, M. S. A., & Ismael, M. P. (2021). Energy Consumption Reader Using IoT. Philippine Journal of Basic Research, 85.",
    "Tutana, E. K. J., Dellosa, J. T., Sajonia, E. R. B., & Balamad, A. D. (2024). Design and implementation of an IoT-based building energy monitoring with automation system. ICONAT 2024, 1–7."
  ]
};
