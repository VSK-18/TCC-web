import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, ArrowLeft, Clock } from 'lucide-react';

const BlogDetails = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  // High-fidelity fallback blogs matching the list slugs
  const defaultBlogs = [
    {
      _id: 'b1',
      title: 'Demystifying Odometry in Autonomous Robotics Pathing',
      slug: 'demystifying-odometry-robotics',
      content: `
        <p>In competitive robotics frameworks like the FIRST Tech Challenge (FTC) or World Robot Olympiad (WRO), the autonomous period is often the decider between a qualifying run and elimination. During these high-stakes seconds, a robot must navigate coordinates precisely, pick up game objects, and deploy them. Traditional wheel encoders measure motor revolutions, but wheel slip, friction anomalies, and collisions quickly accumulate positioning drift.</p>
        
        <h3>Enter Odometry (Dead Reckoning)</h3>
        <p>Odometry refers to the use of data from motion sensors to estimate change in position over time. In robotics engineering, the standard configuration is a <strong>three-wheel dead-reckoning system</strong>. This configuration utilizes three unpowered omni-directional wheels, spring-loaded directly onto the arena floor, coupled with high-resolution optical encoders.</p>
        
        <p>Because these tracking wheels are unpowered, they do not slip when the motors acceleration spikes. This yields an independent coordinate system calculating exact displacement along the robot’s local X and Y axes, alongside angular yaw changes measured by an onboard Inertial Measurement Unit (IMU).</p>

        <h3>The Coordinate Math</h3>
        <p>To map local displacement to the global coordinate plane, we integrate velocity vectors over time:</p>
        <pre class="bg-brand-dark text-white p-4 rounded-lg my-4 text-xs font-mono">
// Simplified pose update
double deltaTheta = (leftEncoder - rightEncoder) / trackWidth;
double deltaX = (leftEncoder + rightEncoder) / 2.0;
double deltaY = centerEncoder - (deltaTheta * centerWheelOffset);

globalX += deltaX * Math.cos(heading) - deltaY * Math.sin(heading);
globalY += deltaX * Math.sin(heading) + deltaY * Math.cos(heading);
globalHeading += deltaTheta;
        </pre>

        <h3>Practical Implementation Tips</h3>
        <ol>
          <li><strong>Mechanical Suspension:</strong> Ensure your tracking pods are spring-loaded with constant downward pressure. If a tracking wheel lifts during acceleration, the coordinate calculations will skew instantly.</li>
          <li><strong>Calibration:</strong> Calibrate the encoder-ticks-per-inch metric by driving the robot exactly 100 inches and reading encoder offsets. Average this over 10 trials.</li>
          <li><strong>IMU Integration:</strong> While three wheels mathematically calculate rotation, integrating an gyroscope (like the BNO055 inside REV hubs) as a absolute heading check mitigates cumulative rotational drift.</li>
        </ol>
      `,
      coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="100%" height="100%" fill="%232563EB" opacity="0.04"/><circle cx="400" cy="200" r="100" stroke="%232563EB" stroke-width="2" fill="none" opacity="0.15"/><text x="50%" y="50%" font-family="Sora" font-size="20" fill="%231E293B" font-weight="bold" text-anchor="middle">Odometry Tracking Labs</text></svg>',
      author: 'Vikram S. Kanth',
      tags: ['Robotics', 'Math', 'Autonomous'],
      createdAt: '2026-07-28T00:00:00.000Z'
    },
    {
      _id: 'b2',
      title: 'Integrating ESP32 and MQTT for Real-Time Sensor Telemetry',
      slug: 'integrating-esp32-mqtt-telemetry',
      content: `
        <p>Internet of Things (IoT) systems are transforming the way schools and researchers analyze environments. Creating a network of localized microcontrollers tracking air quality, motion, or robotic sensor pins is easier than ever. This guide covers writing a robust ESP32 firmware loop compiling and broadcasting data packets over the lightweight MQTT protocol.</p>
        
        <h3>Why ESP32 & MQTT?</h3>
        <p>The ESP32 is an dual-core microcontroller featuring built-in Wi-Fi and Bluetooth, operating at a fraction of the cost of a Raspberry Pi. MQTT (Message Queuing Telemetry Transport) is a publish-subscribe network protocol ideal for connecting remote devices with small code footprints and minimal network bandwidth.</p>
        
        <h3>Setting up the Broker</h3>
        <p>Before coding the firmware, you need an MQTT Broker to receive and route messages. For testing, you can spin up a local broker using Mosquitto, or configure a secure cloud endpoint like HiveMQ.</p>

        <h3>Firmware Loop Example</h3>
        <p>The following C++ script configures the ESP32 to log temperature readouts and publish them to a broker topic every five seconds:</p>
        <pre class="bg-brand-dark text-white p-4 rounded-lg my-4 text-xs font-mono">
#include &lt;WiFi.h&gt;
#include &lt;PubSubClient.h&gt;

const char* ssid = "STEM-Lab-WiFi";
const char* password = "curiouscreators";
const char* mqtt_server = "broker.hivemq.com";

WiFiClient espClient;
PubSubClient client(espClient);

void setup() {
  Serial.begin(115200);
  setup_wifi();
  client.setServer(mqtt_server, 1883);
}

void loop() {
  if (!client.connected()) {
    reconnect();
  }
  client.loop();
  
  // Read sensor mock values
  float temp = 24.0 + random(0, 100) / 50.0;
  char payload[50];
  snprintf(payload, 50, "{\\"temperature\\": %.2f}", temp);
  
  client.publish("curious/telemetry", payload);
  delay(5000);
}
        </pre>
      `,
      coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="100%" height="100%" fill="%23C9A227" opacity="0.04"/><rect x="300" y="150" width="200" height="100" rx="5" stroke="%23C9A227" stroke-width="2" fill="none" opacity="0.15"/><text x="50%" y="50%" font-family="Sora" font-size="20" fill="%231E293B" font-weight="bold" text-anchor="middle">ESP32 Core Labs</text></svg>',
      author: 'Aanya Sharma',
      tags: ['IoT', 'Electronics', 'Coding'],
      createdAt: '2026-07-20T00:00:00.000Z'
    },
    {
      _id: 'b3',
      title: 'Computer Vision on the Edge: Deploying OpenCV in FTC Competition',
      slug: 'computer-vision-opencv-ftc',
      content: `
        <p>In FTC play, scoring points during the autonomous phase requires target identification. The robot must scan target icons on game items and calculate the optimal column or location to deposit items. This guide covers implementing computer vision filters directly onto low-power processors.</p>
        
        <h3>Edge Vision Pipelines</h3>
        <p>Processing frames at high resolution drains CPU clock cycles, slowing down motor loops and inducing latency in odometry path tracing. The solution is creating a dedicated <strong>OpenCV pipeline</strong> that processes raw frame inputs in YCrCb color space, crops regions of interest, and maps HSV masks.</p>

        <h3>HSV Filtration Example</h3>
        <p>Using Java with the OpenFTC library wrapper, we scan yellow color rings:</p>
        <pre class="bg-brand-dark text-white p-4 rounded-lg my-4 text-xs font-mono">
public class YellowRingDetector extends OpenCvPipeline {
  Mat hsvMat = new Mat();
  Mat thresholdMat = new Mat();

  @Override
  public Mat processFrame(Mat input) {
    Imgproc.cvtColor(input, hsvMat, Imgproc.COLOR_RGB2HSV);
    Scalar lowHSV = new Scalar(10, 100, 100);
    Scalar highHSV = new Scalar(30, 255, 255);
    Core.inRange(hsvMat, lowHSV, highHSV, thresholdMat);
    return thresholdMat;
  }
}
        </pre>
      `,
      coverImage: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="100%" height="100%" fill="%231E293B" opacity="0.04"/><circle cx="400" cy="200" r="100" stroke="%231E293B" stroke-width="1.5" fill="none" opacity="0.1"/><text x="50%" y="50%" font-family="Sora" font-size="20" fill="%231E293B" font-weight="bold" text-anchor="middle">OpenCV Integration</text></svg>',
      author: 'Rohan Mehta',
      tags: ['AI', 'Robotics', 'Java'],
      createdAt: '2026-07-15T00:00:00.000Z'
    }
  ];

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/blogs/${slug}`);
        if (res.data) {
          setBlog(res.data);
        } else {
          const mock = defaultBlogs.find(b => b.slug === slug);
          setBlog(mock || null);
        }
      } catch (error) {
        console.error('Error fetching blog details:', error);
        const mock = defaultBlogs.find(b => b.slug === slug);
        setBlog(mock || null);
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCFCFA]">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFCFA] gap-4">
        <h2 className="font-heading font-bold text-2xl text-brand-dark">Article Not Found</h2>
        <Link to="/blogs" className="px-5 py-2.5 bg-brand-primary text-white rounded-full text-sm font-semibold">Back to Journals</Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-x-hidden pt-24 pb-20 bg-[#FCFCFA]">
      <div className="max-w-4xl mx-auto px-6">
        <Link 
          to="/blogs" 
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-brand-gold transition-colors mb-8 font-heading"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Journal List
        </Link>

        {/* Cover */}
        <div className="rounded-premium overflow-hidden border border-brand-primary/10 bg-brand-gray/50 flex items-center justify-center h-64 md:h-[400px] mb-8">
          <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
        </div>

        {/* Article Meta */}
        <div className="flex flex-wrap items-center gap-6 text-sm text-brand-dark/60 mb-4 font-sans">
          <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-brand-primary" /> {new Date(blog.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          <span className="flex items-center gap-2"><User className="w-4 h-4 text-brand-primary" /> {blog.author}</span>
          <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-brand-primary" /> 6 Min Read</span>
        </div>

        <h1 className="font-heading font-extrabold text-3xl md:text-5xl text-brand-dark leading-tight mb-6">
          {blog.title}
        </h1>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {blog.tags.map(t => (
            <span key={t} className="text-xs font-heading font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/5 px-3 py-1 rounded-full border border-brand-primary/5">
              {t}
            </span>
          ))}
        </div>

        {/* Body Content */}
        <article 
          className="prose prose-blue max-w-none text-brand-dark/85 font-sans leading-relaxed text-base space-y-6"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </div>
    </div>
  );
};

export default BlogDetails;
