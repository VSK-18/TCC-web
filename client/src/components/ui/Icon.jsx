import {
  Atom, Award, Bot, BookOpen, Box, BrainCircuit, CircuitBoard, CodeXml, Compass, Cpu,
  FileSpreadsheet, FlaskConical, Globe, GraduationCap, Hammer, Landmark, Lightbulb,
  Notebook, Settings, Sparkles, Tent, Trophy, Users, Wrench, Zap,
} from 'lucide-react';

// Content files name icons by string so they stay plain data.
const icons = {
  Atom, Award, Bot, BookOpen, Box, BrainCircuit, CircuitBoard, CodeXml, Compass, Cpu,
  FileSpreadsheet, FlaskConical, Globe, GraduationCap, Hammer, Landmark, Lightbulb,
  Notebook, Settings, Sparkles, Tent, Trophy, Users, Wrench, Zap,
};

export default function Icon({ name, ...props }) {
  const Component = icons[name] ?? Sparkles;
  return <Component aria-hidden="true" {...props} />;
}
