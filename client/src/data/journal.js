// The four research builds that sat at the top of the old journal page.
export const featuredBuilds = [
  {
    kind: 'twin',
    title: 'Digital Twin for Robotics',
    desc: 'A digital‑twin framework for simulating and monitoring robotic systems, enabling real-time visualization, system analysis, and testing in a virtual environment before deployment.',
  },
  {
    kind: 'ar',
    title: 'AR‑Based Human–Robot Interaction',
    desc: 'An AR‑enabled system for human‑robot interaction using AR markers for localization and landmark identification, object and goal visualization, and intuitive interaction between humans and robots.',
  },
  {
    kind: 'neural',
    title: 'Edge AI / TinyML Anomaly Detection',
    desc: 'Real‑time anomaly detection using TinyML on devices such as ESP32 and Raspberry Pi, with Node‑RED for data visualization, monitoring, and IoT‑based system integration.',
  },
  {
    kind: 'slam',
    title: 'Autonomous Robotics Platform',
    desc: 'An autonomous mobile robot integrating ROS/ROS 2, SLAM, navigation, computer vision, and sensors for mapping, localization, path planning, and autonomous movement in dynamic environments.',
  },
];

// Groups the article categories into the filters shown on the journal page.
export const categoryMap = {
  'Build Logs': 'Build & Stories',
  'Young Creator Stories': 'Build & Stories',
  'How It Works': 'How It Works',
  'STEM Experiments': 'STEM Experiments',
  'AI for Beginners': 'AI & Robotics 101',
  'Robotics 101': 'AI & Robotics 101',
  'Tech Careers': 'Tech Careers',
  'Competition Diaries': 'Competition Diaries',
  'Project Ideas': 'Project Ideas',
  'Creator Toolkit': 'Project Ideas',
};
