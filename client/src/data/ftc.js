// Copy for the FTC page, carried over from the original site.

export const ftcPillars = [
  { icon: 'Settings', title: 'Robot Design & CAD', desc: 'Students design mechanisms using professional industrial-grade CAD software (PTC Onshape or Autodesk Inventor) to run kinematic stress tests before cutting metal structures.' },
  { icon: 'CodeXml', title: 'Java Programming', desc: 'Write modular object-oriented Java utilizing Android Studio APIs, configure custom telemetry readouts, and map motor control algorithms.' },
  { icon: 'Cpu', title: 'Sensor Electronics', desc: 'Implement REV Robotics Expansion Hubs, integrate encoders, color sensors, distance rangefinders, and custom inertial measurement units (IMUs).' },
  { icon: 'Bot', title: 'Autonomous Pathing', desc: 'Program the robot to navigate the first 30 seconds of match play autonomously using OpenCV vision tracking, odometry, and path planning algorithms.' },
  { icon: 'Notebook', title: 'Engineering Notebook', desc: 'A meticulous design log documenting the math, physics, coding changes, and testing iterations. It represents the analytical backbone of the team.' },
  { icon: 'Landmark', title: 'Judging & Presentation', desc: 'Students learn to articulate their engineering designs and strategies to a panel of expert judges, building invaluable corporate and presentation skills.' },
  { icon: 'Globe', title: 'Community Outreach', desc: 'Promote STEM by organizing local workshops, teaching coding in public schools, and seeking corporate sponsorships for mechanical research.' },
  { icon: 'Award', title: 'Awards & Judging', desc: 'Teams compete for top titles including the Inspire Award, Think Award, and Connect Award, honoring excellence in design, community impact, and process.' },
];

export const whyEnroll = [
  { title: 'Certified Mentorship', desc: 'Direct guidance from FTC alumni and senior hardware engineers.' },
  { title: 'Equipped Lab', desc: 'Access to metal fabrication machinery, 3D printers, CNC tooling, and REV parts.' },
  { title: 'Full Lifecycle Support', desc: 'We handle registration, mechanical parts supply, and notebook proofing.' },
];

// The season runs September to March. start/end are month indexes into seasonMonths.
export const seasonMonths = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

export const ftcMilestones = [
  { phase: 'Phase 1', title: 'Team Setup & CAD Modeling', date: 'September - October', start: 0, end: 2, desc: 'Form teams, dissect the game reveal challenge, map initial strategies, and construct the first virtual 3D CAD assemblies.' },
  { phase: 'Phase 2', title: 'Drivetrain Assembly & Basic Code', date: 'October - November', start: 1, end: 3, desc: 'Build standard mechanical drivetrains (Mecanum/Swerve) and implement basic driver control scripts to run track laps.' },
  { phase: 'Phase 3', title: 'Manipulator Assembly & CV Setup', date: 'November - December', start: 2, end: 4, desc: 'Construct claws, linear slides, or intake systems. Integrate computer vision models to detect game pieces.' },
  { phase: 'Phase 4', title: 'Autonomous Pathing & Testing', date: 'December - January', start: 3, end: 5, desc: 'Develop autonomous routines using precise path planning. Practice high-speed match play with driver crew configurations.' },
  { phase: 'Phase 5', title: 'Qualifiers & Championships', date: 'January - March', start: 4, end: 7, desc: 'Deploy robots at regional qualifiers, defend the engineering notebook before judges, and qualify for nationals.' },
];
