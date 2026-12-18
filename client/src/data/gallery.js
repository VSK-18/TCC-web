// What the gallery shows until real photos are uploaded from the admin
// dashboard: the six builds the original site described, drawn as blueprint
// sketches (and labelled as sketches, not photos).
export const gallerySketches = [
  { _id: 'sketch-chassis', kind: 'chassis', aspect: 'landscape', category: 'Robotics', title: 'Chassis CAD Draft', caption: 'CAD mechanical drivetrain layout constructed by high-school builders.' },
  { _id: 'sketch-arena', kind: 'arena', aspect: 'tall', category: 'Exhibitions', title: 'FTC Robotics Arena', caption: 'Full-court robot drive tests on high-traction playgrids.' },
  { _id: 'sketch-solder', kind: 'solder', aspect: 'landscape', category: 'Camps', title: 'IoT Solder Station', caption: 'Solder bench testing customized ESP32 telemetry nodes.' },
  { _id: 'sketch-vision', kind: 'vision', aspect: 'square', category: 'Robotics', title: 'OpenCV Navigation', caption: 'Neural network vision models tracking path coordinates.' },
  { _id: 'sketch-printer', kind: 'printer', aspect: 'landscape', category: 'Camps', title: '3D Print Laboratory', caption: 'Custom polycarbonate gear fabrication via precise thermal nozzle runs.' },
  { _id: 'sketch-weather', kind: 'weather', aspect: 'tall', category: 'Exhibitions', title: 'Annual Innovation Fest', caption: 'Exhibition of modular weather station rigs built by young inventors.' },
];

export const galleryCategories = ['All', 'Robotics', 'Camps', 'Exhibitions'];
