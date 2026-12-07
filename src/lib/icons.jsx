/**
 * Icon registry: content files reference icons by name ("search", "target" …)
 * instead of importing components. Add a lucide-react icon here to make it
 * available to your content.
 */
import React from 'react';
import {
  Award, BarChart2, BarChart3, Bell, Brain, Briefcase, Calendar, CheckCircle2,
  Clock, Code2, DollarSign, FileText, GitPullRequest, GraduationCap, Heart,
  Layers, Lightbulb, Map, MapPin, MessageSquare, PenTool, Rocket, Search,
  Settings, ShieldCheck, Sparkles, Target, TrendingUp, Trophy, Users, Zap,
  Armchair, Cloud,
} from 'lucide-react';

export const ICONS = {
  award: Award,
  armchair: Armchair,
  'bar-chart': BarChart2,
  analytics: BarChart3,
  bell: Bell,
  brain: Brain,
  briefcase: Briefcase,
  calendar: Calendar,
  check: CheckCircle2,
  clock: Clock,
  cloud: Cloud,
  code: Code2,
  dollar: DollarSign,
  file: FileText,
  'git-pr': GitPullRequest,
  graduation: GraduationCap,
  heart: Heart,
  layers: Layers,
  lightbulb: Lightbulb,
  map: Map,
  pin: MapPin,
  message: MessageSquare,
  pen: PenTool,
  rocket: Rocket,
  search: Search,
  settings: Settings,
  shield: ShieldCheck,
  sparkles: Sparkles,
  target: Target,
  trend: TrendingUp,
  trophy: Trophy,
  users: Users,
  zap: Zap,
};

/** Render a registered icon by name. Unknown names render nothing. */
export function Icon({ name, className = 'w-4 h-4', ...props }) {
  const Component = ICONS[name];
  return Component ? <Component className={className} aria-hidden="true" {...props} /> : null;
}
