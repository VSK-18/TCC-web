export const defaultBlogs = [
  {
    _id: 'b1',
    title: 'Demystifying Odometry in Autonomous Robotics Pathing',
    slug: 'demystifying-odometry-robotics',
    excerpt: 'How local wheel encoders and track plots enable robots to run centimeter-perfect autonomous lines without relying on GPS.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231E293B"/><stop offset="100%" stop-color="%230F172A"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g1)"/><circle cx="400" cy="200" r="120" stroke="%232563EB" stroke-width="3" fill="none" opacity="0.4"/><path d="M 280 200 Q 400 100 520 200 T 700 200" stroke="%23C9A227" stroke-width="3" fill="none"/><circle cx="520" cy="200" r="8" fill="%23C9A227"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">ODOMETRY & PATH PLANNING</text></svg>',
    author: 'Vikram S. Kanth',
    tags: ['Robotics', 'Math', 'Autonomous'],
    createdAt: '2026-07-28T00:00:00.000Z',
    category: 'How It Works',
    readTime: '7 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Autonomous navigation is the holy grail of modern robotics. Whether in FIRST Tech Challenge (FTC), industrial AGVs, or autonomous rovers, precise localization without external signals like GPS is essential. This is where <strong>Odometry</strong> comes into play.
      </p>
      
      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">1. What is Odometry?</h3>
      <p>
        Odometry is the use of data from motion sensors to estimate change in position over time. In wheeled robots, rotary encoders measure wheel revolutions to calculate incremental distance travelled:
      </p>
      <div class="bg-brand-primary/5 p-6 rounded-2xl border border-brand-primary/10 my-6 font-mono text-sm">
        $$\\Delta s = \\frac{2 \\pi r \\cdot \\Delta \\text{ticks}}{\\text{Encoder TPR}}$$
      </div>
      
      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">2. Dead Reckoning & Kinematics</h3>
      <p>
        By integrating incremental displacement $(\\Delta x, \\Delta y, \\Delta \\theta)$ over thousands of clock cycles per second, the robot maintains a real-time coordinate state vector:
      </p>
      <pre class="bg-slate-900 text-slate-100 p-6 rounded-2xl my-6 overflow-x-auto text-sm"><code>// Position Update Loop (100 Hz)
const double deltaLeft = (leftEncoder.getTicks() - prevLeft) * METERS_PER_TICK;
const double deltaRight = (rightEncoder.getTicks() - prevRight) * METERS_PER_TICK;

const double deltaHeading = (deltaRight - deltaLeft) / TRACK_WIDTH;
const double deltaDistance = (deltaLeft + deltaRight) / 2.0;

robotX += deltaDistance * Math.cos(heading + deltaHeading / 2.0);
robotY += deltaDistance * Math.sin(heading + deltaHeading / 2.0);
robotHeading += deltaHeading;</code></pre>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">3. Three-Wheel Dead Wheels Setup</h3>
      <p>
        Standard drive wheels slip during aggressive acceleration. To eliminate slip error, modern robotics teams use unpowered "dead wheels" with omni-wheels pressed firmly against the tile surface using spring tensioners.
      </p>

      <div class="my-8 p-6 bg-amber-500/10 border-l-4 border-amber-500 rounded-r-2xl">
        <h4 class="font-bold text-amber-900 dark:text-amber-300 mb-2">Pro Tip from Our Engineers</h4>
        <p class="text-amber-800 dark:text-amber-200 text-sm">
          Always pair physical odometry dead wheels with an IMU sensor (like the BNO055 or ICM-20948) using a Kalman Filter to prevent rotational drift over multi-minute autonomous runs!
        </p>
      </div>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Key Takeaways</h3>
      <ul class="list-disc pl-6 space-y-2">
        <li>Dead wheels separate motion measurement from drive torque, removing wheel slip.</li>
        <li>High-frequency sampling loops (100Hz+) prevent integration accumulation drift.</li>
        <li>Path generation algorithms like Pure Pursuit & RoadRunner leverage odometry state vectors to curve smoothly through waypoint trajectories.</li>
      </ul>
    `
  },
  {
    _id: 'b2',
    title: 'Integrating ESP32 and MQTT for Real-Time Sensor Telemetry',
    slug: 'integrating-esp32-mqtt-telemetry',
    excerpt: 'A comprehensive starter roadmap to broadcasting sensor data streams over high-speed message protocols inside custom classrooms.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231E1B4B"/><stop offset="100%" stop-color="%23312E81"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g2)"/><rect x="250" y="120" width="300" height="160" rx="16" fill="none" stroke="%23C9A227" stroke-width="3"/><circle cx="400" cy="200" r="30" fill="%23C9A227" opacity="0.8"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">ESP32 & MQTT TELEMETRY</text></svg>',
    author: 'Aanya Sharma',
    tags: ['IoT', 'Electronics', 'Coding'],
    createdAt: '2026-07-20T00:00:00.000Z',
    category: 'How It Works',
    readTime: '6 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Building smart IoT systems requires lightweight, dependable networking protocols. The <strong>ESP32 microcontroller</strong> combined with <strong>MQTT</strong> (Message Queuing Telemetry Transport) provides a robust foundation for sub-second sensor data broadcasting.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Why MQTT for Embedded IoT?</h3>
      <p>
        Unlike heavy HTTP requests with large header overhead, MQTT uses a publish-subscribe model with dynamic topics, binary payloads, and low bandwidth footprint—ideal for battery-powered microcontrollers.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">ESP32 Firmware Sample</h3>
      <pre class="bg-slate-900 text-slate-100 p-6 rounded-2xl my-6 overflow-x-auto text-sm"><code>#include &lt;WiFi.h&gt;
#include &lt;PubSubClient.h&gt;

const char* ssid = "Curious_Lab_WiFi";
const char* password = "InnovationNext!";
const char* mqtt_server = "192.168.1.100";

WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  float temperature = readSensor();
  char payload[10];
  dtostrf(temperature, 4, 2, payload);
  client.publish("lab/sensors/temperature", payload);
  delay(1000);
}</code></pre>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Architecture Highlights</h3>
      <ul class="list-disc pl-6 space-y-3">
        <li><strong>Publisher:</strong> ESP32 Nodes collecting temperature, vibration, voltage & ultrasonic distance.</li>
        <li><strong>Broker:</strong> Mosquitto MQTT Broker running inside Docker or Raspberry Pi.</li>
        <li><strong>Subscribers:</strong> Node-RED dashboards, Python telemetry loggers, and WebSockets.</li>
      </ul>
    `
  },
  {
    _id: 'b3',
    title: 'Computer Vision on the Edge: Deploying OpenCV in FTC Competition',
    slug: 'computer-vision-opencv-ftc',
    excerpt: 'A review of lightweight target recognition pipelines running on core Android phones mounted to robots during regional finals.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23065F46"/><stop offset="100%" stop-color="%23022C22"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g3)"/><circle cx="400" cy="200" r="80" stroke="%2334D399" stroke-width="4" stroke-dasharray="10 5" fill="none"/><circle cx="400" cy="200" r="12" fill="%2334D399"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">EDGE OPENCV PIPELINES</text></svg>',
    author: 'Rohan Mehta',
    tags: ['AI', 'Robotics', 'Java'],
    createdAt: '2026-07-15T00:00:00.000Z',
    category: 'How It Works',
    readTime: '8 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Computer vision turns blind actuators into intelligent agents. During competitive matches, detecting game elements (custom team props, color cones, and alignment tags) in under 50 milliseconds makes all the difference.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">HSV Color Space Filtering vs RGB</h3>
      <p>
        RGB lighting is notoriously unpredictable in arena settings. Converting camera frames into the <strong>HSV (Hue, Saturation, Value)</strong> color space allows us to isolate color hue independent of stadium brightness variations.
      </p>

      <pre class="bg-slate-900 text-slate-100 p-6 rounded-2xl my-6 overflow-x-auto text-sm"><code>// OpenCV Java Pipeline Example
public class TargetDetectorPipeline extends OpenCvPipeline {
    private Mat hsvFrame = new Mat();
    private Mat mask = new Mat();

    @Override
    public Mat processFrame(Mat input) {
        Imgproc.cvtColor(input, hsvFrame, Imgproc.COLOR_RGB2HSV);
        Core.inRange(hsvFrame, new Scalar(15, 100, 100), new Scalar(30, 255, 255), mask);
        
        List&lt;MatOfPoint&gt; contours = new ArrayList&lt;&gt;();
        Imgproc.findContours(mask, contours, new Mat(), Imgproc.RETR_TREE, Imgproc.CHAIN_APPROX_SIMPLE);
        
        // Find largest bounding box
        return mask;
    }
}</code></pre>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">AprilTag Fiducials for 3D Pose Estimation</h3>
      <p>
        In addition to HSV color detection, AprilTags provide relative $X, Y, Z$ Cartesian distance as well as Pitch, Roll, and Yaw angles relative to the camera frame!
      </p>
    `
  },
  {
    _id: 'b4',
    title: 'How We Built Our First Autonomous Robot',
    slug: 'first-autonomous-robot',
    excerpt: 'From CAD Model to Working Robot – the complete journey of designing, machining, and coding our FTC competition robot.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%237C2D12"/><stop offset="100%" stop-color="%23451A03"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g4)"/><polygon points="400,100 500,280 300,280" fill="none" stroke="%23F97316" stroke-width="4"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">BUILD LOG: ROBOT ALPHA</text></svg>',
    author: 'The Curious Creators',
    tags: ['Robotics', 'Build', 'CAD'],
    createdAt: '2026-08-01T00:00:00.000Z',
    category: 'Build Logs',
    readTime: '6 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Building a competitive robot requires iteration across mechanical, electrical, and software engineering. Here is our step-by-step build log from initial Onshape CAD sketches to the final field test.
      </p>
      
      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Phase 1: 3D CAD & Chassis Design</h3>
      <p>
        We started by selecting a 4-wheel Mechanum drive chassis for 360-degree holonomic movement. Weight distribution was prioritized to maintain a low center of gravity.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Phase 2: Custom 3D Printing & CNC Milling</h3>
      <p>
        Custom intake pulleys and motor mounts were 3D printed in PETG and carbon-fiber PLA, while structural plates were CNC-machined out of 3mm 6061-T6 Aluminum.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Phase 3: Wiring & Driver Controls</h3>
      <p>
        Cable management using expandable sleeving ensured zero wire snags during high-speed arm extension routines.
      </p>
    `
  },
  {
    _id: 'b5',
    title: 'Building a Custom Motor Driver PCB',
    slug: 'custom-motor-driver',
    excerpt: 'Design and implementation of a high-power dual H-bridge MOSFET motor driver for custom robotic actuators.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231E293B"/><stop offset="100%" stop-color="%230F172A"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g5)"/><path d="M 200 200 H 600 M 400 100 V 300" stroke="%2310B981" stroke-width="4"/><circle cx="400" cy="200" r="40" fill="%2310B981"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">MOSFET MOTOR DRIVER PCB</text></svg>',
    author: 'The Curious Creators',
    tags: ['Electronics', 'Motor', 'PCB'],
    createdAt: '2026-08-02T00:00:00.000Z',
    category: 'Build Logs',
    readTime: '5 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Off-the-shelf motor drivers often overheat under sustained stall currents. To solve this, we designed a custom dual H-Bridge PCB using high-current N-channel MOSFETs in KiCad.
      </p>
      
      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Schematic Design & MOSFET Gate Drivers</h3>
      <p>
        Using gate driver ICs (IR2104), we ensure fast switching transitions to minimize thermal dissipation $(I^2 R)$ across the power FETs.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">PCB Thermal Vias & Copper Pours</h3>
      <p>
        Adding heavy 2oz copper pours with thermal via stitching under the FET pads improved thermal throughput significantly, allowing continuous 25A currents without active heatsink fans.
      </p>
    `
  },
  {
    _id: 'b6',
    title: 'What Went Wrong During Our Robot Build (and How We Fixed It)',
    slug: 'robot-build-failures',
    excerpt: 'Lessons learned from unexpected gear stripping, brownouts, and static electricity disruptions during competition.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g6" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23881337"/><stop offset="100%" stop-color="%234C0519"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g6)"/><path d="M 350 150 L 450 250 M 450 150 L 350 250" stroke="%23F43F5E" stroke-width="6"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">LESSONS FROM FAILURES</text></svg>',
    author: 'The Curious Creators',
    tags: ['Robotics', 'Failure', 'Debugging'],
    createdAt: '2026-08-03T00:00:00.000Z',
    category: 'Build Logs',
    readTime: '6 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Engineering failure is the highest-yielding learning opportunity. Here are three major hiccups we encountered during regional qualifications and how we solved them.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">1. Battery Voltage Brownouts</h3>
      <p>
        Simultaneous acceleration on 4 motors caused main bus voltage drops below 9V, resetting the Control Hub. We fixed this by setting software acceleration ramping curves in Java.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">2. Electrostatic Discharge (ESD) Shielding</h3>
      <p>
        Robots running on foam tiles generate thousands of volts of static charge. Grounding the frame to the hub case using resistor-damped ground straps eliminated mid-match disconnects.
      </p>
    `
  },
  {
    _id: 'b7',
    title: 'TinyML & Edge AI on ESP32: Real-Time Anomaly Detection',
    slug: 'tinyml-edge-ai-esp32',
    excerpt: 'Deploying neural networks directly onto microcontrollers to detect equipment vibration anomalies using Node-RED and Edge Impulse.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g7" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23312E81"/><stop offset="100%" stop-color="%231E1B4B"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g7)"/><circle cx="400" cy="200" r="70" fill="none" stroke="%23818CF8" stroke-width="3"/><path d="M 360 200 L 390 230 L 440 170" stroke="%23818CF8" stroke-width="4" fill="none"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">TINYML EDGE ANOMALY DETECTION</text></svg>',
    author: 'Vikram S. Kanth',
    tags: ['AI', 'TinyML', 'ESP32'],
    createdAt: '2026-08-10T00:00:00.000Z',
    category: 'AI & Robotics 101',
    readTime: '7 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        TinyML brings machine learning models down to tiny, sub-mW microcontrollers without needing cloud latency or constant internet connections.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Vibration Anomaly Pipeline</h3>
      <p>
        Using an MPU6050 6-axis accelerometer, we sample raw FFT spectrum arrays at 100Hz. An ONNX quantized model compiled via Edge Impulse analyzes spectral peaks to detect worn motor bearings before mechanical failure occurs.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Node-RED Integration</h3>
      <p>
        Inference results (Anomaly Score 0.0 to 1.0) are sent via MQTT to a Node-RED dashboard for live monitoring and automated alert emails.
      </p>
    `
  },
  {
    _id: 'b8',
    title: 'ROS 2 Navigation & SLAM: Mapping Dynamic Environments',
    slug: 'ros2-navigation-slam',
    excerpt: 'Implementing Cartographer SLAM and Nav2 stack with 2D LiDAR to create high-precision occupancy grid maps for autonomous rovers.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g8" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230F172A"/><stop offset="100%" stop-color="%230284C7"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g8)"/><rect x="300" y="120" width="200" height="160" fill="none" stroke="%2338BDF8" stroke-width="3" stroke-dasharray="6 6"/><circle cx="400" cy="200" r="10" fill="%2338BDF8"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">ROS 2 NAV2 & SLAM</text></svg>',
    author: 'Rohan Mehta',
    tags: ['ROS2', 'SLAM', 'Autonomous'],
    createdAt: '2026-08-15T00:00:00.000Z',
    category: 'AI & Robotics 101',
    readTime: '9 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        The Robot Operating System (ROS 2 Humble / Iron) provides the industry standard framework for modern robotics research and commercial deployment.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Simultaneous Localization and Mapping (SLAM)</h3>
      <p>
        SLAM enables a robot to construct a map of an unknown environment while simultaneously keeping track of its location within that map using scan matching algorithms.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Nav2 Costmaps & Global Planner</h3>
      <p>
        Nav2 combines 2D occupancy costmaps (Global Costmap for static walls, Local Costmap for dynamic obstacle avoidance) with Dijkstra / A* path planning algorithms.
      </p>
    `
  },
  {
    _id: 'b9',
    title: 'Digital Twin Frameworks for Robotic Simulation',
    slug: 'digital-twin-robotics',
    excerpt: 'Developing a digital-twin framework for simulating and monitoring robotic systems in Gazebo and RViz before physical hardware assembly.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g9" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%234338CA"/><stop offset="100%" stop-color="%231E1B4B"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g9)"/><rect x="320" y="140" width="160" height="120" fill="none" stroke="%23A5B4FC" stroke-width="3"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">DIGITAL TWIN SIMULATION</text></svg>',
    author: 'Aanya Sharma',
    tags: ['Simulation', 'Digital Twin', 'ROS2'],
    createdAt: '2026-08-18T00:00:00.000Z',
    category: 'Project Ideas',
    readTime: '7 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Testing robotic control software directly on expensive hardware can lead to costly crashes. Digital Twin frameworks allow engineers to test code in physics-accurate virtual environments first.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">URDF & Isaac Sim Modeling</h3>
      <p>
        By defining mass inertia tensors, joint limits, and sensor offset transforms in URDF (Unified Robot Description Format), the virtual twin behaves identically to the physical robot.
      </p>
    `
  },
  {
    _id: 'b10',
    title: 'AR-Based Human-Robot Interaction with Vision Markers',
    slug: 'ar-human-robot-interaction',
    excerpt: 'Developing an augmented reality overlay system using WebXR and OpenCV to visualize robot goals and planned trajectories in real-time.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g10" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23047857"/><stop offset="100%" stop-color="%23064E3B"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g10)"/><polygon points="400,120 480,240 320,240" fill="none" stroke="%236EE7B7" stroke-width="3"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">AR HUMAN-ROBOT HMI</text></svg>',
    author: 'Vikram S. Kanth',
    tags: ['AR', 'HMI', 'Vision'],
    createdAt: '2026-08-22T00:00:00.000Z',
    category: 'Project Ideas',
    readTime: '6 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Augmented Reality provides intuitive visual safety boundaries and trajectory previews for human operators working alongside autonomous industrial arms.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">Marker-Based Camera Localization</h3>
      <p>
        Using ArUco markers placed around the workspace, AR headsets overlay vector paths showing real-time path planner intents, speed vectors, and active safety zones.
      </p>
    `
  },
  {
    _id: 'b11',
    title: 'Best Microcontrollers for Beginners: Arduino vs ESP32 vs Raspberry Pi',
    slug: 'best-microcontrollers',
    excerpt: 'A beginner-friendly architectural comparison guide for students choosing their first hardware board for STEM projects.',
    coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><defs><linearGradient id="g11" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231E293B"/><stop offset="100%" stop-color="%230F172A"/></linearGradient></defs><rect width="100%" height="100%" fill="url(%23g11)"/><rect x="200" y="150" width="100" height="100" rx="8" fill="%232563EB"/><rect x="350" y="150" width="100" height="100" rx="8" fill="%23C9A227"/><rect x="500" y="150" width="100" height="100" rx="8" fill="%2310B981"/><text x="50%" y="85%" font-family="Sora, sans-serif" font-size="20" fill="%23FFFFFF" font-weight="bold" text-anchor="middle">MICROCONTROLLER BUYER GUIDE</text></svg>',
    author: 'The Curious Creators',
    tags: ['Microcontrollers', 'Arduino', 'ESP32'],
    createdAt: '2026-08-25T00:00:00.000Z',
    category: 'Project Ideas',
    readTime: '5 Min Read',
    content: `
      <p class="text-lg font-medium text-brand-dark/90 leading-relaxed">
        Choosing the right controller board for your STEM project depends on your requirements for processing speed, wireless connectivity, and power constraints.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">1. Arduino Uno (ATmega328P)</h3>
      <p>
        <strong>Best for:</strong> Learning basic electronics, simple sensors, and PWM motor drivers. Simple 5V logic and beginner-friendly libraries.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">2. ESP32 (Xtensa Dual-Core 240MHz)</h3>
      <p>
        <strong>Best for:</strong> IoT, Wi-Fi & Bluetooth telemetry, web servers, and high-frequency control loops. Exceptional performance at an affordable price point.
      </p>

      <h3 class="text-2xl font-bold text-brand-dark mt-8 mb-4">3. Raspberry Pi 4 / 5 (Linux SBC)</h3>
      <p>
        <strong>Best for:</strong> ROS 2, OpenCV computer vision, AI inference, and complex database logging requiring full Linux OS capabilities.
      </p>
    `
  }
];
